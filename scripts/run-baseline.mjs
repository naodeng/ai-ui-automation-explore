import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";

const sessionId = process.env.P3_EVIDENCE_SESSION_ID ?? randomUUID();
if (!/^[a-z0-9-]{3,80}$/.test(sessionId)) throw new Error("Invalid evidence session ID");
const npm = process.env.npm_execpath;
if (!npm) throw new Error("Run the baseline through npm test");
const env = { ...process.env, P3_EVIDENCE_SESSION_ID: sessionId };
console.log(`[baseline] Evidence session ${sessionId}`);
for (const script of ["typecheck", "test:unit", "test:api", "test:e2e", "test:m1:api", "test:m1:e2e", "test:s1:api", "test:s1:e2e"]) {
  const result = spawnSync(process.execPath, [npm, "run", script], { env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const exportResult = spawnSync(process.execPath, ["scripts/evaluation/export-ci-evidence.mjs", "--require-runs"], { env, stdio: "inherit" });
if (exportResult.error) throw exportResult.error;
process.exitCode = exportResult.status ?? 1;
