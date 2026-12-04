# Midscene.js

**状态：已运行 P4 E1 窄范围截图试验和一次 M1-R02 视觉样本；完整工具评估尚未完成。** 实战文章仍为 `draft / unverified`。

- 文章深度：完整篇
- 主案例：M1
- 官方项目：[Midscene.js](https://github.com/web-infra-dev/midscene)
- 实战草稿：[content/blog/drafts/tools/07-midscene.md](../../content/blog/drafts/tools/07-midscene.md)
- English: [README.md](README.md)

## 已核实资料（2026-12-03）

- 官方 Releases 页面标记 `v1.19.0` 为最新版本。本机试验固定使用 `@midscene/web@1.18.3` 与 `@midscene/cli@1.18.3`；没有测试 `v1.19.0`。
- 官方仓库许可证和已安装包元数据均标记 MIT。
- 官方 Playwright + ChatGPT 入门页列出的 Node.js 范围为 `^20.19.0 || ^22.12.0 || >=24.0.0`。本机运行环境为 Node.js `26.13.1`、npm `11.20.0` 和 Playwright Test `1.65.1`。

## 已运行切片

- 在干净临时目录安装固定版 `@midscene/web@1.18.3`、`@playwright/test@1.65.1` 和 `dotenv@18.0.10`，Chromium 安装命令退出码为 0。DOM-only 本地 Playwright smoke 导入 `PlaywrightAiFixture()` 与 Midscene reporter，1 项通过并保存截图。没有调用 AI 方法、登录模型、请求 Provider 或生成 Midscene AI 报告。见[脱敏记录](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-20261204.json)和[截图](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-fixture-smoke-20261204.png)。
- 合成 E1、规则 E1-R01、C20 的 99 元门槛、390×844 视口。最初三次截图断言均返回真；另一次在重新授权后执行的单次复测也通过。
- 修正后的路径排除 DOM，并将当前视口截图发送到配置的 ChatGPT 服务。重新授权前，两次修正路径都返回 HTTP 400。之后通过与 SIWC 凭证过期有关的推断相符，但 Provider 未确认原因。
- 独立 E1 Oracle 核对小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券 `available`、零订单。没有创建真实或沙盒订单。
- 证据与限制见：[P4 评审](../../reports/P4_B_REVIEW.zh-CN.md)、[重新授权后的运行记录](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json)和[实战文章草稿](../../content/blog/drafts/tools/07-midscene.md)。
- 另获批执行一次合成金降银场景的 M1-R02 视觉切片并通过。模型只判断可见的 Silver 等级与 Gold-only 拒绝结果是否清晰；独立 Oracle 确认旧会话请求被拒绝、事件版本 6 的等级为 Silver、历史优惠券仍保留、订单为 0。见[M1 运行记录](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-20261203.json)及[实际模型输入](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-model-input-20261203.jpg)。视觉结果不能证明授权逻辑正确。

## 尚未完成

- **部分运行：** 一次 M1-R02 视觉切片和干净目录 fixture-only smoke。完整 M1 主案例评估、含模型登录/动作/断言的 AI Quick Start、安装/升级/卸载全流程，以及跨案例和跨视口评估仍为 **NOT RUN**。
- 准确率、误报/漏报率、货币成本、遥测和其他进程的网络流量仍未测量或核实。模型输出只是候选证据，不能替代业务 Oracle。
- 本记录没有授权后续模型调用。缺少证据及技术、QA、编辑复核完成前，文章保持 `draft / unverified`。

## 官方资料

- [Releases](https://github.com/web-infra-dev/midscene/releases)
- [许可证](https://github.com/web-infra-dev/midscene/blob/main/LICENSE)
- [Playwright Test + ChatGPT 安装文档](https://www.midscenejs.com/get-started/web-sdk-chatgpt)
