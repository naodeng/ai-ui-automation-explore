import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const tokenPath = resolve(repositoryRoot, ".local/e1-control-token");

function waitForClose(child: ReturnType<typeof spawn>, timeoutMs: number): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) return Promise.resolve();
  return new Promise((resolvePromise, reject) => {
    const timeout = setTimeout(() => reject(new Error("npm run dev did not exit")), timeoutMs);
    child.once("close", () => {
      clearTimeout(timeout);
      resolvePromise();
    });
  });
}

async function reservePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolvePromise, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolvePromise);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Unable to reserve a local TCP port");
  await new Promise<void>((resolvePromise, reject) => server.close((error) => error ? reject(error) : resolvePromise()));
  return address.port;
}

test("npm run dev removes its control token after Ctrl+C", async (context) => {
  if (process.platform === "win32") {
    context.skip("POSIX process-group signal behavior is required for this launcher regression");
    return;
  }

  assert.equal(existsSync(tokenPath), false, "a previous E1 demo must not own the control token");
  const port = await reservePort();
  const child = spawn("npm", ["run", "dev"], {
    cwd: repositoryRoot,
    detached: true,
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  assert.ok(child.pid, "npm must start before the process group can be signaled");

  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk: string) => { stdout += chunk; });
  child.stderr.on("data", (chunk: string) => { stderr += chunk; });

  let ready = false;
  const waitUntilReady = new Promise<void>((resolvePromise, reject) => {
    const timeout = setTimeout(() => reject(new Error(`E1 Demo did not start: ${stdout}${stderr}`)), 15_000);
    child.stdout.on("data", () => {
      if (!ready && stdout.includes("E1 combined listener ready")) {
        ready = true;
        clearTimeout(timeout);
        resolvePromise();
      }
    });
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      if (!ready) {
        clearTimeout(timeout);
        reject(new Error(`E1 Demo exited before readiness (${code ?? signal}): ${stdout}${stderr}`));
      }
    });
  });

  try {
    await waitUntilReady;
    process.kill(-child.pid, "SIGINT");
    await waitForClose(child, 10_000).catch(() => { throw new Error(`npm run dev did not stop after Ctrl+C: ${stdout}${stderr}`); });
    assert.equal(existsSync(tokenPath), false, "Ctrl+C must remove the E1 control token after the server stops");
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        // The process group may already have exited.
      }
      await waitForClose(child, 3_000).catch(() => undefined);
    }
    if (existsSync(tokenPath)) await rm(tokenPath, { force: true });
  }
});
