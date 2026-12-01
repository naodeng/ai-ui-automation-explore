# Playwright MCP

**状态：官方资料核验完成；在线安装、Codex Host 注册与本地 Demo 实测均 NOT RUN，等待人工批准。**

- 核查日期：2026-12-01
- 官方发布：`@playwright/mcp@0.0.86`（核查时 GitHub Releases 标为 Latest）；Node.js `>=20`；`Apache-2.0`。
- 依赖风险：v0.0.86 tag 把 Playwright 依赖固定到 `1.66.0-alpha-2026-11-18`。获批安装后要确认发布包依赖并验证浏览器可用性。
- 本机：Node.js `v26.13.1`、npm `11.20.0`；仓库没有安装该包。`codex mcp add --help` 可用；Codex Desktop 的配置发现与启动尚未验证。
- 遥测：**UNVERIFIED**。官方资料不足以证明没有遥测。
- 安全重点：默认 headed 且使用持久 Profile；候选实测配置使用 `--headless --isolated`。`browser_run_code_unsafe` 等同 RCE；origin 过滤只是便利护栏，不能替代宿主权限边界。
- 研究记录：[官方资料与安装准备](research-2026-12-01.md)
- 规范文章：[Playwright MCP 草稿](../../content/blog/drafts/tools/03-playwright-mcp.md)，仍为 `outline`。

## 下一步门槛

1. 人工批准后，固定版本安装到 npm cache 并验证 MCP 握手、工具清单与本机浏览器启动；不加入项目运行时依赖，不修改用户全局 Codex 配置。
2. 上述启动与权限边界核验完成后，再单独批准在 M1 本地合成 Demo 上运行授权路径。
3. 只使用已批准的 M1 规则、固定 Seed/Fake Clock 与只读 Oracle；未知规则保持范围外。E1/S1 仅作为适用性迁移，不推断 S1 排队语义。
