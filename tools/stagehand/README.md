# Stagehand

**Status: one isolated local M1-R02 deterministic SDK run is complete; Stagehand AI primitives and the article remain unverified/draft.**

- Chinese companion: [README.zh-CN.md](README.zh-CN.md)
- Primary case: M1
- Official package: [`@browserbasehq/stagehand`](https://www.npmjs.com/package/@browserbasehq/stagehand)
- Official research: [Stagehand 4.5.0](../../evidence/tool-runs/stagehand/research-install-20261207.md)
- Local run record: [M1-R02, 2026-12-07](../../evidence/tool-runs/stagehand/m1-r02-20261207/run-record.md)
- Article draft: [10-stagehand.md](../../content/blog/drafts/tools/10-stagehand.md)

## Research and local run

- npm's stable `latest` tag was `4.5.0` (MIT); `v3-latest` remained `3.7.4`. The v4 TypeScript package requires Node `>=22.18.0`; this run used Node `v26.14.0`, npm `11.21.3`, and Chrome `158.0.8127.108`.
- Installed `@browserbasehq/stagehand@4.5.0` into `/private/tmp/stagehand-m1-20261207`. No repository dependency or lockfile changed.
- Used the local Stagehand browser and deterministic `Page` methods in the synthetic M1 Demo. A Gold → Silver fixture transition produced an available-but-denied old-session authorization; the separate membership Oracle confirmed M1-R02 and retained the claimed coupon at the Seed time.
- No model/provider key was present in the process environment, so `observe`, `act`, `extract`, and Agent orchestration were not run. No external model call, Browserbase Cloud browser, or model-cost claim is included.
- The SDK full-page screenshot and before/after snapshots support one run only. Other M1 rules, E1/S1, repeated runs, the M1 test suite, CI, and provider-data retention remain unverified.

See the [run record](../../evidence/tool-runs/stagehand/m1-r02-20261207/run-record.md), [run JSON](../../evidence/tool-runs/stagehand/m1-r02-20261207/m1-r02-stagehand.json), and [screenshot](../../evidence/tool-runs/stagehand/m1-r02-20261207/m1-r02-stagehand.png).

## API boundary

The current v4 SDK has `observe`, `act`, and `extract` primitives. Its `agent()` API was removed; a caller supplies orchestration. A local browser does not use Browserbase Model Gateway or its hosted cache. Local AI calls require a provider API key or a caller-provided model callback. See the [v3-to-v4 migration guide](https://docs.stagehand.dev/v4/migrations/v3), [model configuration](https://docs.stagehand.dev/v4/configuration/models), and [caching guide](https://docs.stagehand.dev/v4/best-practices/caching).
