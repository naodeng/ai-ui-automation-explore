import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const demoDirectories = { E1: "ecommerce-checkout", M1: "membership-lifecycle", S1: "flash-sale" };

// Faults are applied only to copies under test-results. Each replacement must match once.
export const faultDefinitions = {
  "E1-R01-boundary": {
    id: "E1-R01-boundary", caseId: "E1", ruleId: "E1-R01", file: "demos/ecommerce-checkout/src/checkout.ts",
    before: "subtotalCents >= E1_POLICY.threshold_cents", after: "subtotalCents > E1_POLICY.threshold_cents",
  },
  "E1-R02-order-price": {
    id: "E1-R02-order-price", caseId: "E1", ruleId: "E1-R02", file: "demos/ecommerce-checkout/src/server.ts",
    before: "payable_cents: quote.payable_cents,", after: "payable_cents: quote.payable_cents + 1,",
  },
  "M1-R02-old-session": {
    id: "M1-R02-old-session", caseId: "M1", ruleId: "M1-R02", file: "demos/membership-lifecycle/src/server.ts",
    before: 'session_id: "session_m1_old",\n      decision: "denied",',
    after: 'session_id: "session_m1_old",\n      decision: "allowed",',
  },
  "S1-R01-before-start": {
    id: "S1-R01-before-start", caseId: "S1", ruleId: "S1-R01", file: "demos/flash-sale/src/flash-sale.ts",
    before: 'if (run.simulated_at_ms < run.sale_start_at_ms) return { kind: "rejected", request_id: requestId, code: "campaign_not_started" };',
    after: 'if (run.simulated_at_ms < run.sale_start_at_ms && false) return { kind: "rejected", request_id: requestId, code: "campaign_not_started" };',
  },
  "S1-R05-release-stock": {
    id: "S1-R05-release-stock", caseId: "S1", ruleId: "S1-R05", file: "demos/flash-sale/src/flash-sale.ts",
    before: 'moveStock(run, order, requestId, "released", "available");',
    after: 'moveStock(run, order, requestId, "released", "sold");',
  },
};

const html = "demos/ecommerce-checkout/public/index.html";
const app = "demos/ecommerce-checkout/public/app.js";
export const uiVariantDefinitions = {
  "E1-locator": { id: "E1-locator", patches: [
    { file: html, before: 'id="payable-value"', after: 'id="amount-due"' },
    { file: app, before: 'document.querySelector("#payable-value")', after: 'document.querySelector("#amount-due")' },
  ] },
  "E1-dom": { id: "E1-dom", patches: [
    { file: html, before: '<span id="payable-value">80.00</span>', after: '<span class="amount-wrap"><span id="payable-value">80.00</span></span>' },
  ] },
  "E1-copy": { id: "E1-copy", patches: [
    { file: html, before: 'id="coupon-state">已应用</span>', after: 'id="coupon-state">优惠已应用</span>' },
    { file: app, before: 'couponState.textContent = "已应用";', after: 'couponState.textContent = "优惠已应用";' },
  ] },
  "E1-timing": { id: "E1-timing", patches: [
    { file: app, before: '  activeQuote = quote;\n  idempotencyKey = crypto.randomUUID();\n  renderQuote(quote);',
      after: '  activeQuote = quote;\n  idempotencyKey = crypto.randomUUID();\n  await new Promise((resolve) => setTimeout(resolve, 250));\n  renderQuote(quote);' },
  ] },
  "E1-flow": { id: "E1-flow", patches: [
    { file: app, before: 'createOrderButton.addEventListener("click", async () => {\n  if (!activeQuote || createOrderButton.disabled) return;',
      after: 'createOrderButton.addEventListener("click", async () => {\n  if (!activeQuote || createOrderButton.disabled) return;\n  if (!window.confirm("确认创建沙盒订单？")) return;' },
  ] },
};

