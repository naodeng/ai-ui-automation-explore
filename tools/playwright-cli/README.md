# Playwright CLI + Skill

**Status: official research, local command discovery, and the approved E1 CLI smoke are complete.**

- Article depth: full
- Primary case: E1
- Research checked: 2026-12-01
- Official repository: https://github.com/microsoft/playwright-cli
- Article draft: [`content/blog/drafts/tools/02-playwright-cli.md`](../../content/blog/drafts/tools/02-playwright-cli.md)

## Verified package and local environment

| Item | Finding |
|---|---|
| Standalone package | Official repository release page marks `v0.1.25` as latest on 2026-12-01; package metadata lists Apache-2.0 and Node.js `>=20`. |
| Local CLI available here | The project already has `@playwright/test@1.65.1`. Official docs support `npx playwright cli` with Playwright `1.59+`; the completed trial reused it without installing the standalone package or changing dependencies. |
| Runtime | Node.js `v26.13.1`; npm `11.20.0`. |
| Skill installation | NOT RUN. The CLI supports skills-less operation; this run does not need to install files under `.agents/`, `.claude/`, or the user home directory. |
| Browser interaction | PASS. Playwright CLI 1.65.1 drove bundled headless Chromium against the localhost E1 Demo. |

Commands run locally, all exit code 0:

```text
npx --no-install playwright --version
  Version 1.65.1
npx --no-install playwright cli --help
  Printed CLI command reference
npx --no-install playwright cli screenshot --help
npx --no-install playwright cli select --help
npx --no-install playwright cli close --help
```

## Capabilities and boundaries

The CLI provides navigation, snapshots, element actions, screenshots, request inspection, traces, and session management. `open` is headless by default; session state stays in memory unless persistent storage is requested. This project will use a named, non-persistent session and close it after the run.

The CLI also exposes page evaluation and arbitrary Playwright code. Page content and tool output remain untrusted. Origin allow/block settings are convenience guardrails, not the system security boundary. A local trial must use the approved localhost Demo and rely on the existing host controls; it must not attach to a user's Chrome profile, save auth state, or navigate to external targets.

Telemetry/updates: **UNVERIFIED.** No official usage-telemetry statement was found. Official release notes mention an update check for the standalone package and that it respects the configured npm registry. The trial plan uses the already-installed Playwright CLI subcommand and will not install or invoke the latest standalone package; this does not prove that every runtime path is network-silent.

## E1 smoke run — completed 2026-12-01

Run ID: `e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71`. The run used only the synthetic E1 Demo on `127.0.0.1:4179`, a fresh in-memory Run, and one headless CLI session. No order, payment, persistent browser state, skill installation, external navigation, or upload to a visual provider/evaluation service occurred. The generated screenshots were versioned as synthetic project evidence.

| Basket | Browser quote ID | UI result | Read-only Oracle | Result |
|---|---|---|---|---|
| ¥100 | `d60ce6eb-b8eb-41b0-850e-de005b0e15d7` | Discount ¥20; payable ¥80 | 10000 / 2000 / 8000 cents | PASS |
| ¥99 | `55ea2b6f-9c52-49fe-89ec-141826fbcd0a` | No discount; payable ¥99 | 9900 / 0 / 9900 cents | PASS |

Each browser response and Oracle record matched by both `run_id` and `quote_id`; both CLI console checks reported zero errors after the favicon fix. Evidence, including screenshots, snapshots, CLI request/response output, Oracle JSON, and the run record, is in [`evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/`](../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/). The initial run exposed a missing favicon and a browser 404, recorded in the [failed initial run](../../evidence/tool-runs/playwright-cli/e1-pwcli-f2487b83-cea0-4c06-9999-2bd85c3644c3/); a local empty favicon declaration fixed it. The regression test was observed failing before the fix and passing afterward.

The CLI request list prints status and URL, but not the response body. `request <index>` also directs the operator to `response-body <index>` for the JSON payload; the smoke used that command before querying the Oracle by quote ID. This was a collection detail, not an application failure.

This was a focused tool smoke, not a persistent regression test, an AI visual evaluation, or an autonomous exploratory-agent run. `npm test` passed after the favicon fix: typecheck, 24 unit tests, 9 E1 API, 5 E1 UI, 7 M1 API, 4 M1 UI, 5 S1 API, and 5 S1 UI tests.

## Next step

Keep the article at `draft / unverified` until Technical and QA Review. The next useful research step is to reproduce the Quick Start from a fresh checkout, then evaluate whether the observed CLI steps can be converted into a stable Playwright Test. Telemetry remains unverified; P4 visual evaluation and other tool comparisons remain `NOT RUN`.
