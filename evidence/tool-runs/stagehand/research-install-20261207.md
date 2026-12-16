# Stagehand v4.5.0 — Official Research

**Checked:** 2026-12-07 (Asia/Shanghai)  
**Scope:** current TypeScript package `@browserbasehq/stagehand`, official-source facts for tool #10. No install, browser session, model/provider call, or demo run was performed. This is research evidence, not a verified tutorial.

## Findings

### Version and release date

- **VERIFIED — stable version:** npm currently assigns the `latest` dist-tag to `@browserbasehq/stagehand@4.5.0`. The same version history lists `v3-latest` as `3.7.4` and a separate `alpha` prerelease line at `4.6.0-alpha-…`. The repository TypeScript package manifest also names version `4.5.0`. Sources: [npm versions](https://www.npmjs.com/package/@browserbasehq/stagehand?activeTab=versions), [TypeScript package manifest](https://github.com/browserbase/stagehand/blob/main/packages/sdk-ts/package.json), [official changelog](https://github.com/browserbase/stagehand/blob/main/CHANGELOG.md).
- **SOURCE DISCREPANCY:** the GitHub Releases page still labels `@browserbasehq/stagehand@3.7.4` “Latest”, while npm’s `latest` dist-tag is 4.5.0. For the package resolved by a default npm install, use the npm dist-tag and package manifest. Source: [GitHub releases](https://github.com/browserbase/stagehand/releases), [npm versions](https://www.npmjs.com/package/@browserbasehq/stagehand?activeTab=versions).
- **UNVERIFIED — calendar release day:** npm renders a relative publish age rather than an absolute publication timestamp, and the age varied between page crawls. The exact UTC publish time and calendar day are **UNVERIFIED**; this note does not infer a date from the relative label. Source: [npm versions](https://www.npmjs.com/package/@browserbasehq/stagehand?activeTab=versions).

### License

- **VERIFIED:** MIT. Sources: [package manifest](https://github.com/browserbase/stagehand/blob/main/packages/sdk-ts/package.json), [repository LICENSE](https://github.com/browserbase/stagehand/blob/main/LICENSE), [npm package page](https://www.npmjs.com/package/@browserbasehq/stagehand).

### Runtime, browser, and install

- **VERIFIED:** The v4 TypeScript package declares Node.js `>=22.18.0`; the official install guide calls Node.js the recommended runtime and says Bun is supported. It also lists Python `>=3.11` and Go `>=1.26` for the other SDKs. Local launches require Chrome installed; cloud browser sessions do not require a local Chrome binary. Sources: [TypeScript package manifest](https://github.com/browserbase/stagehand/blob/main/packages/sdk-ts/package.json), [installation guide](https://docs.stagehand.dev/v4/first-steps/installation).
- **VERIFIED:** Stagehand drives Chromium over CDP and has no Playwright dependency. The browser guide offers `browserbase.launch()` for Browserbase cloud, `localBrowser.launch()` for a local browser, and `localBrowser.connect()` to attach to an existing Chromium browser over CDP. Sources: [introduction](https://docs.stagehand.dev/v4/first-steps/introduction), [browser guide](https://docs.stagehand.dev/v4/configuration/browser).
- **VERIFIED — official dependency guidance:** the installation guide lists `@browserbasehq/stagehand` with `zod@~4.4.3`; the quickstart imports schemas from `zod/v4`. For a reproducible latest-stable pin, the corresponding npm command is `npm install @browserbasehq/stagehand@4.5.0 'zod@~4.4.3'`. This command is an exact-version adaptation of the unpinned official install guidance and was **NOT RUN**. Sources: [installation guide](https://docs.stagehand.dev/v4/first-steps/installation), [quickstart](https://docs.stagehand.dev/v4/first-steps/quickstart), [npm package](https://www.npmjs.com/package/@browserbasehq/stagehand).

### v4 API entry points and Agent status

- **VERIFIED:** The current v4 TypeScript quickstart imports `localBrowser` and `Stagehand`, launches a browser, then constructs the client with `await Stagehand.create({ browser, model })`. It exposes `stagehand.act(instruction)`, `stagehand.observe(instruction)`, and `stagehand.extract(instruction, zodSchema)`; primitive results use `{ data, metadata }`. Sources: [quickstart](https://docs.stagehand.dev/v4/first-steps/quickstart), [v3-to-v4 migration guide](https://docs.stagehand.dev/v4/migrations/v3).
- **VERIFIED:** The v4 migration guide explicitly says `agent()` is gone and has no one-for-one replacement; v4 exposes discrete tools and leaves orchestration to the caller. Therefore tool #10’s “Agent” section must not present a built-in `agent()` API as available in the current 4.5.0 line. The npm `v3-latest` tag is still 3.7.4, so any built-in-agent walkthrough would need to be explicitly pinned and documented as v3. Sources: [migration guide](https://docs.stagehand.dev/v4/migrations/v3), [npm versions](https://www.npmjs.com/package/@browserbasehq/stagehand?activeTab=versions).

### Local/cloud routing and caching

- **VERIFIED:** Local browser and Browserbase-hosted browser are separate choices: docs position local launch for development/debugging and Browserbase for hosted browser infrastructure. With a local browser, provide a provider model/key or a caller-owned LLM callback; the local browser cannot use Browserbase Model Gateway. With a Browserbase browser and no `model`, requests route through Model Gateway and Browserbase selects a model per call. A model plus its provider API key calls that provider directly; a model without its key uses Model Gateway pinned to that model. The SDK asks the caller to read environment variables and pass keys explicitly. Sources: [quickstart](https://docs.stagehand.dev/v4/first-steps/quickstart), [models guide](https://docs.stagehand.dev/v4/configuration/models), [browser guide](https://docs.stagehand.dev/v4/configuration/browser).
- **VERIFIED:** Stagehand v4 result caching is Browserbase-managed and server-side. It requires a Browserbase browser and project-level request caching; eligible `act()`, `observe()`, and `extract()` results can be served without another model inference. The cache key uses the instruction, page content, and options. A local browser has no Browserbase session, so its `cache` setting has no effect and calls still use inference. Official guidance excludes sensitive or personalized pages from caching. Source: [caching guide](https://docs.stagehand.dev/v4/best-practices/caching).

### Telemetry and data flow

- **VERIFIED:** Stagehand’s built-in OpenTelemetry export is disabled when the `telemetry` option is omitted; the v4.5.0 changelog also records the change to keep telemetry disabled unless an OTLP traces endpoint is explicitly configured. If enabled, operation spans cover `act`, `observe`, and `extract`, log spans carry structured log data, and traces are sampled at 100%. Sources: [observability guide](https://docs.stagehand.dev/v4/configuration/observability), [v4.5.0 changelog](https://github.com/browserbase/stagehand/blob/main/CHANGELOG.md).
- **VERIFIED:** Model requests follow the configured route above: direct to the specified provider when an API key is supplied, through Browserbase Model Gateway with a Browserbase session when the model key is omitted, or through a caller-provided LLM callback. Browserbase server caching additionally processes eligible requests on Browserbase’s servers when enabled. Sources: [models guide](https://docs.stagehand.dev/v4/configuration/models), [caching guide](https://docs.stagehand.dev/v4/best-practices/caching).
- **UNVERIFIED:** The reviewed official SDK/docs do not fully enumerate the exact page-context payload sent to each model provider, retention periods for Browserbase sessions/inference/cache records, or whether any non-OTLP product diagnostics are emitted. Disabled OTLP export does not prove absence of every other network/data flow. Review Browserbase and selected model-provider privacy/retention terms before sending sensitive page data.

## Scope limits and handoff

- This file records official-source research only. The isolated package installation and one local M1-R02 deterministic SDK run are documented separately in [`m1-r02-20261207/run-record.md`](m1-r02-20261207/run-record.md).
- No model/provider request was made. Stagehand `observe`, `act`, and `extract`, Agent orchestration, the M1 test suite, repeatability, CI, and E1/S1 were **NOT RUN**.
- The relevant synthetic primary case is M1. Its approved demo rules remain the source of business truth; this research did not change the contract.

