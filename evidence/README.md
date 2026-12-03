# Evidence / 测试证据

当前仓库已有 E1/M1/S1 的本机合成浏览器与 Oracle 证据，也有 Playwright MCP 的 M1 单次交互证据。旧的 35 项记录 [`p3-baseline-20261203.json`](tool-runs/playwright-mcp/p3-baseline-20261203.json) 保留新增 M1-R03 文案回归前的历史状态；P4 Mock 后的 36 项记录 [`p3-baseline-after-mock-20261203.json`](tool-runs/playwright-mcp/p3-baseline-after-mock-20261203.json) 是实际视觉实验前的中间快照。2026-12-03 获批的 Midscene 视觉试验完成 3 个 E1 Run，每轮截图断言均返回真，并由独立 Oracle 核验；[P4 运行记录](tool-runs/playwright-mcp/p4-e1-visual-20261203.json)、[实际模型输入视口图](tool-runs/playwright-mcp/p4-e1-visual-model-input-20261203.jpg)和独立的[全页证据图](tool-runs/playwright-mcp/p4-e1-visual-20261203-run-1.png)可复查。实验后完整 `npm test` PASS：typecheck、29 项 unit、36 项 Playwright；36 个 Run ID、Seed、`app_commit` 和结果清单哈希见 [`p3-baseline-after-p4-20261203.json`](tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)。原始 Playwright 结果目录 `test-results/p3-evidence/` 由 Git 忽略。

以后每次执行仍须记录 Run ID、commit 或明确标记未记录、工具与浏览器版本、Seed、Fake Clock、允许 URL、动作日志、脱敏截图/Trace/网络摘要、独立业务 Oracle 结果和人工复核状态。此前人工驱动的 M1 JSON 未记录运行时 commit；当前状态无法反推出精确的历史工作树，应保持标记缺失，不用当前 HEAD 代填。

`evidence/raw/`、`evidence/private/` 会被 Git 忽略。未经审查的 Cookie、Token、真实用户数据、敏感 HAR 或截图不得入库。允许提交的只应是经过脱敏审核的合成样本。
