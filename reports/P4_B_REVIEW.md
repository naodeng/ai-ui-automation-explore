# P4-B | Visual Experiment Review

**Status: the approved three-run screenshot-only visual trial completed.** Each model assertion returned true and the independent E1 Oracle agreed on the quote and zero orders. This is candidate evidence for one case and viewport, not a visual-accuracy estimate.

## Scope and evidence

- Case: synthetic E1, rule E1-R01, the 99-unit C20 threshold boundary.
- Input: the existing P3-A seeded-fault `observation.json` and the matching read-only `oracle.json` under [the P3 evidence directory](../evidence/e1/run-contexts/p3-a/e1-6af9cb0d-4777-42ae-b538-acba74461fed/).
- The canned observation reports payable 7,900 cents and discount 2,000 cents; its same-Run, same-quote Oracle reports payable 9,900 cents and discount 0 cents.
- The harness reports an Oracle mismatch and routes the candidate to human review. It always leaves `defect_confirmed` false.
- The fixture is deterministic P3 evidence, not a visual model's interpretation. The harness does not open the corresponding screenshot.

## Run record

| Item | Result |
|---|---|
| Command | `npm run p4:dry-run` |
| Exit code | 0 |
| Runtime | Node.js 26.13.1; npm 11.20.0; branch `develop`; base commit `e7b131e5ae606ce29c34b066c1b1f812a75a9111` |
| Model / browser / external request | NOT RUN / NOT RUN / none |
| Model cost | 0; no provider was called |
| Output | [Dry-run result](../evidence/p4/e1-99-mock-dry-run.json); [run record and input hashes](../evidence/tool-runs/playwright-mcp/p4-visual-dry-run-20261203.json) |

## Actual visual trial (2026-12-03)

The dry run above remains a mock-only gate check. The live experiment used Midscene with Playwright Test against the local synthetic E1 demo. Each independent run made one screenshot assertion at a 390×844 viewport; the captured full-page PNGs are 390×1131 pixels.

| Item | Result |
|---|---|
| Command | `env MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-20261203 npm run test:p4:e1-visual -- --repeat-each=3 --max-failures=1` |
| Exit code | 0; 3/3 Playwright repetitions passed |
| Runtime | Node.js `v26.13.1`; npm `11.20.0`; Playwright Test `1.65.1`; `@midscene/web@1.18.3`; model `gpt-6-sol` |
| Data sent | One 390×844 synthetic viewport screenshot per run; `domIncluded: false`; screenshots were sent to the configured ChatGPT service |
| Model output | Three `StatementIsTruthy: true` responses; 3,951 total tokens; monetary cost NOT MEASURED |
| Oracle | Each Run: subtotal 9,900¢, discount 0¢, payable 9,900¢; coupon remained `available`; orders remained 0 before and after the model call |
| Page requests | No off-origin page requests observed; provider requests are external. Telemetry and other process network traffic remain UNVERIFIED |
| Evidence | [Run record](../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203.json); [actual model-input viewport image](../evidence/tool-runs/playwright-mcp/p4-e1-visual-model-input-20261203.jpg); separate [Run 1](../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203-run-1.png) and [Run 3](../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203-run-3.png) full-page images |

The first generated per-run summaries labelled fulfilled assertions `CANDIDATE` because the harness expected `result.pass`. In Midscene 1.18.3, `aiAssert` resolves `undefined` on a passing assertion when `keepRawResponse` is false; the raw responses above are true. The classifier was corrected in `tests/p4/visual-outcome.ts`, and its three focused unit tests passed. The three model calls were not repeated.

The three Midscene HTML reports preserve the actual 390×844 viewport image used for inference. Its identical JPEG bytes were extracted from all three reports and committed with SHA-256 `d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`. The 390×1131 PNGs are separate full-page evidence and were not the model input. A false visual judgment remains a candidate; an inference error is recorded as `ERROR`, its summary is written, and the test then fails. The original review fix was not model-rerun until the separately approved follow-up recorded below.

### Post-review verification attempt (2026-12-03)

| Item | Result |
|---|---|
| Command | `MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-fixcheck-20261203 npm run test:p4:e1-visual -- --grep P4-E1-V01 --max-failures=1` |
| Exit code | 1; one Playwright test failed before receiving a visual judgment |
| Model request | HTTP 400 `Bad Request`; Midscene automatically retried once, so one test run caused two HTTP attempts. The response body did not identify the rejected field. No further model calls were made. |
| Input evidence | The 390×844 viewport PNG was submitted as a reference image while `screenshotIncluded: false`; the pinned Midscene adapter therefore constructed no current-page frames. Exact input: [PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203-model-input-reference.png), SHA-256 `72ba175a16251330f190c0b53a4e4001dccb14439b4b7e2ad3ba78a53206139d`. Separate [390×1131 full-page image](../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203-full-page-context.png) was not sent. |
| Independent Oracle | Before and after inference: subtotal 9,900¢, discount 0¢, payable 9,900¢, coupon `available`, orders 0. |
| Evidence | [Failure record](../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203.json). No real or sandbox order was created. |

The generic provider error does not establish why that request was rejected. Local Midscene 1.18.3 source confirms the previous setup disabled all current-page frames and sent the viewport only as a reference image. The harness was changed to call `aiBoolean` with `screenshotIncluded: true` and `domIncluded: false`, without a reference image. At that point the corrected request had not yet been attempted; the separately approved attempt is recorded below.

