# Midscene.js

**状态：已运行 P4 E1 窄范围截图试验和一次通过的 M1-R02 视觉样本；12 月 4 日追加的 M1 运行在推理阶段遭遇两次 HTTP 400。完整工具评估尚未完成。** 实战文章仍为 `draft / unverified`。

- 文章深度：完整篇
- 主案例：M1
- 官方项目：[Midscene.js](https://github.com/web-infra-dev/midscene)
- 实战草稿：[content/blog/drafts/tools/07-midscene.md](../../content/blog/drafts/tools/07-midscene.md)
- English: [README.md](README.md)

## 已核实资料（2026-12-04）

- 官方 Releases 页面将 [`v1.19.0`](https://github.com/web-infra-dev/midscene/releases/tag/v1.19.0) 标记为最新版本。视觉试验使用 `@midscene/web@1.18.3`；另在独立临时项目从 1.18.3 升级至 1.19.0，成功解析 fixture 和 reporter 导入，并通过一项基于合成 `page.setContent()` HTML 的本地 Chromium smoke。没有访问 E1/M1 Demo 路由或执行 Midscene AI 方法。
- 官方仓库许可证和已安装包元数据均标记 MIT。
- 官方 Playwright + ChatGPT 入门页列出的 Node.js 范围为 `^20.19.0 || ^22.12.0 || >=24.0.0`。视觉试验使用 Node.js `26.13.1`、npm `11.20.0`；包生命周期检查使用 Node.js `26.14.0`、npm `11.21.3`。
- 官方[数据隐私页](https://www.midscenejs.com/zh/data-privacy)称页面数据（包括截图）会直接发送到用户选择的模型提供方；[FAQ](https://www.midscenejs.com/faq)说明 `aiAsk` / `aiQuery` 开启 `domIncluded` 时也可能发送 DOM。这些是官方说明，不是独立的网络审计。
- 当前官方 [Agent API Reference](https://www.midscenejs.com/reference/) 说明 `aiAct`、`aiQuery`、`aiAssert`；本仓库 P4 模型运行实际调用的是截图 `aiBoolean`，没有在这些运行中调用前三个 API。

## 已运行切片

- 在干净临时目录安装固定版 `@midscene/web@1.18.3`、`@playwright/test@1.65.1` 和 `dotenv@18.0.10`，Chromium 安装命令退出码为 0。DOM-only 本地 Playwright smoke 导入 `PlaywrightAiFixture()` 与 Midscene reporter，1 项通过并保存截图。没有调用 AI 方法、登录模型、请求 Provider 或生成 Midscene AI 报告。见[脱敏记录](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-20261204.json)和[截图](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-fixture-smoke-20261204.png)。
- 另执行一次不调用模型的包生命周期检查：`@midscene/web` 从 1.18.3 升级到 1.19.0，`PlaywrightAiFixture` 与 reporter 导入解析成功，本地 Chromium fixture smoke 1 项通过；随后卸载后仅保留 Playwright Test 和 dotenv。`npm audit` 退出码为 1：临时 283 个包的依赖树有 16 项 HIGH、0 项 CRITICAL package-level findings，涉及 7 条 advisory，根因依赖为 `basic-ftp@5.3.1`、`extract-zip@2.0.1`、`ws@8.21.3`、`zod@3.25.76`。仓库 commit `04e46ef` 的 303 包锁定依赖树也报告相同 16 项 HIGH；该版将 `@midscene/web@1.18.3` 固定为 devDependency。basic-ftp、ws、zod 有已列出的修复版本；两条 extract-zip advisory 暂无修复版本。npm 的 `--force` 建议会把 Midscene 降到 `1.12.5` 并标记为 breaking change，因此没有应用。后续分别执行 `npm explain basic-ftp --json`、`npm explain extract-zip --json`、`npm explain ws --json` 和 `npm explain zod --json`，四条命令均退出 0，确认所有被审计标记的包都由仓库 devDependency `@midscene/web@1.18.3` 引入。`ws` 告警对应 `socket.io-client` 下嵌套的 `8.21.3`；`npm explain` 还列出另一份 `8.23.1`。这缩小了依赖范围，但不证明漏洞能否通过应用路由触发或是否可利用。见[生命周期与仓库审计记录](../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)和[smoke 截图](../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-v1.19.0-fixture-smoke-20261204.png)。没有在 1.19.0 上运行模型操作。
- 只读源码检索只在两份 P4 视觉测试和对应的 Playwright reporter 配置中找到 Midscene 引用；`package.json` 将它列为 devDependency，检索未在 `demos/` 下找到匹配导入。仓库锁定版本约束为 `get-uri` → `basic-ftp@^5.0.2`、`@puppeteer/browsers` → `extract-zip@^2.0.1`、`engine.io-client` → `ws@~8.21.0`、Midscene/Chromium 组件 → `zod@^3.25.x`。之后只读核对官方 `v1.19.0` manifests 和 workspace lock，仍解析到 `basic-ftp@5.3.1`、`extract-zip@2.0.1`、嵌套 `engine.io-client → ws@8.21.3` 和 `zod@3.25.76`。`@midscene/web@1.19.0` 的直接 `ws` 范围已为 `^8.22.1`（上游锁文件解析为 8.22.1），但单独的嵌套 8.21.3 仍存在；Midscene 包的 `zod` 范围仍是 `^3.25.1`。已记录的 1.19.0 发布包审计仍为 16 项 HIGH、0 项 CRITICAL。该核对缩小了依赖范围，但不能证明漏洞不可利用或运行时代码不可达。因此没有添加 override。见[源码范围与版本约束记录](../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)。
- 合成 E1、规则 E1-R01、C20 的 99 元门槛、390×844 视口。最初三次截图断言均返回真；另一次在重新授权后执行的单次复测也通过。
- 修正后的路径排除 DOM，并将当前视口截图发送到配置的 ChatGPT 服务。重新授权前，两次修正路径都返回 HTTP 400。之后通过与 SIWC 凭证过期有关的推断相符，但 Provider 未确认原因。
- 独立 E1 Oracle 核对小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券 `available`、零订单。没有创建真实或沙盒订单。
- 证据与限制见：[P4 评审](../../reports/P4_B_REVIEW.zh-CN.md)、[重新授权后的运行记录](../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json)和[实战文章草稿](../../content/blog/drafts/tools/07-midscene.md)。
- 另获批执行一次合成金降银场景的 M1-R02 视觉切片并通过。模型只判断可见的 Silver 等级与 Gold-only 拒绝结果是否清晰；独立 Oracle 确认旧会话请求被拒绝、事件版本 6 的等级为 Silver、历史优惠券仍保留、订单为 0。见[M1 运行记录](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-20261203.json)及[实际模型输入](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-model-input-20261203.jpg)。视觉结果不能证明授权逻辑正确。
- 12 月 4 日按同一合成状态追加一次 M1-R02 复测。Midscene 自动重试一次，共发送两次 Provider 请求，均返回 HTTP 400 和 `x-openai-authorization-error: 400`，没有视觉判断；Provider 未确认具体原因。独立 Oracle 前后保持不变：旧会话 Gold-only 授权被拒绝、有效等级 Silver、事件版本 6、历史优惠券仍为 `valid_at_seed`。见[脱敏失败记录](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-midscene-followup-20261204.json)和[390×844 合成页面截图](../../evidence/tool-runs/playwright-mcp/p4-m1-r02-midscene-followup-20261204.png)。此次之后没有继续重试模型。

## 尚未完成

- **部分运行：** 一次 M1-R02 视觉切片、干净目录 fixture-only smoke，以及仅涉及 npm 和合成 DOM 页面的一次 1.19.0 升级/导入/fixture-smoke/卸载检查。完整 M1 主案例评估、含模型登录/动作/断言的 AI Quick Start、1.19.0 E1/M1 Demo 路由 E2E，以及跨案例和跨视口评估仍为 **NOT RUN**。
- 准确率、误报/漏报率、货币成本、遥测和其他进程的网络流量仍未测量或核实。模型输出只是候选证据，不能替代业务 Oracle。
- 失败复测之后没有授权更多模型调用；重试需重新取得 Provider 授权。缺少证据及技术、QA、编辑复核完成前，文章保持 `draft / unverified`。

## 官方资料

- [Releases](https://github.com/web-infra-dev/midscene/releases)
- [许可证](https://github.com/web-infra-dev/midscene/blob/main/LICENSE)
- [Playwright Test + ChatGPT 安装文档](https://www.midscenejs.com/get-started/web-sdk-chatgpt)
- [数据隐私](https://www.midscenejs.com/zh/data-privacy)
- [Shared Agent APIs](https://www.midscenejs.com/reference/)