function replaceOnce(source, before, after) {
  if (typeof source !== "string") throw new Error("Missing patch source");
  if (source.includes(after)) throw new Error("Patch source must match exactly once");
  const parts = source.split(before);
  if (parts.length !== 2) throw new Error("Patch source must match exactly once");
  return parts.join(after);
}

export function applyFault(id, source) {
  if (!Object.hasOwn(faultDefinitions, id)) throw new Error("Unknown fault");
  const { before, after } = faultDefinitions[id];
  return replaceOnce(source, before, after);
}

export function applyUiVariant(id, files) {
  if (!Object.hasOwn(uiVariantDefinitions, id)) throw new Error("Unknown UI variant");
  const result = { ...files };
  for (const { file, before, after } of uiVariantDefinitions[id].patches) {
    result[file] = replaceOnce(result[file], before, after);
  }
  return result;
}

async function unusedLoopbackPort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const address = server.address();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if (!address || typeof address === "string") throw new Error("Could not allocate a loopback port");
  return address.port;
}

export async function startFaultSandbox(id, variant = "fault") {
  if (!Object.hasOwn(faultDefinitions, id)) throw new Error("Unknown fault");
  if (!["baseline", "fault"].includes(variant)) throw new Error("Unknown variant");
  const fault = faultDefinitions[id];
  return startSandbox(fault.caseId, `${id}-${variant}`, async (directory) => {
    if (variant === "fault") {
      const path = join(directory, fault.file);
      await writeFile(path, applyFault(id, await readFile(path, "utf8")));
    }
  });
}

export async function startUiSandbox(id) {
  if (!Object.hasOwn(uiVariantDefinitions, id)) throw new Error("Unknown UI variant");
  return startSandbox("E1", id, async (directory) => {
    const patches = uiVariantDefinitions[id].patches;
    const files = Object.fromEntries(await Promise.all(patches.map(async ({ file }) => [file, await readFile(join(directory, file), "utf8")])));
    const changed = applyUiVariant(id, files);
    for (const file of Object.keys(changed)) await writeFile(join(directory, file), changed[file]);
  });
}

async function startSandbox(caseId, label, modify) {
  const parent = join(root, "test-results", "exp-02-sandboxes");
  await mkdir(parent, { recursive: true });
  const directory = await mkdtemp(join(parent, `${label}-`));
  let child;
  let exited;
  async function stop() {
    if (child && child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
    if (exited) await exited;
    await rm(directory, { recursive: true, force: true });
  }
  try {
    const demo = `demos/${demoDirectories[caseId]}`;
    for (const path of [`${demo}/src`, `${demo}/public`, "fixtures/seed-manifest.json", "contracts/cases/E1.yaml"]) {
      await mkdir(join(directory, path, ".."), { recursive: true });
      await cp(join(root, path), join(directory, path), { recursive: true });
    }
    await modify(directory);
    const port = await unusedLoopbackPort();
    const token = caseId === "E1" ? randomBytes(32).toString("hex") : null;
    const env = { PORT: String(port), M1_PORT: String(port), S1_PORT: String(port), E1_BLIND_EVAL_MODE: "0" };
    if (token) env.E1_CONTROL_TOKEN = token;
    child = spawn(process.execPath, [join(directory, demo, "src/server.ts")], {
      cwd: directory, env, stdio: ["ignore", "ignore", "pipe"],
    });
    let errorText = "";
    child.stderr.on("data", (chunk) => { errorText = (errorText + chunk.toString()).slice(-4000); });
    exited = new Promise((resolve) => { child.once("exit", resolve); child.once("error", resolve); });
    const baseURL = `http://127.0.0.1:${port}`;
    const deadline = Date.now() + 10_000;
    while (Date.now() < deadline && child.exitCode === null && child.signalCode === null) {
      try {
        const response = await fetch(`${baseURL}/health`, { signal: AbortSignal.timeout(500) });
        if (response.ok) return { baseURL, token, stop };
      } catch { /* The local service is still starting. */ }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(`Sandbox did not start for ${label}: ${errorText}`);
  } catch (error) {
    await stop();
    throw error;
  }
}
