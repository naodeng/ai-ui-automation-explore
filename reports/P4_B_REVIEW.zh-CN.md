# P4-B｜视觉实验评审

**状态：已完成获批的 E1 截图试验和另行获批的一次 M1-R02 视觉样本。** E1 样本包含最初三次运行及一次重新授权后的复测；M1 样本包含一次运行。各视觉断言均返回 `PASS`，并分别由 E1/M1 Oracle 独立核验。这些只是两个单独规则和视口的候选观察，不构成视觉准确率评估，也不等于完成 M1 评估。

## 范围与证据

- 案例：合成 E1，规则 E1-R01，C20 的 99 元门槛边界。
- 输入：已有 P3-A 合成故障 `observation.json` 和同一运行的只读 `oracle.json`，位于 [P3 证据目录](../evidence/e1/run-contexts/p3-a/e1-6af9cb0d-4777-42ae-b538-acba74461fed/)。
- 固定观察记录显示应付 7,900 分、优惠 2,000 分；相同 Run 和 quote 的 Oracle 显示应付 9,900 分、优惠 0 分。
- 干跑输出 Oracle 金额不一致，并将候选交给人工复核；`defect_confirmed` 始终为 `false`。
- 输入来自确定性 P3 证据，不是视觉模型的解释；工具没有打开对应截图。

## 执行记录

| 项目 | 结果 |
|---|---|
| 命令 | `npm run p4:dry-run` |
| 退出码 | 0 |
| 运行环境 | Node.js 26.13.1；npm 11.20.0；分支 `develop`；基线提交 `e7b131e5ae606ce29c34b066c1b1f812a75a9111` |
| 模型 / 浏览器 / 外部请求 | NOT RUN / NOT RUN / 无 |
| 模型成本 | 0；未调用 Provider |
| 输出 | [干跑结果](../evidence/p4/e1-99-mock-dry-run.json)；[运行记录及输入哈希](../evidence/tool-runs/playwright-mcp/p4-visual-dry-run-20261203.json) |

## 实际视觉试验（2026-12-03）

上面的干跑仍只是 Mock 门禁检查。实际试验通过 Midscene + Playwright Test 访问本机合成 E1 Demo。三个独立 Run 各做一次截图断言，视口为 390×844；保存的全页 PNG 尺寸为 390×1131。

| 项目 | 结果 |
|---|---|
| 命令 | `env MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-20261203 npm run test:p4:e1-visual -- --repeat-each=3 --max-failures=1` |
| 退出码 | 0；Playwright 三次重复均通过 |
| 运行环境 | Node.js `v26.13.1`；npm `11.20.0`；Playwright Test `1.65.1`；`@midscene/web@1.18.3`；模型 `gpt-6-sol` |
| 发送数据 | 每个 Run 发送一张 390×844 合成视口截图；`domIncluded: false`；截图已发送到配置的 ChatGPT 服务 |
| 模型输出 | 三次均返回 `StatementIsTruthy: true`；总计 3,951 tokens；货币费用 NOT MEASURED |
| Oracle | 每个 Run：小计 9,900 分、优惠 0 分、应付 9,900 分；模型调用前后优惠券均为 `available`，订单均为 0 |
| 页面请求 | 未观察到跨源页面请求；模型 Provider 请求属于外部流量。遥测和其他进程的网络流量仍 UNVERIFIED |
| 证据 | [运行记录](../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203.json)；[实际模型输入视口图](../evidence/tool-runs/playwright-mcp/p4-e1-visual-model-input-20261203.jpg)；独立的 [Run 1](../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203-run-1.png) 和 [Run 3](../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203-run-3.png) 全页图 |

最初生成的逐 Run 摘要因检测 `result.pass`，把正常完成的断言记成了 `CANDIDATE`。Midscene 1.18.3 在 `keepRawResponse: false` 时，断言为真会正常返回 `undefined`；原始三条响应均为真。现已在 `tests/p4/visual-outcome.ts` 修正分类器，三个定向单测通过；没有重复调用模型。

三份 Midscene HTML 报告保留了推理实际使用的 390×844 视口图。从三份报告恢复出的 JPEG 字节完全一致，已提交并记录 SHA-256：`d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`。390×1131 PNG 是另外保存的全页证据，并非模型输入。模型返回假仍记作候选，推理错误则记为 `ERROR`、先写摘要再令测试失败。原评审修复当时没有重新调用模型；之后单独获批的复核见下文。

### Review 修复后的复核（2026-12-03）

