# Playwright Test Agents — Research + Installation Verification

**Checked:** 2026-12-04 (Asia/Shanghai)  
**Scope:** official-source review, isolated Codex agent-definition initialization, and one approved local E1 Agent workflow run on 2026-12-05. Planner, Generator, and Healer were invoked; the boundary test, isolated stale-locator rehearsal, and independent Oracle read completed. No full repository suite or M1/S1 run was performed.

## Official findings

- The official guide describes three definitions: Planner explores an app and writes a Markdown plan; Generator turns the plan into Playwright Test files and checks steps live; Healer replays failures, inspects the UI, proposes a patch, and reruns until passing or a guardrail stops it. The guide says the output may be a skipped test if the feature appears broken.
- The definitions consist of instructions and MCP tools, are generated for a chosen host with `playwright init-agents`, and should be regenerated after Playwright updates. Codex is an officially listed host (`--loop=codex`). Agents first appeared in the v1.56 release notes.
- Official release notes list Playwright 1.65; the official npm Registry currently reports `playwright@1.65.2`. This repository pins `@playwright/test@1.65.1`; no dependency upgrade was attempted.
- Official Playwright license and installed metadata: Apache-2.0. Installed package manifest says Node `>=20`; official system requirements recommend Node 22.x, 24.x or 26.x and macOS 14 or later.
- Official docs delegate model use to the selected AI tool/host. They do not establish the telemetry or retention behavior of every host/provider; those are **UNVERIFIED** here.

## Local environment

- macOS `27.2.1`, arm64
- Node `v26.14.0`, npm `11.21.3`
- `@playwright/test` / `playwright` `1.65.1`, Apache-2.0
- Repository branch `develop`; no changes were made to the repository's package manifest, lockfile, demo, tests, or contract for this verification.

## Commands and results

