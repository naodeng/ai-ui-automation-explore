# Chrome DevTools MCP — S1 pre-sale diagnostic run

**Date:** 2026-12-05  
**Repository commit:** `c2e5dd6aaf6b6d76fd4fd5154b3bae3ea42a6b10` (the worktree also contained unrelated user changes)  
**Scope:** one isolated, read-only browser observation of the approved local synthetic S1 Demo before the sale start. This is not a business-rule test suite.

## Environment and official research

- `chrome-devtools-mcp@1.15.0`, published 2026-12-02; Apache-2.0.
- Node `v26.14.0`; npm `11.21.3`; Google Chrome `158.0.8127.108` (meets the documented Chrome 149 minimum for `--allowedUrlPattern`).
- Official sources checked: [repository and README](https://github.com/ChromeDevTools/chrome-devtools-mcp), [releases](https://github.com/ChromeDevTools/chrome-devtools-mcp/releases), [npm package](https://www.npmjs.com/package/chrome-devtools-mcp), [configuration](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/configuration.md), [tool reference](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/tool-reference.md), and [license](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/LICENSE).
- The official configuration docs state that usage statistics and update checks are enabled by default. This run disabled both, disabled CrUX, used `--isolated --headless`, restricted navigation/subresources to `http://127.0.0.1:4181/*`, disabled JavaScript-evaluation and file-navigation tools, disabled input/emulation/memory/PWA/WebAuthn/extension categories, and enabled `--redactNetworkHeaders`.
- `--javascript-evaluation=false` is an MCP tool restriction, not a JavaScript sandbox: page scripts still run normally. The page was treated as untrusted input.
- The package and MCP client were installed under `/private/tmp/chrome-devtools-mcp-s1-20261205`; no package manifest or lockfile in the repository was changed.

## Commands and outcomes

| Command or action | Exit/result |
|---|---|
| `NPM_CONFIG_CACHE=/private/tmp/chrome-devtools-mcp-s1-20261205/npm-cache NPM_CONFIG_AUDIT=false NPM_CONFIG_FUND=false CI=true npm install --prefix /private/tmp/chrome-devtools-mcp-s1-20261205 --no-save --package-lock=false --ignore-scripts chrome-devtools-mcp@1.15.0 @modelcontextprotocol/client@2.4.0` | `0`; installed in temporary directory |
| `npm ls --prefix /private/tmp/chrome-devtools-mcp-s1-20261205 --depth=0` | `0`; pinned package and client present |
| `/private/tmp/chrome-devtools-mcp-s1-20261205/node_modules/.bin/chrome-devtools-mcp --help` | `0`; checked supported CLI flags |
| `npm run dev:s1` in the default sandbox | `1`; bind failed with `listen EPERM` on `127.0.0.1:4181` |
| Same `npm run dev:s1` once with approved elevated local execution | Started and listened on `http://127.0.0.1:4181`; then stopped with Ctrl-C (`130`) |
| `node /private/tmp/chrome-devtools-mcp-s1-20261205/list-tools.mjs` | `0`; discovered required MCP tools |
| First `node .../s1-smoke.mjs` invocation | `1`; our harness expected a structured `list_pages` response while the server returned text. No purchase or clock operation occurred. The harness was corrected and the same Run ID reused. |
| Corrected `node /private/tmp/chrome-devtools-mcp-s1-20261205/s1-smoke.mjs` | `0`; 11 MCP tool calls, no model/provider |
| Read-only `curl .../__test/oracle/flash-sale?... | jq ...` | `0`; values below |
| `lsof -nP -iTCP:4181 -sTCP:LISTEN` after shutdown | `1` with no output; no listener remained |

The installed package was obtained from npm, so package installation contacted the npm registry. The Chrome DevTools MCP browser request list contained only the local origin. Host-level outbound traffic was not captured and remains **UNVERIFIED**.

## Observations

- Run `s1-bbae1bb5-a0cf-4308-8372-22d185cfbed7`, seed `s1-100-stock`; campaign `campaign_s1`, SKU `s1-synthetic-item`, user `user_s1_001`.
- The final UI snapshot showed `活动未开始`, a disabled `开售后预约测试库存` button, 100 available units, and zero reserved/sold/pending-release/released units. The page’s own read-only Oracle showed zero orders and zero stock movements.
- An independent server-side Oracle response agreed: campaign `not_started`; observed Fake Clock `2026-11-23T09:59:50.000Z`; stock buckets available 100 and all other buckets 0; orders 0; stock movements 0; ledger checksum `20189ceab06ddad6e8ab48303ec59532f48ce2316a304cc5d87aae22f9bd61f7`. A compact copy is in [`oracle.json`](oracle.json).
- The captured Network panel contained 13 requests: 12 returned HTTP 200 and one browser request for `http://127.0.0.1:4181/favicon.ico` returned 404. The Console reported the corresponding resource-load error. **Observed only:** this run did not independently reproduce broader impact or test the favicon route as a product defect. It did not change the S1 business result.
- One Performance trace, with CPU throttling 1× and no network throttling, reported LCP `77 ms` and CLS `0.00`; the LCP element was the local synthetic product image. CrUX was disabled. This is one lab trace, not a benchmark or field metric.
- The S1 app initializes an isolated synthetic Run when opened. No reservation, order, payment, queue, or Fake Clock advancement was performed. `/queue` was not opened because the approved contract does not define its behavior/SLA.
- The initial harness parse failure is a wrapper issue, not a Chrome DevTools MCP defect. The failed attempt and corrected run reused the same synthetic Run; Oracle after the completed run remained at its initial state.

## Evidence artifacts

- [`s1-mcp-session-results.json`](s1-mcp-session-results.json) — MCP tool calls, page snapshots, network and console summaries, and Performance insight.
- [`s1-pre-sale.png`](s1-pre-sale.png) — full-page screenshot.
- [`s1-pre-sale-trace.json.gz`](s1-pre-sale-trace.json.gz) — compressed Chrome Performance trace.
- [`s1-smoke.mjs`](s1-smoke.mjs), [`list-tools.mjs`](list-tools.mjs), and [`mcp-run-output.log`](mcp-run-output.log) — harness and captured output.
- [`oracle.json`](oracle.json) — independent read-only Oracle result.

## Not run / limits

- Repository tests and deterministic Playwright baseline: **NOT RUN**.
- S1 sale-start, reservation, expiry/cancellation, idempotency, sold-out, queue, or bounded server concurrency cases: **NOT RUN**.
- E1, M1, repeat runs, CI integration, Codex-host MCP configuration, HAR export, and browser-to-external-host behavior: **NOT RUN / UNVERIFIED**.
- No model was called. MCP usage statistics, update checks, and CrUX were disabled for this invocation; this does not establish the defaults or data behavior of other host configurations.
- The article and evaluation remain `draft`; this evidence does not support `verified`, `approved`, or `published` status.
