import { mkdir, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const ruleCounts = { E1: 4, M1: 5, S1: 5 };
const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";
const sessionPattern = /^[a-z0-9-]{3,80}$/;

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

function oracleSupportsRule(rule, response) {
  const array = (key) => Array.isArray(response[key]);
  const object = (key) => response[key] !== null && typeof response[key] === "object";
  switch (rule) {
    case "E1-R01": return array("quotes") && response.quotes.length > 0;
    case "E1-R02":
    case "E1-R03": return array("quotes") && array("orders");
    case "E1-R04": return object("coupon") && array("coupon_ledger");
    case "M1-R01":
    case "M1-R02": return object("membership_authorization") && ["allowed", "denied"].includes(response.membership_authorization.decision);
    case "M1-R03": return object("entitlement_ledger") && !!response.entitlement_ledger.historical_coupon;
    case "M1-R04": return object("membership_events") && Array.isArray(response.membership_events.transitions);
    case "M1-R05": return object("membership_events") && typeof response.observed_at === "string";
    case "S1-R01": return object("campaign") && array("orders") && typeof response.observed_at === "string";
    case "S1-R02":
    case "S1-R05": return object("stock_buckets") && array("stock_movements");
    case "S1-R03":
    case "S1-R04": return array("orders");
    default: return false;
  }
}

async function readEvidence(root, runDir, caseId, runId, manifest, result) {
  const expectedIndex = relative(root, join(runDir, "evidence-index.json")).split(sep).join("/");
  if (manifest.evidence_index !== expectedIndex) throw new Error("Invalid evidence index reference");
  const entries = await readJson(join(runDir, "evidence-index.json"));
  if (!Array.isArray(entries)) throw new Error("Invalid evidence index");
  const paths = new Set();
  const ids = new Set();
  const kinds = new Set();
  const coveredRules = new Set();
  const realRunDir = await realpath(runDir);
  for (const entry of entries) {
    if (!entry || entry.run_id !== runId || entry.case_id !== caseId || typeof entry.evidence_id !== "string" ||
        ids.has(entry.evidence_id) || typeof entry.path !== "string" || paths.has(entry.path) ||
        !/^[a-f0-9]{64}$/.test(entry.sha256) ||
        !Array.isArray(entry.rule_ids) || JSON.stringify([...entry.rule_ids].sort()) !== JSON.stringify([...result.rule_ids].sort()) ||
        !["test_result", "network_summary", "oracle_response", "screenshot", "browser_trace", "action_log"].includes(entry.kind)) {
      throw new Error("Invalid evidence entry");
    }
    const path = resolve(root, entry.path);
    const within = relative(realRunDir, await realpath(path).catch(() => { throw new Error("Missing evidence file"); }));
    if (isAbsolute(entry.path) || !entry.path.startsWith(expectedIndex.slice(0, -"evidence-index.json".length)) ||
        within === ".." || within.startsWith(".." + sep) || isAbsolute(within)) throw new Error("Invalid evidence path");
    const bytes = await readFile(path);
    if (createHash("sha256").update(bytes).digest("hex") !== entry.sha256) throw new Error("Evidence hash mismatch");
    const expectedName = entry.kind === "test_result" && entry.path === relative(root, join(runDir, "test-result.json")).split(sep).join("/") ||
      entry.kind === "network_summary" && entry.path === relative(root, join(runDir, "network-summary.json")).split(sep).join("/");
    if (expectedName) kinds.add(entry.kind);
    if (entry.kind === "oracle_response") {
      const payload = JSON.parse(bytes.toString("utf8"));
      const response = payload.response;
      if (response && response.case_id === caseId && response.seed_id === manifest.seed_id &&
          typeof response.run_id === "string" && payload.business_run_id === response.run_id &&
          Array.isArray(result.business_run_ids) && result.business_run_ids.includes(response.run_id)) {
        for (const rule of result.rule_ids) if (oracleSupportsRule(rule, response)) coveredRules.add(rule);
      }
    }
    paths.add(entry.path);
    ids.add(entry.evidence_id);
  }
  if (!kinds.has("test_result") || !kinds.has("network_summary")) throw new Error("Missing required evidence");
  return coveredRules;
}

async function directories(path) {
  try { return await readdir(path, { withFileTypes: true }); }
  catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

function isTimestamp(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString() === value;
}

export async function buildCiEvidenceSummary(rootDir, sessionId, requireComplete = false) {
  if (typeof sessionId !== "string" || !sessionPattern.test(sessionId)) throw new Error("A valid evidence session is required");
  const seeds = await readJson(new URL("../../fixtures/seed-manifest.json", import.meta.url));
  const seedIds = new Map(seeds.cases.map((entry) => [entry.case_id, entry.seed_id]));
  const inventory = await readJson(join(rootDir, "fixtures", "baseline-tests.json"));
  if (!Array.isArray(inventory) || !inventory.length) throw new Error("Invalid baseline inventory");
  const baseline = new Map();
  for (const item of inventory) {
    if (!item || !["E1", "M1", "S1"].includes(item.case_id) || !["api", "ui"].includes(item.project) ||
        typeof item.test_id !== "string" || !/^[a-f0-9]{20}-[a-f0-9]{20}$/.test(item.test_id) ||
        baseline.has(item.test_id) || !Array.isArray(item.rule_ids) || typeof item.file !== "string") {
      throw new Error("Invalid baseline inventory entry");
    }
    baseline.set(item.test_id, item);
  }
  const expected = new Map();
  const groups = new Set();
  const sessionDir = join(rootDir, "test-results", "p3-evidence-sessions", sessionId);
  for (const entry of await directories(sessionDir)) {
    const match = /^(E1|M1|S1)-(api|ui)\.json$/.exec(entry.name);
    if (!entry.isFile() || !match) throw new Error("Invalid session index");
    groups.add(`${match[1]}-${match[2]}`);
    const entries = await readJson(join(sessionDir, entry.name));
    if (!Array.isArray(entries)) throw new Error("Invalid session test list");
    for (const item of entries) {
      if (typeof item.test_id !== "string" || !/^[a-f0-9]{20}-[a-f0-9]{20}$/.test(item.test_id) ||
          expected.has(item.test_id) || !Array.isArray(item.rule_ids)) {
        throw new Error("Invalid or duplicate expected test");
      }
      expected.set(item.test_id, { ...item, case_id: match[1], project: match[2] });
    }
  }

  const runs = [];
  const seen = new Set();
  const oracleCovered = new Set();
  for (const [testId, planned] of expected) {
    if (planned.run_id === null) continue;
    const caseId = planned.case_id;
    if (typeof planned.run_id !== "string" || !new RegExp(`^${caseId}-pw-${uuid}$`).test(planned.run_id)) {
      throw new Error("Invalid session Run ID");
    }
    const runDir = join(rootDir, "test-results", "p3-evidence", caseId, planned.run_id);
    const result = await readJson(join(runDir, "test-result.json"));
    const manifest = await readJson(join(runDir, "manifest.json"));
    if (result.session_id !== sessionId || result.test_id !== testId || planned.project !== result.project ||
        result.case_id !== caseId || result.status !== manifest.status || result.retry !== 0 ||
        manifest.case_id !== caseId || manifest.run_id !== planned.run_id || manifest.seed_id !== seedIds.get(caseId) ||
        typeof manifest.app_commit !== "string" || !/^[a-f0-9]{40}(?:\+dirty)?$/.test(manifest.app_commit) ||
        typeof manifest.source_sha256 !== "string" || !/^[a-f0-9]{64}$/.test(manifest.source_sha256) ||
        !["passed", "failed", "not_run", "incomplete"].includes(manifest.status) ||
        !isTimestamp(manifest.started_at) || !isTimestamp(manifest.ended_at) ||
        Date.parse(manifest.ended_at) < Date.parse(manifest.started_at) || !Array.isArray(result.rule_ids)) {
      throw new Error("Invalid evidence metadata or unexpected test");
    }
    const baselineTest = baseline.get(testId);
    if (!baselineTest || baselineTest.case_id !== caseId || baselineTest.project !== result.project ||
        baselineTest.file !== result.location?.file ||
        JSON.stringify([...baselineTest.rule_ids].sort()) !== JSON.stringify([...result.rule_ids].sort())) {
      throw new Error("Test differs from baseline inventory");
    }
    const supportedRules = await readEvidence(rootDir, runDir, caseId, planned.run_id, manifest, result);
    if (manifest.status === "passed") for (const rule of supportedRules) oracleCovered.add(rule);
    const validRules = new Set(Array.from({ length: ruleCounts[caseId] }, (_, i) => `${caseId}-R0${i + 1}`));
    if (result.rule_ids.some((id) => !validRules.has(id)) ||
        JSON.stringify([...result.rule_ids].sort()) !== JSON.stringify([...planned.rule_ids].sort())) {
      throw new Error("Invalid evidence rule mapping");
    }
    const location = result.location ?? null;
    if (!location || !new RegExp(`^tests/${caseId.toLowerCase()}/[a-z0-9-]+\\.(api|ui)\\.spec\\.ts$`).test(location.file) ||
        !Number.isSafeInteger(location.line) || location.line < 1) throw new Error("Invalid test location");
    seen.add(testId);
    runs.push({ case_id: caseId, run_id: planned.run_id, test_id: testId, project: result.project,
      seed_id: manifest.seed_id, app_commit: manifest.app_commit, source_sha256: manifest.source_sha256,
      status: manifest.status, started_at: manifest.started_at, ended_at: manifest.ended_at,
      rule_ids: result.rule_ids, location: { file: location.file, line: location.line } });
  }
  if (new Set(runs.map((run) => `${run.app_commit}/${run.source_sha256}`)).size > 1) {
    throw new Error("Mixed source fingerprints in baseline session");
  }
  const covered = new Set(runs.filter((run) => run.status === "passed").flatMap((run) => run.rule_ids));
  const allRules = Object.entries(ruleCounts).flatMap(([id, count]) => Array.from({ length: count }, (_, i) => `${id}-R0${i + 1}`));
  const requiredGroups = Object.keys(ruleCounts).flatMap((id) => [`${id}-api`, `${id}-ui`]);
  const missingTests = [...baseline.keys()].filter((id) => !seen.has(id));
  const complete = requiredGroups.every((group) => groups.has(group)) && expected.size === baseline.size &&
    missingTests.length === 0 && seen.size === expected.size &&
    runs.every((run) => run.status === "passed") && allRules.every((rule) => covered.has(rule) && oracleCovered.has(rule));
  if (requireComplete && !complete) throw new Error("Incomplete baseline evidence session");
  runs.sort((a, b) => a.case_id.localeCompare(b.case_id) || a.test_id.localeCompare(b.test_id));
  return { version: 2, session_id: sessionId, complete, missing_tests: missingTests, runs };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const sessionArg = process.argv.indexOf("--session");
  const sessionId = sessionArg >= 0 ? process.argv[sessionArg + 1] : process.env.P3_EVIDENCE_SESSION_ID;
  const summary = await buildCiEvidenceSummary(process.cwd(), sessionId, process.argv.includes("--require-runs"));
  const output = join(process.cwd(), "test-results", "ci-evidence");
  await mkdir(output, { recursive: true });
  await writeFile(join(output, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
  console.log(`Exported ${summary.runs.length} sanitized run summaries`);
}
