# Evidence / 测试证据

当前仓库已有 E1/M1/S1 的本机合成浏览器与 Oracle 证据，也有 Playwright MCP 的 M1 单次交互证据。旧的 35 项记录 [`p3-baseline-20261203.json`](tool-runs/playwright-mcp/p3-baseline-20261203.json) 保留新增 M1-R03 文案回归前的历史状态；P4 Mock 后的 36 项记录 [`p3-baseline-after-mock-20261203.json`](tool-runs/playwright-mcp/p3-baseline-after-mock-20261203.json) 是实际视觉实验前的中间快照。2026-12-03 获批的 Midscene 视觉试验完成 3 个 E1 Run，每轮截图断言均返回真，并由独立 Oracle 核验；[P4 运行记录](tool-runs/playwright-mcp/p4-e1-visual-20261203.json)、[实际模型输入视口图](tool-runs/playwright-mcp/p4-e1-visual-model-input-20261203.jpg)和独立的[全页证据图](tool-runs/playwright-mcp/p4-e1-visual-20261203-run-1.png)可复查。实验后完整 `npm test` PASS：typecheck、29 项 unit、36 项 Playwright；36 个 Run ID、Seed、`app_commit` 和结果清单哈希见 [`p3-baseline-after-p4-20261203.json`](tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)。

评审修复后的第一轮 E1 复核没有得到视觉判断：模型端返回 HTTP 400，Midscene 自动重试一次，实际发出两次请求；独立 Oracle 确认 9,900 分报价、优惠券可用、订单为 0。见[失败记录](tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203.json)及其[视口参考图](tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203-model-input-reference.png)和[全页上下文图](tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203-full-page-context.png)。

获批的第二轮复核实际执行了修正后的截图路径：Midscene 报告包含当前 390×844 视口帧，DOM 未发送；Provider 仍返回 HTTP 400，并自动重试一次，共两次请求，没有视觉判断。推理前报价为 9,900 分、优惠 0 分、应付 9,900 分，优惠券可用、订单 0；推理后仍为优惠券可用、订单 0。响应带 `x-openai-authorization-error: 400`，但没有指出原因。脱敏离线核对发现运行时的 SIWC 访问凭证已过期；锁定版 Midscene 1.18.3 只对 HTTP 401 `token_expired` 触发刷新，因此授权过期是最可能原因，但未被 Provider 正文独立确认。凭证值未入库。见[运行记录](tool-runs/playwright-mcp/p4-e1-visual-corrected-20261203.json)、[模型输入 JPEG](tool-runs/playwright-mcp/p4-e1-visual-corrected-model-input-20261203.jpg)、[推理前视口 PNG](tool-runs/playwright-mcp/p4-e1-visual-corrected-viewport-20261203.png)和未发送的[全页上下文图](tool-runs/playwright-mcp/p4-e1-visual-corrected-full-page-20261203.png)。真实视觉结果仍为 `NOT RUN`；再试模型需要新授权。完整 Playwright 结果目录 `test-results/` 由 Git 忽略。

以后每次执行仍须记录 Run ID、commit 或明确标记未记录、工具与浏览器版本、Seed、Fake Clock、允许 URL、动作日志、脱敏截图/Trace/网络摘要、独立业务 Oracle 结果和人工复核状态。此前人工驱动的 M1 JSON 未记录运行时 commit；当前状态无法反推出精确的历史工作树，应保持标记缺失，不用当前 HEAD 代填。

`evidence/raw/`、`evidence/private/` 会被 Git 忽略。未经审查的 Cookie、Token、真实用户数据、敏感 HAR 或截图不得入库。允许提交的只应是经过脱敏审核的合成样本。
