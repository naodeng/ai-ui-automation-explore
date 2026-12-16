---
title: "Codex Browser Use 与 Computer Use：M1 会员场景的宿主能力边界"
slug: "codex-computer-use"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Codex Browser Use / Computer Use"
depth: "专题篇"
priority: "P0"
status: "outline"
reference_entry_checked_at: "2026-12-04"
source: "https://learn.chatgpt.com/docs/computer-use"
primary_case: "M1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Codex Browser Use 与 Computer Use：M1 会员场景的宿主能力边界

> **阶段：Research + Installation Verification 已完成，精确大纲已形成。** Codex 桌面产品的本机权限/入口未核实；本地 M1 Quick Start 和截图验证 `NOT RUN`。本文目前是 `outline`，等待原生 `@Browser` 能力与一次 M1-R02 运行批准后再写实测正文。

## 文章目标

- 解释 Codex 桌面应用中的 Browser Use、Computer Use 和内置 Browser 各自做什么。
- 用 M1 的 Silver→Gold / Gold→Silver 场景讲清楚截图观察、界面权限与独立 Oracle 的关系。
- 说明它是宿主绑定的交互能力，不能因为 GUI 可操作就当成可移植测试 Runner 或业务断言。
- 将 Codex 桌面能力和 OpenAI API Computer Use 严格区分。

## 1. 名称和能力边界

### 1.1 Codex Browser Use

- 通过桌面应用内置 Browser 或 ChatGPT Browser Extension 控制网页。
- `@Browser` 用于在当前 Codex 对话选择内置浏览器；扩展可提供已登录 Chrome/Edge/Brave/Opera/Vivaldi 的浏览器上下文。
- 浏览器内动作受站点访问、下载/上传、浏览历史及可选 CDP 设置影响。

### 1.2 Codex Computer Use

- 在受支持的 macOS/Windows 桌面应用中，通过可视界面操作获准的应用。
- 由 Settings → Computer Use 和操作系统权限控制；macOS 需要 Screen Recording 与 Accessibility 权限。
- 能在 GUI 层看见状态、点击和输入；不代表后台账本正确。

### 1.3 与 OpenAI API Computer Use 区分

- Codex 桌面能力由产品宿主管理会话和权限。
- API Computer Use 是开发者用 Responses API、`ComputerToolset` / computer tool 和自有驱动实现的动作循环；驱动、数据流、审批和清理由集成应用负责。
- 本文不把 API 示例代码、CLI、MCP 或独立 CUA 插件称为 Codex Browser Use 实测。

## 2. 官方资料与安装核验

- 官方文档核验日期：2026-12-04；Codex Desktop changelog 在当日可见的应用发布条目为 26.1117，但**本机安装版本未检查**。
- 内置 Browser 随桌面应用提供并自动安装；没有独立 npm 版本或 `agent-browser install` 一类安装命令。
- 原生 Computer Use 的官方设置流程：进入 Settings → Computer Use；如 `Any App` 显示 Install，按界面完成安装，再启用并批准目标 App。macOS 系统权限须另行授予。
- Enterprise 管理策略可关闭或限制功能；用户本地批准不能绕过管理员限制。
- 当前任务可调用工具列表没有 Codex 原生 `@Browser` / `@Computer` 操作接口，只有单独的 `mcp__cua_repl`。该插件不属于本篇目标工具，不能替代目标实测。
- 当前本机 Settings、插件、地区支持和系统权限：`NOT VERIFIED`。产品条款、截图留存与遥测：`UNVERIFIED`。

