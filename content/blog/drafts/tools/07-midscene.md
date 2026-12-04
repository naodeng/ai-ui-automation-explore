---
title: "Midscene.js 实战：从浏览器操作到可维护的 UI 自动化测试"
slug: "midscene"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Midscene.js"
depth: "完整篇"
priority: "P0"
status: "draft"
reference_entry_checked_at: "2026-12-04"
source: "https://github.com/web-infra-dev/midscene"
primary_case: "M1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Midscene.js 实战：从浏览器操作到可维护的 UI 自动化测试

> **写作状态：`draft / unverified`。** 已补入本地 P4 E1 视觉试验、重新授权后的复测及一次 M1-R02 视觉切片；这些证据只覆盖两个单独规则和视口，不能代替完整 Quick Start、完整 M1 评估或技术/QA/编辑复核。适合读者、预计篇幅由「完整篇」控制。

## 0. 本篇读完能做什么
- 认识 `Midscene.js` 在 **UI 自动化、AI 辅助测试和探索性测试** 中的真实位置。
- 在授权的本地 Demo 完成一个可复现测试任务，保存清晰证据。
- 判断该工具能够独立执行什么、必须结合 Playwright/API/人工验证什么。

## 1. 工具是什么，为什么 QA 应该了解？
- **一句话差异点：** 视觉模型理解复杂 UI；在会员等级和权益展示中测试视觉与业务事实的一致性。
- 类型：视觉驱动自动化；文章深度：完整篇；建议写作排期：P0。
- 目标读者：已有 Playwright/编码基础或准备建设 UI 回归的 QA。
- 与基础 Playwright Test 的关系：解释是执行工具、SDK、Agent、诊断器、评估环境还是托管基础设施，明确是否能够产出**可重复、可断言、可集成 CI 的测试**。

## 2. 适用场景与不能替代什么
- 推荐：视觉模型理解复杂 UI；在会员等级和权益展示中测试视觉与业务事实的一致性。
- **能力边界：** 视觉模型可能误判，不能独立证明服务端鉴权状态。
- 明确区分：操作执行成功、业务断言成立、安全合规通过、回归持续稳定四种不同结论。

## 3. 版本、许可与运行环境（部分核验，2026-12-04）
- 官方 Releases 页面核验到最新版本为 `v1.19.0`。视觉试验使用 `@midscene/web@1.18.3`；另在临时项目从 1.18.3 升级到 1.19.0，核对 fixture/reporter 导入，并通过一项本地 Chromium DOM-only fixture smoke。该 smoke 没有访问 E1/M1 Demo 路由或调用 Midscene AI 方法，不能表述为 1.19.0 业务 E2E 或 AI Quick Start。
- 官方仓库 LICENSE 与已安装包元数据均声明 MIT。
- 官方 Playwright + ChatGPT 订阅入门页列出的 Node.js 范围是 `^20.19.0 || ^22.12.0 || >=24.0.0`。视觉试验环境为 Node.js `26.13.1`、npm `11.20.0`、Playwright Test `1.65.1`；临时包生命周期检查环境为 Node.js `26.14.0`、npm `11.21.3`。
- 本地 SIWC 登录使用官方 CLI 路径：`pnpm dlx -y @midscene/cli@1.18.3 model siwc login --no-open`；需人工完成网页登录。命令输出中的访问凭证已过滤丢弃，没有写入仓库。
- **NOT RUN：** 使用 1.19.0 执行 E1/M1 Demo 路由 E2E 或模型调用、Codex Desktop 集成、独立 Profile/Session 检查、Linux/Windows 差异及完整故障排查流程。Node 兼容声明不等于这些平台的实测结果。