### Corrected capture-path attempt (2026-12-03)

| Item | Result |
|---|---|
| Run ID / commit | `e1-p4-0b092c87-8308-4e0f-87bf-e442b30ec789` / `775c243538010c359234edf77e708f48fb25f248` |
| Command | `MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-corrected-20261203 npm run test:p4:e1-visual -- --grep P4-E1-V01 --max-failures=1` |
| Exit code | 1; one Playwright test failed after its inference error was recorded |
| Model request | HTTP 400 `Bad Request`; Midscene retried once (2 HTTP attempts for this one test). The response included `x-openai-authorization-error: 400`, but the generic body did not identify the cause. |
| Screenshot path | `screenshotIncluded: true`, `domIncluded: false`. The run-specific Midscene report contains a 390×844 current-viewport JPEG with SHA-256 `d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`; it is byte-identical to the prior deterministic viewport input. The separately captured [viewport PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-viewport-20261203.png) and [390×1131 full-page PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-full-page-20261203.png) are evidence; the full-page image was not sent. |
| Independent Oracle | Before inference: subtotal 9,900¢, discount 0¢, payable 9,900¢, coupon `available`, orders 0. After the failed inference: coupon `available`, orders 0. |
| Evidence | [Sanitized run record](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-20261203.json) and [exact current-viewport JPEG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-model-input-20261203.jpg). Raw report and trace stay in ignored local directories; request IDs and cookies are omitted. |

This run confirms Midscene captured and included the current viewport with DOM disabled, but it still produced no visual judgment. Secret-safe offline triage found the saved SIWC access credential was expired at run time. In pinned Midscene 1.18.3, automatic credential refresh is triggered only for HTTP 401 with code `token_expired`; the observed generic HTTP 400 did not enter that path. Expired SIWC authorization was the leading cause at the time, though the provider response did not confirm it. Credential values were not recorded. No real or sandbox order was created. The later reauthorized retest is recorded below; any additional model call requires separate approval.

### Reauthorized retest (2026-12-03)

| Item | Result |
|---|---|
| Run ID / commit | `e1-p4-742e6ef1-816a-4f4f-ab87-fa753c598c6d` / `7d0e1655cebab962bc4449a9882c9e95a242d86e` |
| Reauthorization | `pnpm dlx -y @midscene/cli@1.18.3 model siwc login --no-open`; the CLI reported successful sign-in. Its access-token output was filtered and discarded; no credential values were recorded. |
| Command | `MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-reauthorized-20261203 npm run test:p4:e1-visual -- --grep P4-E1-V01 --max-failures=1` |
| Exit code | 0; one Playwright test passed |
| Model output | Midscene screenshot assertion `PASS`; the runner reported no automatic retry. Provider HTTP attempts were not instrumented separately. |
| Screenshot input | Same corrected path and 390×844 current-viewport JPEG, SHA-256 `d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`; `domIncluded: false`. The 390×1131 full-page PNG was not sent. |
| Independent Oracle | Before and after inference: subtotal 9,900¢, discount 0¢, payable 9,900¢, coupon `available`, orders 0; no off-origin page requests were observed. |
| Evidence | [Sanitized run record](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json), [model-input JPEG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-model-input-20261203.jpg), [viewport PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-viewport-20261203.png), and the [unsent full-page image](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-full-page-20261203.png). |

The same corrected capture path passed after SIWC reauthorization, supporting the hypothesis that the preceding HTTP 400s were related to the expired credential; the provider did not confirm the cause directly. This is candidate evidence for one case and viewport only. Accuracy, monetary cost, telemetry, and other-process network traffic were not measured.

## Findings and limits

- New visual findings: none. P3 overlap rate: NOT MEASURED; this single input replays existing P3 seeded-fault evidence and is not a sample of visual-tool output.
- The original three-run sample and the single reauthorized run were positive for this one synthetic layout. Cross-case accuracy, false-positive/negative rates, other viewports, and monetary cost were NOT MEASURED; the model output remains candidate evidence and does not replace the E1 Oracle.
- `npm audit --json` reported 16 HIGH and 0 CRITICAL advisories after adding Midscene. `npm audit fix --dry-run --json` offered no in-place compatible fix and suggested downgrading Midscene to 1.12.5. No audit fix or overrides were applied; treat this experimental dev dependency as unresolved risk.
- The screenshots left the machine for model inference, so this was not air-gapped. P5/Agent execution remains outside this trial.

## Next gate

The original approved sample and its post-P4 deterministic `npm test` are complete: typecheck, 29 unit tests, and 36 E1/M1/S1 Playwright tests passed; see the [post-P4 baseline](../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json). PR #4 was merged; its PR and post-merge `project-quality-gates` runs passed. The corrected capture path first returned HTTP 400 while the SIWC access credential was expired. After reauthorization, one Playwright run passed and the screenshot assertion returned true. This supports the stale-credential hypothesis, though the provider did not state the cause directly. Cross-case visual sampling, accuracy, and telemetry remain NOT RUN or UNVERIFIED.

Official references: [Playwright Test + ChatGPT subscription setup](https://www.midscenejs.com/get-started/web-sdk-chatgpt), [Midscene ChatGPT subscription setup](https://www.midscenejs.com/chatgpt-subscription.html), [model connectivity troubleshooting](https://www.midscenejs.com/model-config), [data privacy and transmission](https://www.midscenejs.com/data-privacy), and [screenshot and DOM data](https://www.midscenejs.com/faq).
