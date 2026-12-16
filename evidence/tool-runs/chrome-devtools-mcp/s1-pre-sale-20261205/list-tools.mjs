import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const root = "/private/tmp/chrome-devtools-mcp-s1-20261205";
const serverPath = `${root}/node_modules/.bin/chrome-devtools-mcp`;
const allowedUrlPattern = "http://127.0.0.1:4181/*";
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
    allowedUrlPattern,
    "--filesystemRoot",
    `${root}/evidence`,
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
try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  console.log(JSON.stringify(tools.map(({ name, inputSchema }) => ({ name, inputSchema }))));
} finally {
  await client.close();
}