| Command | Exit / outcome | Result |
|---|---:|---|
| `ego-browser skill` | 0 | Printed complete v2.2.1 macOS guide. |
| `ego-browser nodejs` navigation to `https://playwright.dev/docs/test-agents` | 4 | Ego lite failed to start/connect inside the default sandbox. Exact invocation is recorded below. Official documentation was then checked through the official Playwright documentation pages; no login or page action occurred. |
| `./node_modules/.bin/playwright --version` | 0 | `Version 1.65.1`. |
| `./node_modules/.bin/playwright init-agents --help` | 0 | Confirmed `codex` loop option and optional config/project selection. |
| `node /Users/inaodeng/Code/ai-ui-automation-explore/node_modules/playwright/cli.js init-agents --loop=codex --config=playwright.config.ts --project=chromium` from `/private/tmp/pw-agents-research-20261204` | 0 | Generated static Codex definitions and `specs/README.md`. No test, browser, model or Provider call. |
| `npm ls --depth=0 @playwright/test playwright` | 0 | Repository has `@playwright/test@1.65.1`. |
| `node scripts/start-e1-demo.mjs --test-mode` | started | Local synthetic E1 server listened on `127.0.0.1:4179`; intentionally stopped after the attempt (launcher exit 1 on forwarded SIGINT). |
| `node scripts/reset-e1-run.mjs --case E1 --seed e1-threshold --test-mode` | 0 | Created synthetic run `e1-manual-c3b97454-d696-4625-84cb-b0890f22bb0f`; no order action. |
| `curl -fsS 'http://127.0.0.1:4179/__test/oracle/checkout?run_id=e1-manual-c3b97454-d696-4625-84cb-b0890f22bb0f&seed_id=e1-threshold&user_id=user_e1'` (before and after) | 0 / 0 | Both reads returned `quotes: []`, `orders: []`, coupon `C20` available, and empty `coupon_ledger`. |
| `codex exec --enable multi_agent --sandbox workspace-write --ephemeral --skip-git-repo-check -C /private/tmp/pw-agents-research-20261204 --json ... -` | 1 | Exited before any custom Agent or MCP tool ran: project-local configuration was disabled because the temp project was untrusted; CLI stated `--trust` would persist trust and allow MCP commands outside the sandbox, then failed to initialize the in-process app-server client (`Operation not permitted`). No plan/test was generated, no browser opened, and no test ran. Full sanitized CLI output is in `/private/tmp/pw-agents-research-20261204/agent-run-events.jsonl`. |
| Codex CLI trusted invocation in `/private/tmp/pw-agents-research-20261204` with `--trust --sandbox workspace-write --enable multi_agent_v2 --disable multi_agent` | 0 | Planner saved an E1-R01 plan, Generator produced a one-file threshold candidate, and Healer ran the boundary check plus a separate stale-heading repair exercise. Only the temporary project was writable. |
| `mcp__playwright_test__test_run({locations:["tests/e1-r01-c20-boundary.spec.ts"]})` and `mcp__playwright_test__test_debug({test:{id:"bc07d1adeed3d3616581-ac31fae8e0c8e1335f37",title:"E1-R01 C20 threshold boundary › C20 matches the two approved threshold boundaries"}})` | PASS (1/1) / PASS (1/1) | Final boundary candidate passed in both calls. Earlier candidate failures are preserved; the final source changes only the displayed zero-discount text and maps the Oracle's integer cent fields. |
| `mcp__playwright_test__test_run({locations:["tests/healer-stale-heading.spec.ts"]})` before and after the Healer repair | FAIL (1/1) → PASS (1/1) | The intentionally stale locator `订单确认` failed against the observed `确认订单`; Healer changed only the accessible-name locator. Final isolated rerun passed. |
| `curl -fsS 'http://127.0.0.1:4179/__test/oracle/checkout?run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2&seed_id=e1-threshold&user_id=user_e1' \| jq '{run_id, seed_id, quote_99: ([.quotes[] \| select(.subtotal_cents == 9900) \| {subtotal_cents, discount_cents, payable_cents}] \| first), quote_100: ([.quotes[] \| select(.subtotal_cents == 10000) \| {subtotal_cents, discount_cents, payable_cents}] \| first), orders_count: (.orders \| length), coupon_status: .coupon.status, coupon_ledger_count: (.coupon_ledger \| length)}'` | 0 | Independent local read returned 99 → 0 discount / 99 payable; 100 → 20 discount / 80 payable; 0 orders; coupon `available`. |
| `test ! -e .local/e1-test-control-token`; `lsof -nP -iTCP:4179 -sTCP:LISTEN` after stopping the server | 0 / 1 | Temporary test token was removed; port 4179 had no listener. The launcher returned 1 on forwarded SIGINT, as noted in the earlier setup record. |

Failed Ego Browser invocation:

```sh
ego-browser nodejs <<'EOF'
const task = await taskSpace("Playwright Test Agents research");
const page = task.page("p1");
await page.goto("https://playwright.dev/docs/test-agents");
console.log(JSON.stringify({ spaceId: task.spaceId, page: page.label, url: await page.url(), title: await page.title(), snapshot: await page.snapshot() }));
EOF
```

The isolated directory contained a minimal package manifest, config, seed spec, and symlink to the repository's existing `node_modules`. The initialization command wrote:

- `.codex/agents/playwright_test_generator.toml` — SHA-256 `75e33d6b50cdd1ecb628c8831d74dc4106081f1566ae1a6631bfa9b843f3d989`
- `.codex/agents/playwright_test_healer.toml` — SHA-256 `71763806b1029f8bed9f6d9433c8c8b7887d05beb3aec21336e0fef26773f5f1`
- `.codex/agents/playwright_test_planner.toml` — SHA-256 `8303c51570904031880e91013cfe1a8cfd71068b0f7187f59ddc459693e1a83c`
- `specs/README.md` — SHA-256 `615fde3ec0e0bcfc76313ed765820bce93c6967be8e6bfae5870f0d77a256604`

The generated Healer definition uses `workspace-write`, tells it to modify assertions/expected values, and permits `test.fixme()` when it believes functionality is broken. The definitions also expose `browser_run_code_unsafe` and `npx playwright run-test-mcp-server`. This is an observed property of the generated 1.65.1 Codex files, not a claim about every Host or release. These generated files remain in the isolated temp directory and were not copied into the repository or activated.

