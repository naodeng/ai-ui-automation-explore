import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export const sessionId = "test-session";
export const testId = "0123456789abcdef0123-0123456789abcdef0123";
export const runId = "E1-pw-12345678-1234-4234-8234-123456789abc";

export async function writeJson(root: string, path: string, value: unknown) {
  await mkdir(dirname(join(root, path)), { recursive: true });
  await writeFile(join(root, path), JSON.stringify(value));
}

export async function readJson(root: string, path: string) {
  return JSON.parse(await readFile(join(root, path), "utf8"));
}

export async function createCiFixture(complete = false) {
  const root = await mkdtemp(join(tmpdir(), "ci-evidence-"));
  const inventory = [];
  const cases = complete
    ? [["E1", "api"], ["E1", "ui"], ["M1", "api"], ["M1", "ui"], ["S1", "api"], ["S1", "ui"]]
    : [["E1", "api"]];
  for (const [index, [caseId, project]] of cases.entries()) {
    const id = index === 0 ? testId : `${String(index).padStart(20, "0")}-${String(index).padStart(20, "0")}`;
    const idRun = index === 0 ? runId : `${caseId}-pw-12345678-1234-4234-8234-${String(index).padStart(12, "0")}`;
    const ruleIds = project === "api"
      ? Array.from({ length: caseId === "E1" ? 4 : 5 }, (_, n) => `${caseId}-R0${n + 1}`)
      : [];
    const file = `tests/${caseId.toLowerCase()}/example.${project}.spec.ts`;
    const base = `test-results/p3-evidence/${caseId}/${idRun}`;
    const seed = { E1: "e1-threshold", M1: "m1-gold-to-silver", S1: "s1-100-stock" }[caseId];
    const result = { session_id: sessionId, test_id: id, case_id: caseId, run_id: idRun, project, status: "passed", retry: 0,
      rule_ids: ruleIds, location: { file, line: 10 }, business_run_ids: [`${caseId}-business`], errors: ["secret-error-value"] };
    const manifest = { case_id: caseId, run_id: idRun, seed_id: seed, app_commit: "a".repeat(40), source_sha256: "c".repeat(64),
      status: "passed", started_at: "2026-12-16T10:00:00.000Z", ended_at: "2026-12-16T10:00:01.000Z",
      evidence_index: `${base}/evidence-index.json`, browser: "secret-browser-value" };
    await writeJson(root, `${base}/manifest.json`, manifest);
    await writeJson(root, `${base}/test-result.json`, result);
    await writeJson(root, `${base}/network-summary.json`, []);
    await writeJson(root, `${base}/oracle.json`, { business_run_id: `${caseId}-business`,
      response: { case_id: caseId, seed_id: seed, run_id: `${caseId}-business`, observed_at: "2026-11-23T10:00:00Z",
        quotes: [{}], orders: [], coupon: {}, coupon_ledger: [], membership_authorization: { decision: "denied" },
        membership_events: { transitions: [], replay_attempts: [] }, entitlement_ledger: { historical_coupon: {} },
        campaign: { status: "not_started" }, stock_buckets: { available: 100 }, stock_movements: [] } });
    const entries = [];
    for (const [kind, name] of [["test_result", "test-result.json"], ["network_summary", "network-summary.json"],
      ["oracle_response", "oracle.json"]]) {
      const path = `${base}/${name}`;
      entries.push({ evidence_id: `${idRun}-${kind}`, run_id: idRun, case_id: caseId, kind, path,
        sha256: createHash("sha256").update(await readFile(join(root, path))).digest("hex"),
        producer: "test", captured_at: "2026-12-16T10:00:01.000Z", redaction_status: "review_required",
        classification: "restricted", rule_ids: ruleIds });
    }
    await writeJson(root, manifest.evidence_index, entries);
    await writeJson(root, `test-results/p3-evidence-sessions/${sessionId}/${caseId}-${project}.json`,
      [{ test_id: id, run_id: idRun, rule_ids: ruleIds }]);
    inventory.push({ case_id: caseId, project, test_id: id, rule_ids: ruleIds, file });
  }
  await writeJson(root, "fixtures/baseline-tests.json", inventory);
  return { root, inventory, cleanup: () => rm(root, { recursive: true, force: true }) };
}