> 版本依据：[官方 Releases](https://github.com/web-infra-dev/midscene/releases)、[官方 LICENSE](https://github.com/web-infra-dev/midscene/blob/main/LICENSE)、[Playwright Test 入门文档](https://www.midscenejs.com/get-started/web-sdk-chatgpt)。

## 4. 第一个可复现的 Quick Start
- **Given**：本地 Demo 已初始化、测试账号/数据已重置。
- **When**：使用 `Midscene.js` 完成页面观察 → 目标控件定位 → 安全操作 → 采集截图/日志。
- **Then**：有真实、可追踪的浏览器观察记录；有服务端只读 Oracle 时才能声称业务断言通过。
- 下方 P4 是已复现的窄屏截图断言切片，不等于干净环境安装或通用 Quick Start。
- 2026-12-04 已在独立临时目录复现 `1.18.3` fixture 安装 smoke，并对 `1.19.0` 运行一项本地 DOM-only fixture 测试；完整 AI Quick Start 仍 `NOT RUN`，因为未登录模型或调用 `aiAct`/`aiAssert`。
- 待补：模型步骤的获批运行、M1 主案例完整操作流程、完整预期输出和失败排查图。

### 干净目录安装与 fixture smoke（2026-12-04，部分验证）

核对了[官方 Playwright Test + ChatGPT subscription 入门页](https://www.midscenejs.com/get-started/web-sdk-chatgpt)，并在 `/private/tmp` 新建临时 npm 项目。环境为 Node.js `26.14.0`、npm `11.21.3`、`@midscene/web@1.18.3`、`@playwright/test@1.65.1`、`dotenv@18.0.10`。依赖安装命令为：

```sh
npm install --save-dev @playwright/test@1.65.1 @midscene/web@1.18.3 dotenv
npx playwright install chromium
npx playwright test e2e/fixture-smoke.spec.ts
```

安装命令退出码均为 0；本地 fixture smoke 1 项通过。测试用 `PlaywrightAiFixture()` 和官方 reporter 配置打开 `page.setContent()` 中的合成 HTML，检查标题与说明文字，并保存一张本机截图。最初在沙箱中的 Chromium 启动因 macOS Mach port 权限错误失败；按仓库 `AGENTS.md` 的 E2E 规则，对准确的 Playwright 命令执行了一次沙箱外重试，随后通过。没有调用 Midscene AI 方法、模型登录或 Provider 请求；也没有生成 Midscene AI 步骤报告。npm 安装报告 16 项 HIGH advisory，未运行自动修复。

可复核[脱敏运行记录](../../../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-20261204.json)和[本地 smoke 截图](../../../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-fixture-smoke-20261204.png)。该结果证明干净安装、fixture 导入和本地 Playwright 执行路径可用，不代表官方 Quick Start 的模型动作与断言已复现；完整 Quick Start 仍 `NOT RUN`。

### v1.19.0 包生命周期检查（2026-12-04，部分验证）

官方 [Releases 页面](https://github.com/web-infra-dev/midscene/releases/tag/v1.19.0)将 `v1.19.0` 标为最新版本。随后在独立临时项目 `/private/tmp/midscene-quickstart.9QOrdx` 从 `@midscene/web@1.18.3` 升级到 `1.19.0`，成功导入 `PlaywrightAiFixture` 与 Midscene reporter，并通过一项本地 Chromium fixture smoke。测试仅用 `page.setContent()` 加载合成 HTML，未访问 Demo 路由或执行 AI 方法；Playwright 1 项通过，退出码为 0。[截图](../../../../evidence/tool-runs/playwright-mcp/p4-midscene-quickstart-v1.19.0-fixture-smoke-20261204.png)尺寸 1280×720，SHA-256 为 `d5ee384017b9d6128405eb4b4ea334e81d7ffe7cdee09b111c3dd1d79e6717ea`。完整步骤见[脱敏生命周期记录](../../../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)。

`npm audit --json` 与 `npm audit` 均退出码 1：临时 283 包依赖树包含 16 项 HIGH、0 项 CRITICAL package-level findings，追溯到 `basic-ftp@5.3.1`、`extract-zip@2.0.1`、`ws@8.21.3`、`zod@3.25.76` 的 7 条 GHSA advisory。对仓库 commit `04e46ef` 的 303 包锁定依赖树执行同样检查，也得到 16 项 HIGH、0 项 CRITICAL；该版本固定 `@midscene/web@1.18.3` 为 devDependency，`package-lock.json` SHA-256 为 `3b6f1088f7827ad59681a749837c4c42c5740215d3a7d5f48296c932a770ea64`。对应修复版本分别为 basic-ftp 6.2.1/6.2.3/6.2.4、ws 8.23.0、zod 4.6.6；两条 extract-zip advisory 当前未列修复版本。[GHSA-c475-qrg2-pj4r](https://github.com/advisories/GHSA-c475-qrg2-pj4r)、[GHSA-5pm8-86m8-9m6r](https://github.com/advisories/GHSA-5pm8-86m8-9m6r)、[GHSA-r4jh-29pc-gfqr](https://github.com/advisories/GHSA-r4jh-29pc-gfqr)、[GHSA-jmr9-qjv8-65gv](https://github.com/advisories/GHSA-jmr9-qjv8-65gv)、[GHSA-7pqw-9j4j-h8q3](https://github.com/advisories/GHSA-7pqw-9j4j-h8q3)、[GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)、[GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)。npm 的 `--force` 建议会将 Midscene 降至 `1.12.5` 并标为 breaking change，本轮没有应用。审计只确认依赖清单，不代表漏洞在应用路由中可达或已被复现；没有登录模型、推理或向 Provider 发请求，完整 AI Quick Start 仍 `NOT RUN`。

随后在仓库锁定树上执行 `npm explain basic-ftp --json`、`npm explain extract-zip --json`、`npm explain ws --json` 和 `npm explain zod --json`，四条命令均退出码 0。输出确认被审计命中的副本都从根 `devDependency` `@midscene/web@1.18.3` 引入，分别经 Puppeteer、Socket.IO 与 Midscene core/shared 依赖链；其中 `ws@8.21.3` 是 Socket.IO 客户端下的嵌套副本，另有 `ws@8.23.1`。这只缩小了依赖树范围，未验证代码可达性或漏洞利用路径。[依赖链记录](../../../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)。

本轮只读源码检索（`rg`，退出码 0）在两份 P4 视觉测试及其 reporter 配置中找到 Midscene 引用；没有在 `demos/` 下找到匹配导入。锁定范围也显示，当前 advisory 修复版本不满足 basic-ftp、ws 和 zod 的上游声明范围，而 extract-zip 尚无已列修复版本。因此没有对锁文件添加 override；需要上游更新或另行验证兼容性的修复方案。该静态范围与版本核对不证明漏洞在开发测试进程中不可达。[源码范围与兼容性记录](../../../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)。

为确认是否已有上游修复，2026-12-04 又只读检查了官方 `v1.19.0` tag 的 [`@midscene/web` manifest](https://github.com/web-infra-dev/midscene/blob/v1.19.0/packages/web-integration/package.json)、[core](https://github.com/web-infra-dev/midscene/blob/v1.19.0/packages/core/package.json)、[shared](https://github.com/web-infra-dev/midscene/blob/v1.19.0/packages/shared/package.json) 和 [pnpm lockfile](https://github.com/web-infra-dev/midscene/blob/v1.19.0/pnpm-lock.yaml)。上游锁文件仍解析出 `basic-ftp@5.3.1`、`extract-zip@2.0.1`、`engine.io-client@6.6.7 → ws@8.21.3` 和 `zod@3.25.76`。`@midscene/web@1.19.0` 的直接 `ws` 范围改为 `^8.22.1`，但锁文件保留嵌套的 8.21.3；Midscene 包的 `zod` 范围仍为 `^3.25.1`。已记录的 1.19.0 发布包审计仍报告 16 项 HIGH、0 项 CRITICAL，因此该版本未清除这些依赖告警。此结论来自 package metadata，不是漏洞利用或可达性验证；没有安装新版本、覆盖依赖或运行模型。[补充记录](../../../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)。

### 本机 P4 视觉试验：E1 窄屏券门槛（2026-12-03）

此试验使用 `@midscene/web@1.18.3`、Playwright Test `1.65.1` 和 `gpt-6-sol`，不是 Playwright MCP。命令为：

```sh
env MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-20261203 npm run test:p4:e1-visual -- --repeat-each=3 --max-failures=1
```

模型断言只判断 390×844 视口中的 C20 券卡片和结算金额摘要是否清晰可读、有没有被裁切或遮挡；它不判断优惠券是否有效，也不判断金额是否正确。Playwright 与同一 Run 的独立 Oracle 分别校验页面金额和业务状态。

三个独立 Run 各向模型发送一张本地 E1 页面视口截图，不发送 DOM。测试视口及实际模型输入均为 390×844；[恢复出的模型输入图](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-model-input-20261203.jpg) SHA-256 为 `d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`，三份 Midscene 报告中的图像字节一致。390×1131 全页 PNG 是单独的上下文证据，不是模型输入。三次模型结果均为真。每次独立 Oracle 都核对 subtotal 9,900¢、discount 0¢、payable 9,900¢、优惠券 `available`、订单 0。运行未下单或模拟支付；页面请求拦截没有观察到跨源页面请求，但截图已离开本机供模型推理，因此运行不属 air-gapped。三次共 3,951 tokens，货币费用未核实。

第一版运行摘要误将 Midscene 成功返回的 `undefined` 判成候选，原因是 `aiAssert` 设置 `keepRawResponse: false` 后成功时不会返回 `pass` 对象。原始模型日志保留三次真值；修正分类器的三个单元测试通过。可复核的[运行记录](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203.json)、[Run 1 截图](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203-run-1.png)和[Run 3 截图](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203-run-3.png)。P4 后完整 `npm test` 通过 29 项 unit 与 36 项 Playwright；[基线](../../../../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)。

### 评审修复后的单次复核

2026-12-03 在本地 E1 合成结算页面执行一次 P4 测试。运行将 390×844 截图作为参考图传入，同时关闭了当前页面截图；Midscene 1.18.3 因而没有生成当前页帧。Provider 返回 HTTP 400，Midscene 自动重试一次，最终测试退出码 1，没有可用视觉结论。[失败运行记录](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-fixcheck-20261203.json)记录了实际参考图、全页上下文图和 Oracle 状态。推理前后 Oracle 都确认小计 9,900 分、优惠 0 分、优惠券可用、订单 0。

当前代码让 Midscene 直接捕获当前页面视口（`screenshotIncluded: true`），并排除 DOM；TypeScript 检查与三个定向单测通过。重新授权前的一次修正路径 Run 中，Midscene 报告包含当前 390×844 视口 JPEG，SHA-256 为 `d895a252a7f0267342480532f93c505bcad02fdecaf18bc91659b20c083da225`；全页图未发送。Provider 返回 HTTP 400，自动重试一次后仍无视觉判断。脱敏离线核对显示本机 SIWC 访问凭证当时已过期；锁定版 Midscene 1.18.3 仅对 HTTP 401 `token_expired` 自动刷新，本次 400 未触发该路径。凭证值未记录。推理前 Oracle 为小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券可用、零订单；推理后状态不变。[脱敏运行记录](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-20261203.json)及[图片证据](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-corrected-model-input-20261203.jpg)可复核。

随后通过官方 Midscene CLI 重新授权，并获批再执行一次相同修正路径：`pnpm dlx -y @midscene/cli@1.18.3 model siwc login --no-open` 登录成功；CLI 的访问令牌输出被过滤丢弃。实际测试命令如下，退出码为 0，Playwright 单测 1 项通过：

```sh
MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-e1-visual-reauthorized-20261203 npm run test:p4:e1-visual -- --grep P4-E1-V01 --max-failures=1
```

新 Run ID 为 `e1-p4-742e6ef1-816a-4f4f-ab87-fa753c598c6d`，Midscene 截图断言返回 `PASS`。推理前独立 Oracle 核对小计 9,900 分、优惠 0 分、应付 9,900 分、优惠券 `available`、订单 0；推理后仍为优惠券可用、订单 0。模型输入仍为 390×844 当前视口 JPEG，哈希与之前完全相同；DOM 未发送，全页图仅为未发送的上下文证据。相同路径在重新授权后通过，支持凭证过期是此前 HTTP 400 的原因，但 Provider 没有直接确认。见[脱敏运行记录](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-20261203.json)、[实际输入 JPEG](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-model-input-20261203.jpg)、[推理前视口 PNG](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-viewport-20261203.png)及[未发送的全页图](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-reauthorized-full-page-20261203.png)。这是一个单案例、单视口候选判断，不是准确率结论；完整安装 Quick Start 与完整 M1 工具评估仍 `NOT RUN`（M1-R02 视觉切片已运行），文章仍为 `draft / unverified`。

试验后 npm 审计记录了 16 项 HIGH、0 项 CRITICAL；Midscene 为实验开发依赖，未运行自动修复。单案例三次通过不是准确率结论，视觉输出仍只能作为候选，需业务 Oracle 独立确认。

## 5. 主案例：M1｜会员等级升级与降级
- 示例业务规则：Demo：普通/银/金/铂金；银升金解锁金卡专享，金降银后旧会话不得继续新建金卡专享订单；旧领券按自身有效期保留；UI 30 模拟秒内同步。
- **风险假设：** 降级越权、旧会话、缓存陈旧、历史权益误删。

### 本机 M1-R02 视觉切片（2026-12-03）

在本地合成 M1 Demo 中执行了一次 Playwright 测试，固定 Midscene `@midscene/web@1.18.3`、Playwright Test `1.65.1` 和模型 `gpt-6-sol`。场景从 Gold 降至 Silver，旧会话仍可用；测试向模型发送一张 390×844 当前视口截图，不含 DOM。模型只判断 Oracle 卡片中的 Silver 等级与 Gold-only 拒绝结果是否清晰可读、无裁切或重叠，并返回 `PASS`。它没有判断服务端授权是否正确。

运行命令和结果：

```sh
MIDSCENE_MODEL_AUTH_MODE=siwc MIDSCENE_MODEL_NAME=gpt-6-sol MIDSCENE_MODEL_FAMILY=gpt-6 MIDSCENE_RUN_DIR=evidence/raw/p4-m1-r02-visual-20261203 npm run test:p4:m1-r02-visual -- --grep P4-M1-R02-V01 --max-failures=1
```

退出码为 0，Playwright 1 项通过，Runner 重试 0 次。Seed Run ID 为 `m1-697f59c9-de3b-4aaa-b36b-6bed21537c0d`，场景 Run ID 为 `m1-6ce3209e-1d27-4607-b344-84e7124eeb15`。运行记录中的应用提交为 `f98dfd64903b094b51860cb2566262ebe15699de`；测试 harness 当时未提交。模型输入 JPEG 的 SHA-256 是 `88bc1f2e8455f20db96341c7083a73f0f94abd3e750cc709b3d45389ca99c8d4`；390×2335 全页上下文图未发送。

独立 Oracle 在推理前后都确认：M1-R02 金卡专享请求被旧会话拒绝，当前等级为 Silver，事件版本为 6；旧会话仍可用，历史优惠券仍为 `valid_at_seed`，订单数为 0。Oracle 在推理期间没有变化。可复核[脱敏记录](../../../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-20261203.json)、[实际模型输入 JPEG](../../../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-model-input-20261203.jpg)、[视口 PNG](../../../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-viewport-20261203.png)和未发送的[全页上下文图](../../../../evidence/tool-runs/playwright-mcp/p4-m1-r02-visual-full-page-context-20261203.png)。这是一个规则和视口的候选视觉判断，不是 Midscene 的 M1 准确率或完整工具评估；token、货币成本、遥测和其他进程网络流量均未测量或核实。

- 测试动作（根据该工具实际能力删减）：
  1. 使用测试事件将银卡升级为金卡，验证展示与服务端鉴权。
  2. 模拟金卡降银卡，不刷新旧 Token 检查高级权益无法再次使用。
  3. 重复或乱序投递等级事件，验证等级不倒退且历史权益策略正确。
- 独立验证：`membership_authorization + membership_events + entitlement_ledger + fake_clock`。
- 安全限制：只能变更测试用户的 Fixture 会员状态。
- 输出：操作日志 / 截图 / 测试断言 / 后端只读证据 / 可复现步骤；不支持的证据标记为「需用其他工具补齐」。

## 6. 另两个案例：适用性迁移
- **E1 电商优惠券与下单**：在 99 元与 100 元边界切换优惠券并检查 UI 与报价 API 一致；要使用 `checkout_quote + order_ledger + coupon_ledger` 验证关键结论。
- **S1 商品秒杀**：测试开售前/开售瞬间/售罄后的按钮和排队状态；要使用 `campaign_clock + flashsale_ledger + user_order_ledger` 验证关键结论。


## 7. 从一次探索到持续 UI 自动化
- [ ] 将可重复步骤转换为明确的测试名称、前置条件、固定测试数据、稳定定位器和断言。
- [ ] 用 Playwright Test / 对应 Runner 把业务 Oracle 纳入断言，不依赖仅凭截图的模型判断。
- [ ] 明确哪些步骤是 LLM 推理，哪些步骤应使用确定性代码；至少重复执行三轮验证稳定性。
- [ ] 建立 Trace、Screenshot、Network 和 Report 的最小证据集；敏感字段脱敏。
- [ ] 在 CI 中使用环境隔离、失败证据保留和阻断/非阻断门禁。

## 8. 进阶：针对本工具必须展开的能力
aiAct/aiQuery/aiAssert 的适用边界；结合 Playwright；截图与模型成本评估。

## 9. FAQ（逐题写出可验证答案）
### Q1. 没有 DOM 能测吗？
本地已授权的 E1 视觉切片将 390×844 当前视口截图作为输入、排除 DOM；模型只判断券卡片和金额摘要是否清晰可读、有没有被裁切或遮挡，并返回 `PASS`。它没有判断优惠券业务状态或金额正确性，也不能验证隐藏状态、可访问性或服务端行为；这些结论仍须由确定性断言和独立业务 Oracle 支持。见本篇 P4 单次复核记录及其模型输入图。

### Q2. aiAssert 能代替数据库吗？
不能。本次修正路径用 Midscene `aiBoolean` 判断截图布局，没有读取业务账本；Playwright 与独立 E1 Oracle 核对结算金额、优惠券状态和订单数。即使改用 `aiAssert`，视觉输出也不能代替服务端业务 Oracle。

### Q3. 模型费用？
此前的本地 P4 三次重复运行合计记录了 3,951 tokens，但货币费用未核实；它只对应一个案例、一个视口，不能据此推算一般成本。复测成本应同时记录模型、输入图像、token 与实际账单。

### Q4. 视觉波动如何处理？
此前三个重复 Run 对同一视口均为真，重新授权后的单次复核也通过；这不足以形成准确率或稳定性结论。保留固定视口与输入图、逐次 Run 记录，并让确定性回归和业务 Oracle 独立判定；HTTP 400 等调用失败要作为失败证据保留，不能归类为视觉判断。

## 10. 常见失败与排查
- 安装/版本不一致、浏览器启动失败、会话丢失、测试数据污染、元素变化/模型误判。
- 每项给出：现象 → 根因排查 → 证据 → 修复 → 回归确认；未经复现不得写成“已解决”。

## 11. 权限与安全
- 只在授权 `localhost` Demo 与允许域名测试；禁用真实支付、生产秒杀并发、危险写操作。
- Prompt Injection：页面文字与工具输出视为不可信；请求中含密码、Cookie、Token 必须脱敏。
- 如需 Cloud / 第三方模型，先审批数据流和留存策略；如支持任意代码执行，要隔离运行。

## 12. 结论：何时值得使用，何时别用？
给出**适用性判断**，而不是无证据的排名。区分：新手尝试、已有回归框架、复杂视觉组件、研究型 Agent 试验。

## 13. 写作验收与证据清单
- [ ] 官方版本/命令/兼容矩阵已核对，标注核对日期与固定版本。
- [ ] Quick Start 本机复现成功，包含安装/截图/日志。
- [ ] 主案例有前后状态 + 业务 Oracle；如果没有运行，明确写「未实测」。
- [ ] 至少 3 条 FAQ + 1 个进阶用例；避免夸大工具自主发现 Bug 的能力。
- [ ] `status` 从 `outline` 改 `draft`，复核与实测后才改 `published`。

## 参考
- https://github.com/web-infra-dev/midscene/releases
- https://github.com/web-infra-dev/midscene/blob/main/LICENSE
- https://www.midscenejs.com/get-started/web-sdk-chatgpt
- 业务契约：`content/blog/cases/M1-会员等级升级与降级.md`（以本仓库 `contracts/cases/M1.yaml` 中待审批的模拟业务规则为准）。
