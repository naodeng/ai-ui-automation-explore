# P4-B｜视觉实验评审

**状态：已完成获批的三轮截图视觉试验。** 三次模型断言均返回真，独立 E1 Oracle 也确认报价与零订单。本结果只作为单个案例和视口的候选证据，不是视觉准确率评估。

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

Provider 返回的错误信息很笼统，无法证明具体拒绝原因。本机 Midscene 1.18.3 源码确认，原设置关闭了全部当前页面帧，只把视口图作为参考图发送。当前测试改为 `screenshotIncluded: true`、`domIncluded: false`，不再传参考图。TypeScript 检查和三个定向单测通过；修正后真实模型验证仍是 `NOT RUN`，需另行授权。本次失败没有视觉结论。

## 发现与限制

- 新视觉发现：无。与 P3 的重叠率：NOT MEASURED；唯一输入复用已有 P3 合成故障证据，不构成视觉工具输出样本。
- 本次单个合成布局的三次模型输出均为真。跨案例准确率、误报/漏报率、其他视口和货币费用均 NOT MEASURED；模型输出只是候选证据，不能替代 E1 Oracle。
- 添加 Midscene 后，`npm audit --json` 报告 16 项 HIGH、0 项 CRITICAL。`npm audit fix --dry-run --json` 没有给出兼容的原位修复，建议将 Midscene 降至 1.12.5。未运行 audit fix 或添加 overrides；这个实验开发依赖仍有未解决风险。
- 截图离开本机供模型推理，因此本试验不是 air-gapped。P5/Agent 执行不属于本次范围。

## 下一道门禁

原批准样本及其后完整确定性 `npm test` 已完成：typecheck、29 项 unit、36 项 E1/M1/S1 Playwright 均通过；见[实际 P4 后基线](../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)。PR #3 合并前的 `validate` 和 `playwright` 均通过。之后单独执行的模型复核返回 HTTP 400，没有产生视觉判断；修正后的截图采集路径目前只有本地 typecheck 和单测证据。真实模型复核、更广泛视觉采样和遥测核验仍为 NOT RUN 或 UNVERIFIED。

官方资料：[Playwright Test + ChatGPT 订阅接入](https://www.midscenejs.com/get-started/web-sdk-chatgpt)、[数据隐私与发送内容](https://www.midscenejs.com/data-privacy)、[截图与 DOM 数据说明](https://www.midscenejs.com/faq)。
