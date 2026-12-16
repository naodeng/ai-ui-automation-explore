import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname, join, relative, resolve, sep } from "node:path";
import { parse } from "yaml";
import { createTestRunId, ruleIdsFromAnnotations, writeTestEvidence } from "../../scripts/playwright-evidence.mjs";
import { sourceFingerprint } from "../../scripts/evaluation/source-fingerprint.mjs";

function caseIdForFile(file) {
  const match = file.split(sep).join("/").match(/\/tests\/(e1|m1|s1)\//i);
  return match?.[1].toUpperCase() ?? null;
}

export function findRepositoryRoot(startDir) {
  let directory = resolve(startDir);
  while (true) {
    try {
      const packageJson = JSON.parse(readFileSync(join(directory, "package.json"), "utf8"));
      if (packageJson.name === "ai-ui-automation-explore") return directory;
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
    const parent = dirname(directory);
    if (parent === directory) throw new Error(`Could not find ai-ui-automation-explore package root from ${startDir}`);
    directory = parent;
  }
}

function resultStatus(status) {
  if (status === "passed") return "passed";
  if (status === "skipped") return "not_run";
  if (status === "interrupted") return "incomplete";
  return "failed";
}

async function attachmentBytes(attachment) {
  if (attachment.body) return attachment.body;
  if (attachment.path) return readFile(attachment.path);
  return null;
}

function sourceCommit(rootDir) {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: rootDir, encoding: "utf8" }).trim();
  const changes = execFileSync("git", ["status", "--porcelain"], { cwd: rootDir, encoding: "utf8" }).trim();
  return changes ? `${sha}+dirty` : sha;
}

export default class PlaywrightEvidenceReporter {
  rootDir = process.cwd();
  seedIds = new Map();
  contractVersions = new Map();
  executorVersion = "Playwright Test unknown";
  appCommit = "unknown";
  sourceSha256 = null;
  written = [];
  pending = [];
  writeErrors = [];
  sessionId = process.env.P3_EVIDENCE_SESSION_ID ?? randomUUID();
  expected = new Map();
  runIds = new Map();

  onBegin(config, suite) {
    this.rootDir = findRepositoryRoot(config.rootDir);
    if (!/^[a-z0-9-]{3,80}$/.test(this.sessionId)) {
      this.writeErrors.push("Invalid session ID");
      return;
    }
    for (const test of suite.allTests()) {
      const caseId = caseIdForFile(test.location.file);
      if (!caseId) continue;
      const project = test.parent.project()?.name;
      if (!project || !["api", "ui"].includes(project)) {
        this.writeErrors.push("Invalid project");
        continue;
      }
      const key = `${caseId}-${project}`;
      const entries = this.expected.get(key) ?? [];
      try {
        entries.push({ test_id: test.id, rule_ids: ruleIdsFromAnnotations(caseId, test.annotations) });
        this.expected.set(key, entries);
      } catch {
        this.writeErrors.push("Invalid rule annotation");
      }
    }
    const seeds = JSON.parse(readFileSync(join(this.rootDir, "fixtures/seed-manifest.json"), "utf8"));
    for (const entry of seeds.cases) this.seedIds.set(entry.case_id, entry.seed_id);
    const packageJson = JSON.parse(readFileSync(join(this.rootDir, "package.json"), "utf8"));
    this.executorVersion = `Playwright Test ${packageJson.devDependencies["@playwright/test"]}`;
    this.appCommit = sourceCommit(this.rootDir);
    this.sourceSha256 = sourceFingerprint(this.rootDir);
    for (const caseId of ["E1", "M1", "S1"]) {
      const contract = parse(readFileSync(join(this.rootDir, `contracts/cases/${caseId}.yaml`), "utf8"));
      this.contractVersions.set(caseId, contract.contract_version);
    }
  }

  onTestEnd(test, result) {
    this.pending.push(this.writeResult(test, result).catch(() => {
      this.writeErrors.push(test.location.file);
    }));
  }