来源：[Computer Use 官方指南](https://learn.chatgpt.com/docs/computer-use)、[Browser 官方指南](https://learn.chatgpt.com/docs/browser)、[Browser Extension 指南](https://learn.chatgpt.com/docs/chrome-extension)、[Enterprise 管理策略](https://help.openai.com/en/articles/20001510-manage-browser-and-computer-use-in-your-enterprise-workspace)、[Codex Changelog](https://learn.chatgpt.com/docs/changelog)、[API Computer Use 文档](https://developers.openai.com/api/docs/guides/tools-computer-use)。研究记录见[Research + Installation Verification](../../../../evidence/tool-runs/codex-computer-use/research-20261204.md)。

## 3. 本机 M1 实测计划（待批准）

**只计划一次 M1-R02：** 在 M1 合成 Demo 执行 Gold→Silver 降级，再检查旧会话是否仍能发起 Gold-only 购买。只写测试夹具，不接触真实会员、权益、订单或支付。

1. 启动 `npm run dev:m1`，在 Codex 原生 `@Browser` 中打开 `http://127.0.0.1:4180/`；不导入个人 Profile、不登录、不启用 full CDP。
2. 记录页面初始 Run ID、Seed、Fake Clock；应用 Gold→Silver 场景，并保存显示 Silver 等级徽章和旧会话拒绝结果的截图/页面观察。
3. 通过独立只读 GET `/api/oracle?run_id=...` 与 `/api/authorization?run_id=...&session_kind=old` 核对等级 Silver、事件 v6、decision `denied`。
4. 关闭浏览器会话，停止 Demo；保留脱敏证据和准确退出码。

**成功条件：** UI 显示降级与拒绝，独立 Oracle 同时确认 effective tier `silver`、事件版本 6 和旧会话 `denied`。只有满足 Oracle 的部分标记 `CONFIRMED_BY_ORACLE`；截图模型判断单独只算 `OBSERVED`。

**本机步骤目前未获本轮授权，故未执行。** 如果 `@Browser` 原生入口不可用、出现登录/外站跳转、策略阻止或需要 CDP/个人数据，停止并记录 `BLOCKED`；不使用通用 CUA、agent-browser 或 Playwright 替代目标产品。

## 4. 适用性迁移的大纲

- **E1：** 理论上可观察 99/100 元门槛和结算状态；UI 不能替代 `checkout_quote + order_ledger + coupon_ledger`。本篇不计划执行 E1。
- **S1：** 视觉观察不能证明库存守恒、幂等或并发；须查 `FlashSaleOracle`。秒杀负载不属于本篇，也不计划执行。
- 不从其他工具的 E1/S1 实测迁移出 Codex 结果。

## 5. 专题正文结构

1. 目标读者与工具定位：宿主的 Browser/Computer Use，而非 Runner、MCP Server 或 API SDK。
2. 官方安装与访问流程：内置 Browser、Chrome 扩展、Any App、macOS 权限与 Enterprise 策略。
3. Quick Start：只展示获批后的 M1-R02 提示词和观测步骤；执行前内容标为计划，不称为实测代码。
4. M1 主案例：银/金徽章、降级和旧会话拒绝；截图观察与服务端 Oracle 分栏报告。
5. 视觉与确定性断言如何组合：宿主操作用于观察，Playwright Test/API Oracle 负责可重放断言。
6. 权限/风险：站点与应用批准、截图输入、浏览器登录态、CDP、页面不可信指令。
7. 实测边界、失败分流、FAQ 与工具结论。

## 6. FAQ 拟答

### Q1. Browser Use 和 Computer Use 有什么不同？

Browser Use 聚焦网站和浏览器上下文；Computer Use 面向获准的桌面应用 GUI。两者有各自的设置、权限和策略。精确能力以当期官方 Browser / Computer Use 文档为准。

### Q2. 它会截图吗？截图会去哪里？

官方资料确认可见 GUI 的 Computer Use 能观察界面；本轮没有调用功能，也未核实数据留存/遥测。实际运行前需在当前任务中单独批准本地 Demo 画面由 ChatGPT 模型处理。

### Q3. 能否直接放进 CI？

本机 Browser/Computer Use 绑定桌面宿主，当前没有 CI 或重复稳定性证据；不能宣称可移植或 CI 适用。确定性 UI 回归应使用仓库 Playwright Test。

### Q4. 怎样避免真实操作？

只对 `127.0.0.1` 合成 Demo 操作；批准范围限制为 M1-R02 夹具降级；不导入个人 Profile、不登录、不点击真实购买；用独立 Oracle 核对结果。

## 7. 结论和发布门禁

给出基于实测的宿主交互适用性结论，不作工具排名。文章保持 `outline`，待安装/设置检查、获批 M1-R02 运行、证据核对和文章写作后最多推进到 `draft`；Technical、QA、Editorial Review 与人工定稿仍是后续门禁。

## 参考

- [Codex / ChatGPT Computer Use](https://learn.chatgpt.com/docs/computer-use)
- [Codex Browser](https://learn.chatgpt.com/docs/browser) 与 [Browser Extension](https://learn.chatgpt.com/docs/chrome-extension)
- [Enterprise Browser / Computer Use Policies](https://help.openai.com/en/articles/20001510-manage-browser-and-computer-use-in-your-enterprise-workspace)
- [OpenAI API Computer Use（单独产品路径）](https://developers.openai.com/api/docs/guides/tools-computer-use)
- 合同：[`contracts/cases/M1.yaml`](../../../../contracts/cases/M1.yaml)；遵循已批准的合成规则，不扩展 `unknowns_to_approve`。
