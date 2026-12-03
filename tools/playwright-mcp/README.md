# Playwright MCP

**状态：官方资料、独立 stdio 启动、Apps-disabled catalog 检查、本机 M1-R01–R05 操作与独立 Oracle 核验均已完成。P4 使用 Midscene + Playwright Test 执行了 3 个本地合成 E1 截图断言，模型输出 3/3 为真；SIWC 凭证过期时的两次修正路径复核均返回 HTTP 400。重新授权后再执行一次修正路径，单项视觉断言通过，独立 Oracle 确认 99 元应付、优惠券可用且无订单。授权后通过的结果支持凭证过期是此前 400 原因的判断，但 Provider 未直接确认。所有视觉输出仍只是候选证据。随后完整 `npm test` PASS：typecheck、29 项 unit、36 项 Playwright；基线见 [`p3-baseline-after-p4-20261203.json`](../../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)，视觉记录见 [`p4-e1-visual-20261203.json`](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203.json) 和[重新授权复测](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json)。PR #3 跟进提交 `d9e83be` 的 GitHub Actions `validate` 和 `playwright` 均通过；此前 `validate` 因 Midscene 目录状态不同步而失败，现已修正。R03 边界与文案、favicon 复查已完成；持久 Host、完整 runtime inventory、遥测及其他外发流量仍未验证。P4 使用的是 Midscene SDK 路线，不等同于 Playwright MCP 视觉能力测试。**

- 核查日期：2026-12-01
- 官方发布：`@playwright/mcp@0.0.86`（核查时 GitHub Releases 标为 Latest）；Node.js `>=20`；`Apache-2.0`。
- 实际运行：`npx --yes @playwright/mcp@0.0.86 --browser chromium --headless --isolated`。临时 stdio 验证器完成 `2025-06-18` MCP 握手、`tools/list` 和 `about:blank` 浏览器快照；共返回 25 个工具。证据：[stdio-smoke-20261201.json](../../evidence/tool-runs/playwright-mcp/stdio-smoke-20261201.json)。
- 依赖风险：本机 npm cache 确认 v0.0.86 使用 Playwright 与 `playwright-core@1.66.0-alpha-2026-11-18`。包只进入 npm cache，没有加入项目依赖。
- 当前本机 M1 实测：R01 Silver→Gold（`allowed`）与 R02 Gold→Silver（旧会话 `denied`）各运行一次，页面观察均由独立只读 Oracle GET 核验。R02 证据：[运行 JSON](../../evidence/tool-runs/playwright-mcp/m1-r02-run-20261203.json)、[页面截图](../../evidence/tool-runs/playwright-mcp/m1-r02-20261203.png)。
- 2026-12-03 批量完成 M1-R03/R04/R05 并逐个独立 Oracle 核验：重复 v5 与较旧 v4 均不改等级/版本；Silver→Gold 后 0 个模拟秒显示 Gold 且 Gold-only 授权允许。证据：[批次运行 JSON](../../evidence/tool-runs/playwright-mcp/m1-r03-r05-batch-20261203.json)。R03 文案修正及 +29/+30 秒边界复核见[跟进证据](../../evidence/tool-runs/playwright-mcp/m1-r03-boundary-fix-20261203.json)。
- P4 实际视觉运行后本机执行完整 `npm test`，退出码 `0`：TypeScript typecheck PASS；Node unit 29 passed；Playwright API/UI 共 36 passed、0 failed、0 skipped（E1 9/5、M1 7/5、S1 5/5）。Node `v26.13.1`、npm `11.20.0`、Playwright Test `1.65.1`。汇总与 36 个 Run ID 见[基线证据](../../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)；测试结果清单在本机忽略目录 `test-results/p3-evidence/`。PR #3 跟进提交 `d9e83be` 的 `validate` 与 `playwright` 均通过；P3 评审中的旧 CI 记录仍对应此前提交。
- 评审修复后的两次 P4 复核都返回 HTTP 400、没有视觉判断；每个单次 Run 均因 Midscene 自动重试而实际发出两次请求。第一次错把视口图作为参考图并关闭当前页截图；第二次已用当前视口、禁用 DOM，Midscene 报告确认实际帧已捕获。脱敏离线核对显示运行时 SIWC 凭证已过期；锁定版只对 HTTP 401 `token_expired` 触发刷新。重新授权后同一修正路径的单次复测通过，支持凭证过期是前两次 400 的原因，但 Provider 正文未直接确认。Oracle 均确认 9,900 分应付、优惠券可用、零订单。证据：[第一次失败](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203.json)、[授权前复核](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-20261203.json)、[授权后复测](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json)。
- 本机：Node.js `v26.13.1`、npm `11.20.0`、Codex CLI `0.171.0`；未修改全局 Codex 配置。两次临时 Codex 可见性请求都返回空列表 `[]`，未暴露预期的 `browser_snapshot`，均判为 **FAIL_OBSERVED**；没有调用工具。
- 遥测：**UNVERIFIED**。官方资料不足以证明没有遥测。
- 安全重点：实测工具清单含 `browser_evaluate` 与 `browser_run_code_unsafe`，均未调用。`browser_run_code_unsafe` 等同 RCE；origin 过滤只是便利护栏，不能替代宿主权限边界。Codex 提供工具白名单/黑名单；本机临时检查返回空列表，过滤根因未确认。公开问题报告记录了旧 CLI 版本的白名单问题。
- 隔离问题：命令行 `mcp_servers` 覆盖与现有用户配置合并，其他 MCP Server 项仍在可用范围；名称未写入证据。此次模型请求可能看到其它工具描述，具体暴露集合未确认。
- 后续本机隔离复核：新建临时 `CODEX_HOME` 后，`codex mcp list` 只显示 Playwright；`codex mcp get` 确认白名单精确为 `browser_snapshot`。该临时 home 未登录，也没有 API Key 环境变量；没有复制认证文件，因此未在这个隔离 home 内发起请求。完整结果见 [codex-filter-20261201.json](../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)。
- 第二次模型可见性请求改用 `--ignore-user-config`、禁用插件，并在命令行只声明 Playwright 与 `browser_snapshot` 白名单；返回仍为 `[]`，退出码 `0`，没有工具调用或 Demo 访问。实际 `exec` MCP roster 未直接捕获，根因仍未确认；本次用量为 24,852 输入 token（13,696 cached）、5 输出 token。
- 未实测：持久 Codex Desktop Host、完整 runtime inventory、遥测/其他外发流量。R04 未探测 Gold-only 授权。早期临时 CLI 过滤失败根因仍未确认。
- 研究记录：[官方资料与安装准备](research-2026-12-01.md)
- 规范文章：[Playwright MCP 草稿](../../content/blog/drafts/tools/03-playwright-mcp.md)，已记录 R01–R05 证据，仍为 `draft / unverified`；未经技术、QA、编辑 Review 和人工批准不得升级状态或发布。

## 下一步门槛

1. 早期两次空工具列表的根因仍未确认。本轮 trace 记录了 25 项 catalog 计数，但完整 runtime inventory 及计数相对过滤的位置仍未核实；不要据此宣称所有调用路径都安全。公开问题见 [#47102](https://github.com/openai/codex/issues/47102)。
2. M1-R01–R05 明确规则均已有单次演示证据；R03 文案和 +29/+30 秒边界已复核，R04 未探测的授权状态仍是未观察项，不从现有结果外推。
3. 只使用已批准的 M1 规则、固定 Seed/Fake Clock 与只读 Oracle；未知规则保持范围外。E1/S1 仅作为适用性迁移，不推断 S1 排队语义。
