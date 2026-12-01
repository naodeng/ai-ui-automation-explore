import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const resetScript = resolve(repositoryRoot, "scripts/reset-e1-run.mjs");

test("demo:reset --test-mode reads the test control token", async () => {
  const temporaryRoot = await mkdtemp(join(tmpdir(), "e1-reset-test-mode-"));
  const testToken = "test-mode-control-token";
  await mkdir(resolve(temporaryRoot, ".local"), { mode: 0o700 });
  await writeFile(resolve(temporaryRoot, ".local/e1-test-control-token"), `${testToken}\n`, { mode: 0o600 });

  const requests: Array<{ path: string | undefined; token: string | undefined; body: unknown }> = [];
  const server = createServer((request, response) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk: string) => { body += chunk; });
    request.on("end", () => {
      const suppliedToken = request.headers["x-control-token"];
      requests.push({
        path: request.url,
        token: typeof suppliedToken === "string" ? suppliedToken : suppliedToken?.[0],
        body: JSON.parse(body),
      });
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ case_id: "E1", run_id: "e1-test-reset-cli", seed_id: "e1-threshold" }));
    });
  });

  try {
    await new Promise<void>((resolvePromise, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolvePromise);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string", "test server must bind to a local port");

    const child = spawn(process.execPath, [resetScript, "--test-mode", "--case", "E1", "--seed", "e1-threshold", "--run-id", "e1-test-reset-cli"], {
      cwd: temporaryRoot,
      env: { ...process.env, PORT: String(address.port) },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => { stdout += chunk; });
    child.stderr.on("data", (chunk: string) => { stderr += chunk; });
    const exitCode = await new Promise<number>((resolvePromise, reject) => {
      child.once("error", reject);
      child.once("close", (code) => resolvePromise(code ?? 1));
    });

    assert.equal(exitCode, 0, stderr);
    assert.equal(requests.length, 1);
    assert.equal(requests[0]?.path, "/__test/reset");
    assert.equal(requests[0]?.token, testToken);
    assert.deepEqual(requests[0]?.body, {
      case_id: "E1",
      run_id: "e1-test-reset-cli",
      seed_id: "e1-threshold",
    });
    assert.match(stdout, /"run_id": "e1-test-reset-cli"/);
  } finally {
    if (server.listening) await new Promise<void>((resolvePromise) => server.close(() => resolvePromise()));
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});
