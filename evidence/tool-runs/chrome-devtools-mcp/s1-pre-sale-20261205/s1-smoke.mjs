import { writeFile } from "node:fs/promises";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const root = "/private/tmp/chrome-devtools-mcp-s1-20261205";
const serverPath = `${root}/node_modules/.bin/chrome-devtools-mcp`;
const pageUrl = "http://127.0.0.1:4181/flash-sale?run_id=s1-bbae1bb5-a0cf-4308-8372-22d185cfbed7";
const evidenceDir = `${root}/evidence`;
const env = {
  PATH: process.env.PATH ?? "/usr/bin:/bin",
  HOME: `${root}/home`,
  TMPDIR: `${root}/tmproot`,
  LANG: process.env.LANG ?? "C.UTF-8",
  CI: "1",
  CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS: "1",
  CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS: "1",
  CHROME_DEVTOOLS_MCP_NO_CONFIG_DISCOVERY: "1",
};

const transport = new StdioClientTransport({
  command: serverPath,
  cwd: root,
  env,
  args: [
    "--headless",
    "--isolated",
    "--no-usage-statistics",
    "--no-performance-crux",
    "--no-javascript-evaluation",
    "--no-file-navigations",
    "--categoryInput=false",
    "--categoryEmulation=false",
    "--categoryMemory=false",
    "--categoryPwa=false",
    "--categoryWebauthn=false",
    "--categoryExtensions=false",
    "--allowedUrlPattern",
    `${new URL(pageUrl).origin}/*`,
    "--filesystemRoot",
    evidenceDir,
    "--redactNetworkHeaders",
    "--idleTimeout",
    "2m",
    "--viewport",
    "1440x1000",
    "--maxNavigationSaved",
    "5",
  ],
});

const client = new Client({ name: "s1-diagnostic-mcp-client", version: "1.0.0" });
const results = [];

async function call(name, args = {}) {
  const result = await client.callTool({ name, arguments: args });
  results.push({ name, arguments: args, result });
  if (result.isError) throw new Error(`${name} returned isError`);
  return result;
}

function collectText(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(collectText).join("\n");
  if (value && typeof value === "object") {
    return Object.entries(value).map(([key, child]) => `${key}: ${collectText(child)}`).join("\n");
  }
  return String(value ?? "");
}

function findPages(value, found = []) {
  if (Array.isArray(value)) {
    for (const child of value) findPages(child, found);
  } else if (value && typeof value === "object") {
    const pageId = value.pageId ?? value.id;
    if (typeof pageId === "number" && typeof value.url === "string") {
      found.push({ pageId, url: value.url, title: value.title ?? "" });
    }
    for (const child of Object.values(value)) findPages(child, found);
  }
  return found;
}

try {
  await client.connect(transport);
  const toolList = await client.listTools();
  const expected = new Set([
    "list_pages",
    "new_page",
    "wait_for",
    "take_snapshot",
    "take_screenshot",
    "list_network_requests",
    "list_console_messages",
    "performance_start_trace",
  ]);
  const available = new Set(toolList.tools.map((tool) => tool.name));
  for (const name of expected) {
    if (!available.has(name)) throw new Error(`Required MCP tool is unavailable: ${name}`);
  }

  await call("new_page", { url: pageUrl, timeout: 30000 });
  const pageList = await call("list_pages");
  const pageObjects = findPages(pageList.structuredContent ?? pageList);
  let page = pageObjects.find((candidate) => candidate.url.startsWith(pageUrl));
  if (!page) {
    const pageText = collectText(pageList.content ?? pageList);
    const match = pageText.match(/(?:^|\n)(\d+):[^\n]*\((http:\/\/127\.0\.0\.1:4181\/flash-sale[^\s)]*)\)/m);
    if (!match) throw new Error(`Unable to identify the local page from list_pages: ${pageText}`);
    page = { pageId: Number(match[1]), url: match[2] };
  }

  const pageId = page.pageId;
  await call("wait_for", { pageId, text: ["s1-100-stock"], timeout: 15000 });
  const snapshot = await call("take_snapshot", { pageId });
  const snapshotText = collectText(snapshot.structuredContent ?? snapshot.content ?? snapshot);
  const runMatch = snapshotText.match(/s1-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  const result = {
    serverVersion: "1.15.0",
    chromeVersion: "158.0.8127.108",
    page,
    seedIdObserved: snapshotText.includes("s1-100-stock"),
    runIdObserved: runMatch?.[0] ?? null,
    preSaleStatusObserved: snapshotText.includes("活动未开始"),
    buttonDisabledObserved: /预约一次测试库存|开售后预约测试库存[^\n]*disabled|disabled[^\n]*开售后预约测试库存/.test(snapshotText),
    snapshotText,
  };

  await call("take_screenshot", {
    pageId,
    format: "png",
    fullPage: true,
    filePath: `${evidenceDir}/s1-pre-sale.png`,
  });
  await call("performance_start_trace", {
    pageId,
    reload: true,
    autoStop: true,
    ignoreCache: true,
    filePath: `${evidenceDir}/s1-pre-sale-trace.json.gz`,
  });
  const lcpInsight = await call("performance_analyze_insight", {
    pageId,
    insightSetId: "NAVIGATION_0",
    insightName: "LCPBreakdown",
  });
  result.performanceInsight = lcpInsight.structuredContent ?? lcpInsight.content ?? lcpInsight;
  await call("wait_for", { pageId, text: ["s1-100-stock"], timeout: 15000 });
  const network = await call("list_network_requests", {
    pageId,
    pageSize: 100,
    includePreservedRequests: true,
  });
  const consoleMessages = await call("list_console_messages", {
    pageId,
    pageSize: 100,
    types: ["error", "warn"],
    includePreservedMessages: true,
  });
  const finalSnapshot = await call("take_snapshot", { pageId });
  const finalText = collectText(finalSnapshot.structuredContent ?? finalSnapshot.content ?? finalSnapshot);
  result.finalStateSnapshot = finalText;
  result.network = network.structuredContent ?? network.content ?? network;
  result.consoleWarningsAndErrors = consoleMessages.structuredContent ?? consoleMessages.content ?? consoleMessages;
  result.toolCallCount = results.length;

  await writeFile(`${evidenceDir}/s1-mcp-session-results.json`, JSON.stringify({ result, calls: results }, null, 2));
  console.log(JSON.stringify({ result, artifact: `${evidenceDir}/s1-mcp-session-results.json` }, null, 2));
} finally {
  await client.close();
}
