# Playwright Test Agents

**状态：已完成一次隔离 E1 工作流 smoke；工具评估和文章仍处于 draft，尚未完整验证。**

- 官方文档描述 Planner → Generator → Healer，并支持 `npx playwright init-agents --loop=codex`。Agent 定义由指令和 MCP 工具组成，模型由所选 Host 提供。
- 仓库锁定 `@playwright/test@1.65.1`；官方 npm Registry 当前列出 `playwright@1.65.2`。本轮没有升级依赖。
- 临时项目用本机 1.65.1 CLI 生成 Codex 定义后，运行了 Planner → Generator 和单条 E1-R01 门槛测试；最终 `test_run` 与 `test_debug` 均为 1/1 PASS。独立 Oracle 核对：99 元折扣 0、应付 99；100 元折扣 20、应付 80；订单仍为 0。
- 单独的故意过期标题定位器测试先失败 1/1，Healer 只改定位器后重跑 1/1 PASS。这不证明 Healer 能普遍正确修复。生成的 Healer 定义允许改断言和使用 `test.fixme()`；未经过受限工作区和人工 diff 审查前，不应在仓库启用。
- 全仓测试、重复 Run、M1/S1、CI 集成、Provider 留存和遥测均未验证；候选仍只是证据，没有进入正式回归测试。
- 详见[研究与实跑记录](../../evidence/tool-runs/playwright-test-agents/research-install-20261204.md)、[E1 运行证据](../../evidence/tool-runs/playwright-test-agents/e1-r01-20261205/)和[文章草稿](../../content/blog/drafts/tools/08-playwright-test-agents.md)。

## 下一道门槛

审查候选测试，并决定是否将其纳入维护中的测试套件。当前结论只适用于这一次合成 Run；不要据此推断完整工具覆盖或 CI 已就绪。
