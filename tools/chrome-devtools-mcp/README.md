# Chrome DevTools MCP

**Status: one isolated local S1 diagnostic run is complete; the tool evaluation and article remain in draft.**

- Chinese companion: [README.zh-CN.md](README.zh-CN.md)
- Primary case: S1
- Official project: [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp)
- Research and run record: [2026-12-05](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/run-record.md)
- Article draft: [09-chrome-devtools-mcp.md](../../content/blog/drafts/tools/09-chrome-devtools-mcp.md)

## Research and run

- Verified and pinned `chrome-devtools-mcp@1.15.0` (Apache-2.0); the package was installed in a temporary directory, not added to this repository. The run used Node `v26.14.0`, npm `11.21.3`, and Google Chrome `158.0.8127.108`.
- Connected an official MCP client directly to the server with a headless, isolated Chrome profile, a localhost-only URL allowlist, usage statistics/update checks/CrUX disabled, JavaScript-evaluation and file-navigation tools disabled, and network-header redaction enabled. No model or Codex MCP host was involved.
- One S1 pre-sale page observation and Performance trace completed. The page showed 100 available units, no orders or stock movements, and a disabled reservation button. A separate read-only Oracle agreed for Run `s1-bbae1bb5-a0cf-4308-8372-22d185cfbed7`.
- The 13 captured browser requests all targeted `127.0.0.1`; 12 returned 200 and the browser's `/favicon.ico` request returned 404. The trace reported LCP 77 ms and CLS 0.00 for this single lab run. These are diagnostic observations, not a benchmark or a full S1 test.
- Repository tests, sale-start and reservation flows, other S1 rules, E1/M1, repeatability, CI, Codex-host configuration, HAR export, and external process egress were not run or verified. The only observed issue is the favicon 404; its broader impact was not reproduced.

See the [sanitized MCP session result](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/s1-mcp-session-results.json), [screenshot](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/s1-pre-sale.png), and [compressed trace](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/s1-pre-sale-trace.json.gz).

## Next gate

Review the draft and decide whether to add another bounded S1 path. Keep this evidence scoped to one pre-sale diagnostic Run; do not infer business-rule coverage, CI readiness, repeatable performance, or a production recommendation.