## Approved E1 execution (2026-12-05)

The first CLI attempt above was blocked before Agent execution because the temporary project was untrusted. An unsandboxed `--approve-for-me` attempt was automatically rejected and was not retried. The user then explicitly approved persistent trust for this temporary project and the local E1 Agent workflow. The completed run used Codex with `--trust` and `--sandbox workspace-write`; its generated definitions, MCP configuration, tests, and run artifacts stayed in `/private/tmp/pw-agents-research-20261204`. The project Agent instructions prohibited order actions and repository-source inspection/editing. The seed test applied a Playwright route allowlist for `http://127.0.0.1:4179` and blocked other hosts.

- Run: `e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2`; seed `e1-threshold`; user `user_e1`; local demo only.
- Planner wrote [`e1-r01-c20-boundary.plan.md`](e1-r01-20261205/e1-r01-c20-boundary.plan.md). Generator produced [`e1-r01-c20-boundary.generated.ts`](e1-r01-20261205/e1-r01-c20-boundary.generated.ts).
- The preserved initial candidate first failed on the UI's exact zero-discount rendering (`− ¥0.00`), then the Oracle-shape diagnostic showed the endpoint returns quote records with cent-valued fields. The final candidate changes only those expected values/field mappings; [`e1-r01-c20-boundary.final.spec.ts`](e1-r01-20261205/e1-r01-c20-boundary.final.spec.ts) records the resulting single-file test.
- Final boundary `test_run`: 1/1 passed; `test_debug`: 1/1 passed. A separate deliberately stale heading test failed once on `订单确认`, while the page exposed `确认订单`; Healer changed that locator only, and its rerun passed 1/1. Before/after source and diff are preserved in the same evidence directory. This is a locator-maintenance rehearsal, not an E1 product defect.
- An independent read-only Oracle request after the browser runs found `subtotal_cents=9900, discount_cents=0, payable_cents=9900` and `subtotal_cents=10000, discount_cents=2000, payable_cents=8000`; `orders=[]`, coupon `available`, and 11 quote-ledger entries. No order action was performed.
- The final Healer invocation made no further boundary-test edits because its current one-file run already passed. It did perform the separate stale-locator fix described above. The full repository suite was not run, the candidate was not added to maintained tests, and M1/S1 remain untested.

The temporary E1 server was stopped after the Oracle read; its test-control token was absent and port 4179 had no listener afterward. Repository application code, package manifest, contracts, and production tests were not changed by this experiment. Model/Provider retention and telemetry remain **UNVERIFIED**.

## Evidence files

- [Planner output](e1-r01-20261205/e1-r01-c20-boundary.plan.md)
- [Original Generator candidate](e1-r01-20261205/e1-r01-c20-boundary.generated.ts)
- [Final boundary candidate](e1-r01-20261205/e1-r01-c20-boundary.final.spec.ts)
- [Boundary candidate diff](e1-r01-20261205/e1-r01-c20-boundary.diff)
- [Initial failure](e1-r01-20261205/e1-r01-c20-boundary.initial-failure.md) and [Oracle shape diagnosis](e1-r01-20261205/e1-r01-c20-boundary.oracle-shape-observed.md)
- [Independent Oracle verification](e1-r01-20261205/oracle-verification.md)
- [Healer run logs](e1-r01-20261205/playwright-healer-run-logs.md), stale-heading [before](e1-r01-20261205/healer-stale-heading-before.spec.ts), [after](e1-r01-20261205/healer-stale-heading-after.spec.ts), and [diff](e1-r01-20261205/healer-stale-heading.diff)

## Sources

- [Playwright Test Agents](https://playwright.dev/docs/test-agents)
- [Playwright Release Notes](https://playwright.dev/docs/release-notes)
- [Playwright Installation and System Requirements](https://playwright.dev/docs/intro)
- [Official npm Registry metadata](https://registry.npmjs.org/playwright/latest)
- [Playwright License](https://github.com/microsoft/playwright/blob/main/LICENSE)
