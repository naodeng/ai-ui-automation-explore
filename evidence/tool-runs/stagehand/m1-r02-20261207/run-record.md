# Stagehand 4.5.0 — local M1-R02 SDK run

**Date:** 2026-12-07 (Asia/Shanghai)  
**Repository commit:** `c2e5dd6aaf6b6d76fd4fd5154b3bae3ea42a6b10`; the worktree also had unrelated user changes.  
**Scope:** one local, synthetic Gold → Silver fixture scenario, followed by read-only UI and Oracle checks. No Stagehand model request.

## Environment and setup

- `@browserbasehq/stagehand@4.5.0`, MIT; installed in `/private/tmp/stagehand-m1-20261207`, not in the repository. The package manifest declares Node `>=22.18.0`; runtime was Node `v26.14.0`, npm `11.21.3`.
- Google Chrome `158.0.8127.108` was selected explicitly by executable path; browser was headless with an isolated temporary profile.
- The Stagehand browser context was restricted to `127.0.0.1`. Only `http://127.0.0.1:4180/` was opened. The MCP/AI features did not receive any page data because no model/provider call was made.
- No supported provider key or `BROWSERBASE_API_KEY` variable was present in the process environment. Stagehand v4 requires an explicitly supplied provider model/key or caller-provided LLM callback for `observe`, `act`, and `extract` on a local browser. Browserbase Model Gateway would require a hosted Browserbase session, which this local-only run did not use.
- Package install used `--ignore-scripts` in a temporary prefix. The test did not add or edit repository dependencies, lockfiles, or M1 contract files.

## Commands and outcomes

| Command/action | Exit/result |
|---|---|
| `NPM_CONFIG_CACHE=/private/tmp/stagehand-m1-20261207/npm-cache NPM_CONFIG_AUDIT=false NPM_CONFIG_FUND=false CI=true npm install --prefix /private/tmp/stagehand-m1-20261207 --no-save --package-lock=false --ignore-scripts @browserbasehq/stagehand@4.5.0` | `0`; 42 packages added in 6 seconds |
| `npm ls --prefix /private/tmp/stagehand-m1-20261207 --depth=0` | `0`; Stagehand `4.5.0` and dependencies present. Packages display as `extraneous` because the isolated prefix intentionally has no project manifest. |
| `node --input-type=module -e 'const p = await import("/private/tmp/stagehand-m1-20261207/node_modules/@browserbasehq/stagehand/dist/index.mjs"); console.log(Object.keys(p).sort().join("\n"))'` | `0`; package import succeeded and exported `Stagehand`, `localBrowser`, `Page`, and `BrowserContext`. An earlier probe used the wrong `dist/index.js` path and exited `1`; package exports `dist/index.mjs`. |
| `npm run dev:m1` in the default sandbox | `1`; loopback bind denied with `listen EPERM` on `127.0.0.1:4180` |
| Same `npm run dev:m1` once with elevated local execution | Started on `http://127.0.0.1:4180`; stopped with Ctrl-C (`130`) after the run |
| First Stagehand harness attempt in the sandbox | `1`; Chrome launch hit loopback `EPERM` before opening the Demo |
| First elevated harness attempt | `1`; our harness applied `browser.context` policy before `Stagehand.create()` attached the client. It did not navigate or change the M1 fixture. |
| Corrected `cd /private/tmp/stagehand-m1-20261207 && node m1-r02.mjs` with elevated local execution | `0`; one Stagehand SDK run and independent read-only Oracle assertions passed |
| `'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' --version` | `0`; `Google Chrome 158.0.8127.108` |
| `lsof -nP -iTCP:4180 -sTCP:LISTEN` after shutdown | No listener expected; checked after stopping the M1 server |

The package installation contacted npm. The Stagehand browser run had a localhost-only domain policy and made no model/provider call. Host-wide egress was not captured, so process-level network behavior outside the browser is **UNVERIFIED**.

## Run and findings

- Seed page Run: `m1-1b93b8bc-8a24-4b17-bea0-422e769d0779`; scenario result Run: `m1-b2b1ace5-2cc4-4998-b103-bf06ce822b68`; Seed `m1-gold-to-silver`.
- Stagehand `4.5.0` opened local Chrome, created a `Stagehand` instance with `{ browser, cache: false }`, read a deterministic `page.snapshot()`, clicked the local `[data-scenario="gold_to_silver"]` fixture button with the SDK `Page.locator()` API, took another snapshot and saved a screenshot. No `observe()`, `act()`, `extract()`, or Agent/orchestrator call was made.
- **OBSERVED in UI:** before: effective tier Gold, old session available; after: effective tier Silver at event version v6, old session remains available, and the page reports `拒绝 · 合成观察` for Gold-only authorization.
- **CONFIRMED_BY_ORACLE:** independent `GET /api/oracle?run_id=...` returned M1-R02, old session `session_m1_old`, decision `denied`, effective tier `silver`, event version `6`; membership event was `renewal_failed_at_period_end` from Gold to Silver. Historical claimed coupon remained `valid_at_seed`, with policy `retain_until_expiry`. A separate `GET /api/authorization?...&session_kind=old` returned the same denial.
- This run executed the approved synthetic fixture operation only. It created no real member, order, purchase, entitlement change, or payment. No replay or Fake Clock operation was performed.

## Evidence files

- [`m1-r02-stagehand.json`](m1-r02-stagehand.json) — Stagehand run metadata, before/after snapshots, UI observations, and independent Oracle responses.
- [`m1-r02-stagehand.png`](m1-r02-stagehand.png) — full-page screenshot of the local synthetic M1-R02 result.
- [`m1-r02.mjs`](m1-r02.mjs) — the exact corrected harness copied from the temporary directory.
- [Official research and installation review](../research-install-20261207.md) — version/API/runtime/source findings.

## Not run / limits

- Stagehand AI `observe`, `act`, `extract`, Agent orchestration, caching behavior, and any model usage/cost measurements: **NOT RUN**. A future inference run needs an explicitly approved provider route/key or a local callback/model; do not silently switch to Browserbase Cloud.
- Other M1 rules, E1/S1, repeated runs, the repository `npm test` / `npm run test:m1` suites, CI, and visual-accuracy evaluation: **NOT RUN**.
- No business contract or repository source code was changed. Article status is `draft`, not `verified` or `published`.