| 项目 | 结果 |
|---|---|
| 命令 | `MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-fixcheck-20261203 npm run test:p4:e1-visual -- --grep P4-E1-V01 --max-failures=1` |
| 退出码 | 1；Playwright 单测失败，未获得视觉判断 |
| 模型请求 | HTTP 400 `Bad Request`；Midscene 自动重试一次，因此一次 Playwright 执行产生两次 HTTP 请求。响应没有指出被拒绝的字段，之后没有追加模型调用。 |
| 输入证据 | 390×844 视口 PNG 被作为参考图发送，同时 `screenshotIncluded: false`；本机锁定版本 Midscene 因而没有提供当前页面帧。实际输入：[视口 PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203-model-input-reference.png)，SHA-256 `72ba175a16251330f190c0b53a4e4001dccb14439b4b7e2ad3ba78a53206139d`。独立的 [390×1131 全页图](../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203-full-page-context.png) 未发送。 |
| 独立 Oracle | 推理前后均为小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券 `available`、订单 0。 |
| 证据 | [失败运行记录](../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203.json)；未创建真实订单或沙盒订单。 |

Provider 返回的错误信息很笼统，无法证明这次请求的具体拒绝原因。本机 Midscene 1.18.3 源码确认，原设置关闭了全部当前页面帧，只把视口图作为参考图发送。测试随后改为 `screenshotIncluded: true`、`domIncluded: false`，不再传参考图。当时修正后的请求尚未执行；后来获批的单次复核见下文。

### 修正截图路径后的复核（2026-12-03）

| 项目 | 结果 |
|---|---|
| Run ID / commit | `e1-p4-0b092c87-8308-4e0f-87bf-e442b30ec789` / `775c243538010c359234edf77e708f48fb25f248` |
| 命令 | `MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-corrected-20261203 npm run test:p4:e1-visual -- --grep P4-E1-V01 --max-failures=1` |
| 退出码 | 1；一个 Playwright 测试记录推理错误后失败 |
| 模型请求 | HTTP 400 `Bad Request`；Midscene 自动重试一次，本测试共两次 HTTP 请求。响应含 `x-openai-authorization-error: 400`，但通用错误正文没有说明原因。 |
| 截图路径 | `screenshotIncluded: true`、`domIncluded: false`。本次 Midscene 报告包含 390×844 当前视口 JPEG，SHA-256 为 `d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`；图像字节与此前确定性视口输入一致。另存的[视口 PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-viewport-20261203.png)和[390×1131 全页 PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-full-page-20261203.png)用于留证；全页图未发送。 |
| 独立 Oracle | 推理前：小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券 `available`、订单 0。推理失败后：优惠券 `available`、订单 0。 |
| 证据 | [脱敏运行记录](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-20261203.json)和[当前视口 JPEG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-model-input-20261203.jpg)。原始报告和 Trace 留在 Git 忽略目录；未记录请求 ID 和 Cookie。 |

本次运行确认 Midscene 捕获并提供了当前视口，且排除了 DOM；但仍未得到视觉判断。脱敏的离线核对发现运行时 SIWC 访问凭证已过期。锁定版本 Midscene 1.18.3 仅在收到 HTTP 401 且错误码为 `token_expired` 时进入自动凭证刷新；本次是通用 HTTP 400，因此没有触发该刷新路径。SIWC 授权过期是当时最可能的原因，但 Provider 的通用响应无法独立证实；没有记录任何凭证值。没有创建真实订单或沙盒订单。之后的重新授权复测见下节；此后的其他模型调用仍需单独批准。

### SIWC 重新授权后的复测（2026-12-03）

| 项目 | 结果 |
|---|---|
| Run ID / commit | `e1-p4-742e6ef1-816a-4f4f-ab87-fa753c598c6d` / `7d0e1655cebab962bc4449a9882c9e95a242d86e` |
| 重新授权 | `pnpm dlx -y @midscene/cli@1.18.3 model siwc login --no-open`；CLI 报告登录成功。访问令牌输出已过滤并丢弃，凭证值未记录。 |
| 命令 | `MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-reauthorized-20261203 npm run test:p4:e1-visual -- --grep P4-E1-V01 --max-failures=1` |
| 退出码 | 0；1 个 Playwright 测试通过 |
| 模型输出 | Midscene 截图断言 `PASS`；Runner 未报告自动重试。Provider HTTP 尝试数未单独埋点。 |
| 截图输入 | 同一修正路径的 390×844 当前视口 JPEG，SHA-256 `d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`；`domIncluded: false`。390×1131 全页 PNG 未发送。 |
| 独立 Oracle | 推理前后均为小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券 `available`、订单 0；页面未发起跨源请求。 |
| 证据 | [脱敏运行记录](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json)、[模型输入 JPEG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-model-input-20261203.jpg)、[视口 PNG](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-viewport-20261203.png)、[未发送的全页图](../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-full-page-20261203.png)。 |

相同的修正截图路径在重新授权后通过，支持此前 HTTP 400 与过期 SIWC 凭证有关的判断；Provider 并未直接确认失败原因。该结果只是一项案例和视口的候选证据。没有测量准确率、货币费用、遥测或其他进程网络流量。

### M1-R02 视觉样本（2026-12-03）

