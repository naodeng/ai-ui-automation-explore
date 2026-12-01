# Playwright MCP

**状态：官方资料与独立 stdio 启动实测完成；首次 Codex CLI 工具过滤检查未通过；临时 CODEX_HOME 隔离配置已本机核验，但没有认证信息，尚未重试模型请求。持久 Host 注册和本地 Demo NOT RUN。**

- 核查日期：2026-12-01
- 官方发布：`@playwright/mcp@0.0.86`（核查时 GitHub Releases 标为 Latest）；Node.js `>=20`；`Apache-2.0`。
- 实际运行：`npx --yes @playwright/mcp@0.0.86 --browser chromium --headless --isolated`。临时 stdio 验证器完成 `2025-06-18` MCP 握手、`tools/list` 和 `about:blank` 浏览器快照；共返回 25 个工具。证据：[stdio-smoke-20261201.json](../../evidence/tool-runs/playwright-mcp/stdio-smoke-20261201.json)。
- 依赖风险：本机 npm cache 确认 v0.0.86 使用 Playwright 与 `playwright-core@1.66.0-alpha-2026-11-18`。包只进入 npm cache，没有加入项目依赖。
- 本机：Node.js `v26.13.1`、npm `11.20.0`、Codex CLI `0.171.0`；未修改全局 Codex 配置。一次临时 Codex 可见性请求返回空列表 `[]`，未暴露预期的 `browser_snapshot`，判为 **FAIL_OBSERVED**；没有调用工具。
- 遥测：**UNVERIFIED**。官方资料不足以证明没有遥测。
- 安全重点：实测工具清单含 `browser_evaluate` 与 `browser_run_code_unsafe`，均未调用。`browser_run_code_unsafe` 等同 RCE；origin 过滤只是便利护栏，不能替代宿主权限边界。Codex 提供工具白名单/黑名单；本机临时检查返回空列表，过滤根因未确认。公开问题报告记录了旧 CLI 版本的白名单问题。
- 隔离问题：命令行 `mcp_servers` 覆盖与现有用户配置合并，其他 MCP Server 项仍在可用范围；名称未写入证据。此次模型请求可能看到其它工具描述，具体暴露集合未确认。
- 后续本机隔离复核：新建临时 `CODEX_HOME` 后，`codex mcp list` 只显示 Playwright；`codex mcp get` 确认白名单精确为 `browser_snapshot`。该临时 home 未登录，也没有 API Key 环境变量；没有复制认证文件，因此未发起第二次模型请求。完整结果见 [codex-filter-20261201.json](../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)。
- 未实测：Codex Desktop、M1 页面操作与 Oracle、外发流量、截图/Trace。临时 CLI 过滤失败的根因尚未确认。
- 研究记录：[官方资料与安装准备](research-2026-12-01.md)
- 规范文章：[Playwright MCP 草稿](../../content/blog/drafts/tools/03-playwright-mcp.md)，已推进到 `draft / unverified`；没有 M1 业务实测结论。

## 下一步门槛

1. 选择一种同时保留认证并隔离 MCP 的临时 Host 路径，再复核模型实际可见工具。候选 `codex exec --ignore-user-config` 会跳过用户配置；它是否只加载目标 MCP、以及是否改变当前 Provider/模型都未实测，不可直接当作已验证方案。此前 `enabled_tools` 结果仍为 `FAIL_OBSERVED`；公开问题见 [#47102](https://github.com/openai/codex/issues/47102)。
2. 工具过滤和宿主权限边界通过后，再单独批准在 M1 本地合成 Demo 上运行授权路径。
3. 只使用已批准的 M1 规则、固定 Seed/Fake Clock 与只读 Oracle；未知规则保持范围外。E1/S1 仅作为适用性迁移，不推断 S1 排队语义。
