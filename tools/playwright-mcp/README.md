# Playwright MCP

**状态：官方资料核验与独立 stdio 启动实测完成；Codex Host 注册和本地 Demo 实测 NOT RUN。**

- 核查日期：2026-12-01
- 官方发布：`@playwright/mcp@0.0.86`（核查时 GitHub Releases 标为 Latest）；Node.js `>=20`；`Apache-2.0`。
- 实际运行：`npx --yes @playwright/mcp@0.0.86 --browser chromium --headless --isolated`。临时 stdio 验证器完成 `2025-06-18` MCP 握手、`tools/list` 和 `about:blank` 浏览器快照；共返回 25 个工具。证据：[stdio-smoke-20261201.json](../../evidence/tool-runs/playwright-mcp/stdio-smoke-20261201.json)。
- 依赖风险：本机 npm cache 确认 v0.0.86 使用 Playwright 与 `playwright-core@1.66.0-alpha-2026-11-18`。包只进入 npm cache，没有加入项目依赖。
- 本机：Node.js `v26.13.1`、npm `11.20.0`、Codex CLI `0.171.0`；未修改全局 Codex 配置。独立 stdio 验证不代表 Codex CLI / Desktop 已注册或工作。
- 遥测：**UNVERIFIED**。官方资料不足以证明没有遥测。
- 安全重点：实测工具清单含 `browser_evaluate` 与 `browser_run_code_unsafe`，均未调用。`browser_run_code_unsafe` 等同 RCE；origin 过滤只是便利护栏，不能替代宿主权限边界。Codex 虽提供工具白名单/黑名单，但本机实际过滤效果尚未验证；公开问题报告记录了旧 CLI 版本的白名单问题。
- 未实测：Codex Host 启动与工具过滤、M1 页面操作与 Oracle、外发流量、截图/Trace。
- 研究记录：[官方资料与安装准备](research-2026-12-01.md)
- 规范文章：[Playwright MCP 草稿](../../content/blog/drafts/tools/03-playwright-mcp.md)，已推进到 `draft / unverified`；没有 M1 业务实测结论。

## 下一步门槛

1. 先在不持久化全局配置的前提下核验 Codex Host 的工具过滤；必须确认 `browser_run_code_unsafe` 等高权限工具未暴露，且只启用本轮必需能力。Codex CLI `0.171.0` 的本机过滤行为尚未测试，公开的 [`enabled_tools` 问题 #47102](https://github.com/openai/codex/issues/47102) 记录了旧版本问题。
2. 工具过滤和宿主权限边界通过后，再单独批准在 M1 本地合成 Demo 上运行授权路径。
3. 只使用已批准的 M1 规则、固定 Seed/Fake Clock 与只读 Oracle；未知规则保持范围外。E1/S1 仅作为适用性迁移，不推断 S1 排队语义。