| 项目 | 结果 |
|---|---|
| 场景 / Run ID | `m1-697f59c9-de3b-4aaa-b36b-6bed21537c0d`（初始种子）/ `m1-6ce3209e-1d27-4607-b344-84e7124eeb15`（金降银场景） |
| 规则与提交 | M1-R02 / 应用提交 `f98dfd64903b094b51860cb2566262ebe15699de`；运行时测试 harness 文件尚未提交 |
| 命令 | `MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-m1-r02-visual-20261203 npm run test:p4:m1-r02-visual -- --grep P4-M1-R02-V01 --max-failures=1` |
| 退出码 | 0；1 个 Playwright 测试通过，Runner 重试 0 次 |
| 环境 | Node.js 26.13.1；npm 11.20.0；Playwright Test 1.65.1；`@midscene/web` 1.18.3；模型 `gpt-6-sol` |
| 模型输入与范围 | 一张 390×844 当前视口 JPEG，不含 DOM，SHA-256 `88bc1f2e8455f20db96341c7083a73f0f94abd3e750cc709b3d45389ca99c8d4`。断言只判断可见的 Silver 等级和 Gold-only 拒绝结果是否清晰可读、无裁切或重叠。模型结果：`PASS`。390×2335 全页上下文图未发送。 |
| 独立 M1 Oracle | 在合成 M1-R02 场景中，旧会话仍可用，但其 Gold-only 请求被拒绝；事件版本 6 的有效等级为 Silver。固定场景时钟下，历史优惠券仍为 `valid_at_seed`。推理前后 Oracle 状态不变；创建订单：0。 |
| 证据 | [脱敏运行记录](../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-20261203.json)、[实际模型输入 JPEG](../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-model-input-20261203.jpg)、[视口 PNG](../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-viewport-20261203.png)和[未发送的全页上下文图](../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-full-page-context-20261203.png)。 |

这只是一个合成规则和视口的样本。视觉 `PASS` 表示展示内容看起来清晰可读；授权结果以独立 Oracle 为证。它不能证明 Midscene 在 M1 上的准确率，也不能代表完整 M1 教程或工具评估。Provider HTTP 尝试数未单独埋点；tokens、费用、准确率、遥测和其他进程网络流量均未测量或核实。

## 发现与限制

- 新视觉发现：无。与 P3 的重叠率：NOT MEASURED；唯一输入复用已有 P3 合成故障证据，不构成视觉工具输出样本。
- 四个 E1 视觉结果（最初三轮及一次重新授权复测）和一个 M1-R02 结果，均只在各自合成输入上为真。跨案例准确率、误报/漏报率、其他视口和货币费用均 NOT MEASURED；模型输出只是候选证据，不能替代 E1 或 M1 Oracle。
- 添加 Midscene 后，`npm audit --json` 报告 16 项 HIGH、0 项 CRITICAL。`npm audit fix --dry-run --json` 没有给出兼容的原位修复，建议将 Midscene 降至 1.12.5。后续 `npm explain` 命令确认所有被命中的副本都由仓库 devDependency `@midscene/web@1.18.3` 引入；`ws` 告警对应 `socket.io-client` 下嵌套的 8.21.3，另有一份 8.23.1。只读源码检索在 P4 视觉测试与 reporter 配置中找到 Midscene 引用，未在 `demos/` 下找到匹配导入。之后只读核对官方 `v1.19.0` manifests 和 workspace lock，仍发现 `basic-ftp@5.3.1`、`extract-zip@2.0.1`、嵌套 `ws@8.21.3` 和 `zod@3.25.76`；`@midscene/web@1.19.0` 的直接 `ws` 范围已为 `^8.22.1`，但官方锁文件仍解析出 `engine.io-client` 下的 8.21.3，Midscene 包的 `zod` 范围仍为 `^3.25.1`。已记录的 1.19.0 发布包审计仍为 16 项 HIGH、0 项 CRITICAL。该核对缩小了依赖及源码范围，但没有证明漏洞不可利用或运行时不可达。未运行 audit fix 或添加 overrides。见[依赖、源码范围与版本约束记录](../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)。
- 截图离开本机供模型推理，因此本试验不是 air-gapped。P5/Agent 执行不属于本次范围。

## 下一道门禁

原批准样本及其后完整确定性 `npm test` 已完成：typecheck、29 项 unit、36 项 E1/M1/S1 Playwright 均通过；见[实际 P4 后基线](../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)。PR #4 已合并，PR 和合并后 `project-quality-gates` 均通过。修正后的 E1 截图路径先在过期 SIWC 凭证下返回 HTTP 400；重新授权后，单项复测通过。前次失败及复测支持凭证过期的推断，但 Provider 未直接确认。此后还完成一次 M1-R02 视觉样本，授权结果由 M1 Oracle 独立确认。完整 M1 评估、跨案例准确率和遥测核验仍为 NOT RUN 或 UNVERIFIED。

官方资料：[Playwright Test + ChatGPT 订阅接入](https://www.midscenejs.com/get-started/web-sdk-chatgpt)、[Midscene ChatGPT 订阅配置](https://www.midscenejs.com/chatgpt-subscription.html)、[模型连接排查](https://www.midscenejs.com/model-config)、[数据隐私与发送内容](https://www.midscenejs.com/data-privacy)、[截图与 DOM 数据说明](https://www.midscenejs.com/faq)。
