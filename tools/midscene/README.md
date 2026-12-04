# Midscene.js

**Status: narrow P4 E1 screenshot runs and one M1-R02 visual sample ran; the full tool assessment remains incomplete.** The article is still `draft / unverified`.

- Article depth: full article
- Primary case: M1
- Official project: <https://github.com/web-infra-dev/midscene>
- Article draft: [`content/blog/drafts/tools/07-midscene.md`](../../content/blog/drafts/tools/07-midscene.md)
- Chinese companion: [`README.zh-CN.md`](README.zh-CN.md)

## Verified facts (checked 2026-12-04)

- The official Releases page marked [`v1.19.0`](https://github.com/web-infra-dev/midscene/releases/tag/v1.19.0) as latest. Visual runs used `@midscene/web@1.18.3`. A separate temporary project upgraded from 1.18.3 to 1.19.0, resolved the fixture and reporter imports, and passed one local Chromium smoke against synthetic `page.setContent()` HTML. No E1/M1 demo route or Midscene AI method ran.
- The official repository license and installed package metadata identify MIT.
- The official Playwright + ChatGPT setup documents Node.js `^20.19.0 || ^22.12.0 || >=24.0.0`. Visual runs used Node.js `26.13.1` and npm `11.20.0`; the package lifecycle check used Node.js `26.14.0` and npm `11.21.3`.

## Executed slice

- A clean temporary project installed pinned `@midscene/web@1.18.3`, `@playwright/test@1.65.1`, and `dotenv@18.0.10`; Chromium setup returned 0. A local DOM-only Playwright smoke imported `PlaywrightAiFixture()` and the Midscene reporter, passed one test, and saved a screenshot. No AI method, sign-in, provider request, or Midscene AI report was used. See the [sanitized record](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-20261204.json) and [screenshot](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-fixture-smoke-20261204.png).
- A separate no-model package lifecycle check upgraded `@midscene/web` from 1.18.3 to 1.19.0, resolved `PlaywrightAiFixture` and reporter imports, and passed one local Chromium fixture test; it then uninstalled Midscene and confirmed only Playwright Test and dotenv remained. `npm audit` found 16 HIGH and 0 CRITICAL package findings across seven advisories rooted in `basic-ftp@5.3.1`, `extract-zip@2.0.1`, `ws@8.21.3`, and `zod@3.25.76`. The repository's own lock at commit `04e46ef`, which pins `@midscene/web@1.18.3` as a dev dependency, reports the same 16 HIGH findings. The GHSA advisories list fixes for basic-ftp, ws, and zod; the two extract-zip advisories list no patched version. npm's `--force` suggestion would downgrade Midscene to 1.12.5 as a breaking change, so no fix was applied. Follow-up `npm explain basic-ftp --json`, `npm explain extract-zip --json`, `npm explain ws --json`, and `npm explain zod --json` checks (all exit 0) confirmed that each flagged copy is rooted in the repository's `@midscene/web@1.18.3` dev dependency. The `ws` advisory is for the nested `8.21.3` copy under `socket.io-client`; `npm explain` also showed a separate `8.23.1` copy. This narrows the dependency scope but does not establish exploitability or application-route reachability. See the [lifecycle and repository audit record](../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json) and [smoke screenshot](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-v1.19.0-fixture-smoke-20261204.png). No model action was run on 1.19.0.
- A read-only source inventory found Midscene imports only in the two P4 visual specs and their Playwright reporter configs; `package.json` declares it as a dev dependency, and the search found no matching import under `demos/`. The pinned repository lockfile ranges are `get-uri` → `basic-ftp@^5.0.2`, `@puppeteer/browsers` → `extract-zip@^2.0.1`, `engine.io-client` → `ws@~8.21.0`, and Midscene/Chromium components → `zod@^3.25.x`. A follow-up read-only review of the official `v1.19.0` manifests and workspace lock found that the latest checked source still resolves `basic-ftp@5.3.1`, `extract-zip@2.0.1`, nested `engine.io-client → ws@8.21.3`, and `zod@3.25.76`. The direct `@midscene/web@1.19.0` `ws` range is now `^8.22.1` (its workspace lock resolves 8.22.1), but the separate nested 8.21.3 remains; Midscene package manifests still declare `zod@^3.25.1`. The published-package audit for 1.19.0 already recorded 16 HIGH and 0 CRITICAL findings. This narrows source use but does not establish exploitability or runtime reachability. No direct override was applied. See the [scope and range analysis](../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json).
- Synthetic E1, rule E1-R01, 99-unit C20 threshold, at a 390×844 viewport. The initial three screenshot-only assertions returned true; a separately authorized, reauthorized single retest also passed.
- The corrected path excluded DOM and sent the current viewport image to the configured ChatGPT service. Before reauthorization, two corrected-path attempts returned HTTP 400. The later pass is consistent with an expired SIWC credential being involved, but the provider did not confirm the cause.
- The independent E1 Oracle checked subtotal 9,900¢, discount 0¢, payable 9,900¢, coupon `available`, and zero orders. No real or sandbox order was created.
- Evidence and limitations: [P4 review](../../reports/P4_B_REVIEW.md), [reauthorized run record](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json), and [article draft](../../content/blog/drafts/tools/07-midscene.md).
- One separately approved M1-R02 visual slice passed on a synthetic Gold→Silver scenario. The model checked only whether the visible Silver tier and denied Gold-only outcome were readable; the independent Oracle confirmed denial for the old session, Silver at event version 6, retained historical coupon, and zero orders. See the [M1 run record](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-20261203.json) and [actual model input](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-model-input-20261203.jpg). The visual result does not prove authorization correctness.

## Remaining work

- **Partially run:** one M1-R02 visual slice, a clean-install fixture-only smoke, and a package-only 1.19.0 upgrade/import/fixture-smoke/uninstall check. The full M1 primary-case assessment, AI Quick Start (sign-in plus model action/assertion), E1/M1 demo-route E2E on 1.19.0, and cross-case and cross-viewport evaluation remain **NOT RUN**.
- Accuracy, false-positive/negative rates, monetary cost, telemetry, and other process network traffic remain unmeasured or unverified. The model output is candidate evidence and does not replace the business Oracle.
- No further model run is authorized by this record. Keep the article `draft / unverified` until the missing evidence and technical, QA, and editorial reviews are complete.

## Official references

- [Releases](https://github.com/web-infra-dev/midscene/releases)
- [License](https://github.com/web-infra-dev/midscene/blob/main/LICENSE)
- [Playwright Test + ChatGPT setup](https://www.midscenejs.com/get-started/web-sdk-chatgpt)
