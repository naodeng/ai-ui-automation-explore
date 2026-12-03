# Midscene.js

**状态：已运行 P4 E1 窄范围截图试验；完整工具评估尚未完成。** 实战文章仍为 `draft / unverified`。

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

- 合成 E1、规则 E1-R01、C20 的 99 元门槛、390×844 视口。最初三次截图断言均返回真；另一次在重新授权后执行的单次复测也通过。
- 修正后的路径排除 DOM，并将当前视口截图发送到配置的 ChatGPT 服务。重新授权前，两次修正路径都返回 HTTP 400。之后通过与 SIWC 凭证过期有关的推断相符，但 Provider 未确认原因。
- 独立 E1 Oracle 核对小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券 `available`、零订单。没有创建真实或沙盒订单。
- 证据与限制见：[P4 评审](../../reports/P4_B_REVIEW.zh-CN.md)、[重新授权后的运行记录](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json)和[实战文章草稿](../../content/blog/drafts/tools/07-midscene.md)。

## 尚未完成

- **NOT RUN：** 用 Midscene 执行 M1 主案例、干净环境 Quick Start、完整安装/升级/卸载流程，以及跨案例和跨视口评估。
- 准确率、误报/漏报率、货币成本、遥测和其他进程的网络流量仍未测量或核实。模型输出只是候选证据，不能替代业务 Oracle。
- 本记录没有授权后续模型调用。缺少证据及技术、QA、编辑复核完成前，文章保持 `draft / unverified`。

## 官方资料

- [Releases](https://github.com/web-infra-dev/midscene/releases)
- [许可证](https://github.com/web-infra-dev/midscene/blob/main/LICENSE)
- [Playwright Test + ChatGPT 安装文档](https://www.midscenejs.com/get-started/web-sdk-chatgpt)
