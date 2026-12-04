# Midscene.js

**Status: narrow P4 E1 screenshot runs and one M1-R02 visual sample ran; the full tool assessment remains incomplete.** The article is still `draft / unverified`.

- Article depth: full article
- Primary case: M1
- Official project: <https://github.com/web-infra-dev/midscene>
- Article draft: [`content/blog/drafts/tools/07-midscene.md`](../../content/blog/drafts/tools/07-midscene.md)
- Chinese companion: [`README.zh-CN.md`](README.zh-CN.md)

## Verified facts (checked 2026-12-03)

- The official Releases page marked `v1.19.0` as latest. The local trial used pinned `@midscene/web@1.18.3` and `@midscene/cli@1.18.3`; `v1.19.0` was not tested.
- The official repository license and installed package metadata identify MIT.
- The official Playwright + ChatGPT setup documents Node.js `^20.19.0 || ^22.12.0 || >=24.0.0`. The local run used Node.js `26.13.1`, npm `11.20.0`, and Playwright Test `1.65.1`.

## Executed slice

- A clean temporary project installed pinned `@midscene/web@1.18.3`, `@playwright/test@1.65.1`, and `dotenv@18.0.10`; Chromium setup returned 0. A local DOM-only Playwright smoke imported `PlaywrightAiFixture()` and the Midscene reporter, passed one test, and saved a screenshot. No AI method, sign-in, provider request, or Midscene AI report was used. See the [sanitized record](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-20261204.json) and [screenshot](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-fixture-smoke-20261204.png).
- Synthetic E1, rule E1-R01, 99-unit C20 threshold, at a 390×844 viewport. The initial three screenshot-only assertions returned true; a separately authorized, reauthorized single retest also passed.
- The corrected path excluded DOM and sent the current viewport image to the configured ChatGPT service. Before reauthorization, two corrected-path attempts returned HTTP 400. The later pass is consistent with an expired SIWC credential being involved, but the provider did not confirm the cause.
- The independent E1 Oracle checked subtotal 9,900¢, discount 0¢, payable 9,900¢, coupon `available`, and zero orders. No real or sandbox order was created.
- Evidence and limitations: [P4 review](../../reports/P4_B_REVIEW.md), [reauthorized run record](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json), and [article draft](../../content/blog/drafts/tools/07-midscene.md).
- One separately approved M1-R02 visual slice passed on a synthetic Gold→Silver scenario. The model checked only whether the visible Silver tier and denied Gold-only outcome were readable; the independent Oracle confirmed denial for the old session, Silver at event version 6, retained historical coupon, and zero orders. See the [M1 run record](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-20261203.json) and [actual model input](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-model-input-20261203.jpg). The visual result does not prove authorization correctness.

## Remaining work

- **Partially run:** one M1-R02 visual slice and a clean-install fixture-only smoke. The full M1 primary-case assessment and AI Quick Start (sign-in plus model action/assertion), complete install/upgrade/uninstall path, and cross-case and cross-viewport evaluation remain **NOT RUN**.
- Accuracy, false-positive/negative rates, monetary cost, telemetry, and other process network traffic remain unmeasured or unverified. The model output is candidate evidence and does not replace the business Oracle.
- No further model run is authorized by this record. Keep the article `draft / unverified` until the missing evidence and technical, QA, and editorial reviews are complete.

## Official references

- [Releases](https://github.com/web-infra-dev/midscene/releases)
- [License](https://github.com/web-infra-dev/midscene/blob/main/LICENSE)
- [Playwright Test + ChatGPT setup](https://www.midscenejs.com/get-started/web-sdk-chatgpt)
