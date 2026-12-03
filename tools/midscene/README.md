# Midscene.js

**Status: a narrow P4 E1 screenshot trial ran; the full tool assessment remains incomplete.** The article is still `draft / unverified`.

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

- Synthetic E1, rule E1-R01, 99-unit C20 threshold, at a 390×844 viewport. The initial three screenshot-only assertions returned true; a separately authorized, reauthorized single retest also passed.
- The corrected path excluded DOM and sent the current viewport image to the configured ChatGPT service. Before reauthorization, two corrected-path attempts returned HTTP 400. The later pass is consistent with an expired SIWC credential being involved, but the provider did not confirm the cause.
- The independent E1 Oracle checked subtotal 9,900¢, discount 0¢, payable 9,900¢, coupon `available`, and zero orders. No real or sandbox order was created.
- Evidence and limitations: [P4 review](../../reports/P4_B_REVIEW.md), [reauthorized run record](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json), and [article draft](../../content/blog/drafts/tools/07-midscene.md).

## Remaining work

- **NOT RUN:** Midscene on the M1 primary case; clean-install Quick Start; full install/upgrade/uninstall path; cross-case and cross-viewport evaluation.
- Accuracy, false-positive/negative rates, monetary cost, telemetry, and other process network traffic remain unmeasured or unverified. The model output is candidate evidence and does not replace the business Oracle.
- No further model run is authorized by this record. Keep the article `draft / unverified` until the missing evidence and technical, QA, and editorial reviews are complete.

## Official references

- [Releases](https://github.com/web-infra-dev/midscene/releases)
- [License](https://github.com/web-infra-dev/midscene/blob/main/LICENSE)
- [Playwright Test + ChatGPT setup](https://www.midscenejs.com/get-started/web-sdk-chatgpt)