  async writeResult(test, result) {
    const caseId = caseIdForFile(test.location.file);
    if (!caseId) return;
    const runContextAttachment = result.attachments.find((attachment) => attachment.name === "p3-run-context");
    const networkAttachment = result.attachments.find((attachment) => attachment.name === "p3-network-summary");
    const runContextBytes = runContextAttachment ? await attachmentBytes(runContextAttachment) : null;
    const networkBytes = networkAttachment ? await attachmentBytes(networkAttachment) : null;
    const runContext = runContextBytes ? JSON.parse(runContextBytes.toString()) : {};
    const networkSummary = networkBytes ? JSON.parse(networkBytes.toString()) : [];
    const attachments = [];

    for (const attachment of result.attachments) {
      if (attachment.name === "p3-run-context" || attachment.name === "p3-network-summary") continue;
      if (!attachment.path && !attachment.body) continue;
      attachments.push({
        name: attachment.name,
        contentType: attachment.contentType,
        body: attachment.body,
        path: attachment.path,
        ...(attachment.name.startsWith("p3-oracle-") ? { kind: "oracle_response" } : {}),
      });
    }

    const project = test.parent.project();
    const startedAt = result.startTime.toISOString();
    const endedAt = new Date(result.startTime.getTime() + result.duration).toISOString();
    const runId = createTestRunId(caseId);
    const artifacts = await writeTestEvidence({
      rootDir: this.rootDir,
      caseId,
      testRunId: runId,
      title: test.title,
      testLocation: { file: relative(this.rootDir, test.location.file).split(sep).join("/"), line: test.location.line },
      ruleIds: ruleIdsFromAnnotations(caseId, test.annotations),
      sessionId: this.sessionId,
      testId: test.id,
      retry: result.retry ?? 0,
      project: project?.name ?? "unknown",
      status: resultStatus(result.status),
      startedAt,
      endedAt,
      seedId: this.seedIds.get(caseId) ?? `${caseId.toLowerCase()}-seed-unavailable`,
      contractVersion: this.contractVersions.get(caseId) ?? "unknown-contract",
      appCommit: this.appCommit,
      sourceSha256: this.sourceSha256,
      browser: runContext.browser ?? (project?.name === "api"
        ? "API-only (no browser launched)"
        : `${project?.use.browserName ?? "browser"} (version not observed)`),
      executorVersion: this.executorVersion,
      businessRunIds: Array.isArray(runContext.business_run_ids) ? runContext.business_run_ids : [],
      requestIds: Array.isArray(runContext.request_ids) ? runContext.request_ids : [],
      networkSummary: Array.isArray(networkSummary) ? networkSummary : [],
      attachments,
      errors: result.errors.map((error) => error.message ?? error.value ?? "Playwright test failed without an error message"),
    });
    this.runIds.set(test.id, runId);
    this.written.push({ case_id: caseId, title: test.title, manifest: artifacts.manifestPath, evidence_index: artifacts.evidenceIndexPath });
  }

  async onEnd() {
    await Promise.all(this.pending);
    if (!this.writeErrors.length) {
      try {
        for (const [key, entries] of this.expected) {
          const directory = join(this.rootDir, "test-results", "p3-evidence-sessions", this.sessionId);
          await mkdir(directory, { recursive: true });
          const indexed = entries.map((entry) => ({ ...entry, run_id: this.runIds.get(entry.test_id) ?? null }));
          await writeFile(join(directory, `${key}.json`), JSON.stringify(indexed, null, 2) + "\n", { flag: "wx" });
        }
      } catch {
        this.writeErrors.push("Could not write session index");
      }
    }
    if (this.writeErrors.length) {
      console.error(`[P3 evidence] Failed to write ${this.writeErrors.length} test evidence records.`);
      return { status: "failed" };
    }
    if (this.written.length === 0) return;
    console.log(`[P3 evidence] Wrote ${this.written.length} per-test manifests and evidence indexes under test-results/p3-evidence/.`);
  }
}
