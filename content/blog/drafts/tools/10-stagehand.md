---
title: "Stagehand 4 实战：确定性页面操作与 AI 浏览器能力的分层"
slug: "stagehand"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Stagehand"
depth: "完整篇"
priority: "P1"
status: "draft"
reference_entry_checked_at: "2026-12-07"
source: "https://github.com/browserbase/stagehand"
primary_case: "M1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Stagehand 4 实战：确定性页面操作与 AI 浏览器能力的分层

> **草稿状态：** 官方资料核对完成；Stagehand 4.5.0 在本机合成 M1 Demo 完成一次确定性 SDK 运行。没有调用模型，`observe`、AI `act`、`extract` 与 Agent 编排未实测。文章尚未经过技术、QA、编辑评审，也未获准发布。

## 1. Stagehand 是什么？

Stagehand 是面向浏览器自动化和 Agent 开发的 SDK。它把两种能力放在同一个浏览器上下文中：

- 确定性页面 API：快照、定位器、点击、等待等。步骤稳定时，直接使用这些接口。
- 模型辅助原语：`observe` 根据页面给出可执行动作建议；`act` 根据自然语言执行浏览器动作；`extract` 按指定结构提取页面信息。

这种组合适合把模型用在难以维护的页面定位或信息提取步骤，再把已知前置条件、关键状态变化和业务断言交给确定性代码。Stagehand 通过 CDP 驱动 Chromium，不是跨浏览器 Test Runner；它也不自动替团队定义测试目的、断言和业务 Oracle。[官方介绍](https://docs.stagehand.dev/v4/first-steps/introduction) [API Quickstart](https://docs.stagehand.dev/v4/first-steps/quickstart)

## 2. 先锁定大版本：本篇基于 v4.5.0

截至 2026-12-07，npm `latest` 标签指向 `@browserbasehq/stagehand@4.5.0`，`v3-latest` 仍指向 `3.7.4`；GitHub Releases 页面当前仍把 `3.7.4` 标作 Latest。本文的 npm TypeScript 实测固定在 v4.5.0，不从 v3 示例推导 v4 API。[npm 版本标签](https://www.npmjs.com/package/%40browserbasehq/stagehand?activeTab=versions) [GitHub Releases](https://github.com/browserbase/stagehand/releases)

v4 TypeScript 包使用 MIT License，要求 Node.js `>=22.18.0`，本地运行还需要本机 Chrome。核查和实跑环境为 Node `v26.14.0`、npm `11.21.3`、Google Chrome `158.0.8127.108`。[包清单](https://github.com/browserbase/stagehand/blob/main/packages/sdk-ts/package.json) [安装指南](https://docs.stagehand.dev/v4/first-steps/installation) [许可证](https://github.com/browserbase/stagehand/blob/main/LICENSE)

本轮把包安装到临时目录，命令退出码为 `0`，没有修改仓库依赖或锁文件：

```sh
NPM_CONFIG_CACHE=/private/tmp/stagehand-m1-20261207/npm-cache \
NPM_CONFIG_AUDIT=false NPM_CONFIG_FUND=false CI=true \
npm install --prefix /private/tmp/stagehand-m1-20261207 \
  --no-save --package-lock=false --ignore-scripts \
  @browserbasehq/stagehand@4.5.0
```

这是隔离验证用命令，其中 `--ignore-scripts` 是本次临时安装的限制参数，不是对所有项目的通用推荐。确切命令、Node/Chrome 版本和退出码见[运行记录](../../../../evidence/tool-runs/stagehand/m1-r02-20261207/run-record.md)。

## 3. v4 的 API 边界：不是 v3 Agent 的原样升级

v4 的 TypeScript 入口采用 `localBrowser.launch()` 或 `browserbase.launch()` 创建浏览器，再通过 `Stagehand.create({ browser, model })` 创建 SDK 实例。`observe`、`act` 和 `extract` 是 Stagehand 的模型辅助原语；`Page` 同时提供确定性页面 API。

要特别注意：v4 移除了 `agent()`，没有一对一替代 API。需要循环规划、步骤编排、重试策略或工具选择的 Agent 时，由调用方提供 LangChain、Mastra 或自有编排循环；不要把旧 v3 的 `stagehand.agent()` 代码直接贴进 v4 教程。[v3 → v4 迁移指南](https://docs.stagehand.dev/v4/migrations/v3)

在本地浏览器上，`Stagehand.create({ browser })` 可供确定性页面 API 使用；调用 `observe`、`act` 或 `extract` 时则必须配置一个可用的模型 Provider 或调用方提供的 LLM 回调。仅省略模型配置不会让本地浏览器自动获得模型。本轮没有模型凭据，因此只验证确定性 SDK 路径。[模型配置与故障排查](https://docs.stagehand.dev/v4/configuration/models)

## 4. 本地 Quick Start：用 SDK 执行 M1-R02

M1 Demo 是本机合成会员场景。获批规则 M1-R02 要求：Gold 降级到 Silver 后，仍可用的旧会话不得发起新的 Gold-only 购买。规则只操作本地夹具，不涉及真实会员、订单、权益系统或付款。[M1 契约](../../../../contracts/cases/M1.yaml) [Demo 说明](../../../../demos/membership-lifecycle/README.zh-CN.md)

本轮以 Stagehand `Page` API 打开页面、读快照并点击本地夹具按钮；完整的实际运行脚本在[证据目录](../../../../evidence/tool-runs/stagehand/m1-r02-20261207/m1-r02.mjs)。核心步骤如下：

```ts
import { localBrowser, Stagehand } from "@browserbasehq/stagehand";

const browser = await localBrowser.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  userDataDir: "/private/tmp/stagehand-m1-20261207/chrome-profile",
  preserveUserDataDir: false,
});
const stagehand = await Stagehand.create({ browser, cache: false });

try {
  await browser.context.setDomainPolicy({ allowedDomains: ["127.0.0.1"] });
  const page = (await browser.context.pages())[0];
  await page.goto("http://127.0.0.1:4180/");
  const before = await page.snapshot();
  await page.locator('[data-scenario="gold_to_silver"]').click();
  const after = await page.snapshot();
  // 再通过本地只读 /api/oracle 和 /api/authorization 核对业务状态。
} finally {
  await stagehand.close();
  await browser.close();
}
```

这段是**实际运行代码摘录**，但只展示了 Stagehand 的确定性页面路径，没有调用模型。浏览器域名策略只允许 `127.0.0.1`。本地 server 沙箱内启动因 loopback `EPERM` 失败一次；按项目规则改用一次性本机权限启动同一 Demo，运行结束后已停止。

### M1-R02 的观察和独立核验

- **OBSERVED — 页面：** 新 Run 开始于 Gold / event v5，旧会话可用。点击 `gold_to_silver` 夹具场景后，UI 显示 Silver / event v6、旧会话仍可用、Gold-only 授权拒绝。
- **CONFIRMED_BY_ORACLE — 业务状态：** 独立 `/api/oracle` 确认 effective tier `silver`、event version `6`、旧会话 `session_m1_old` 对 Gold-only 资源的 decision 为 `denied`。单独的只读 `/api/authorization?...session_kind=old` 返回相同结论。
- **OBSERVED — 历史权益：** Seed 时点已领取的合成优惠券仍为 `valid_at_seed`，策略是 `retain_until_expiry`。本轮没有推进时钟，所以这不是 M1-R03 到期边界测试。

Run ID 为 `m1-b2b1ace5-2cc4-4998-b103-bf06ce822b68`，Seed Run 为 `m1-1b93b8bc-8a24-4b17-bea0-422e769d0779`。页面截图和前后快照可在[运行 JSON](../../../../evidence/tool-runs/stagehand/m1-r02-20261207/m1-r02-stagehand.json)与[全页截图](../../../../evidence/tool-runs/stagehand/m1-r02-20261207/m1-r02-stagehand.png)中复查。

这次结果证明的是一条本机夹具路径和对应 Oracle 一致，不代表 M1 全部规则通过。`observe`、AI `act`、`extract`、Agent 循环或模型判断均未运行。

## 5. 把模型步骤和固定步骤分开

可以按下面的顺序组织可维护流程：

1. **固定前置条件。** 用固定 Seed、独立 Run、域名限制和确定性定位器打开 Demo。已知 URL 和稳定按钮不必交给模型猜测。
2. **需要时调用 Observe。** 用自然语言描述页面目标，让 Stagehand 返回页面上可执行的动作建议。建议结果用于定位，不能证明业务条件成立。
3. **选择 Act 或确定性 API。** 对结构变化大、文字不稳定的页面可以试用模型辅助 `act`；稳定控件继续用 `Page.locator()` 或可访问角色定位，并保留可审计步骤。
4. **Extract 只提取展示数据。** 给 `extract` 一个 Zod Schema 可约束返回结构；Schema 校验只能证明结构符合约束，不能证明页面内容真实或后台状态正确。
5. **用独立 Oracle 断言。** M1 的等级、事件版本、旧会话授权和历史权益必须由服务端 Oracle 核对。不要让页面文本或模型推理代替服务端事实。
6. **把稳定流程交给 Runner。** 将探索中确认的路径写成 Playwright Test 或项目的确定性回归用例，再检查 Trace、失败证据和 CI 行为。

v4 文档支持确定性页面 API 与 AI 原语混合使用，并提供按 Schema 提取结构化数据的接口；本轮未运行上述 AI 步骤。用于说明模型配置的代码形状如下，**仅为文档示例，未实测，也未调用 Provider**：

```ts
import { z } from "zod/v4";

const stagehand = await Stagehand.create({
  browser,
  model: {
    modelName: "openai/gpt-5.6-sol",
    apiKey: process.env.OPENAI_API_KEY,
  },
});

const suggestions = await stagehand.observe("找到会员等级状态区域");
const action = await stagehand.act("打开本地合成会员的降级场景");
const data = await stagehand.extract("读取当前展示的会员等级", z.object({ tier: z.string() }));
```

Stagehand 的成功调用仍需独立判定：操作成功、业务规则成立、访问授权正确、回归可重复是不同结论。

## 6. Local、Cloud、缓存与成本

| 路径 | 浏览器 / 模型去向 | 适用点与限制 |
|---|---|---|
| 本地浏览器 + Provider key | 页面由本机 Chrome 打开；模型请求直达所配置的 Provider | 适合本机调试；页面上下文可能被发送给模型 Provider。本轮没有配置或发送模型请求 |
| 本地浏览器 + 自定义 LLM 回调 | 页面留在本机；推理由调用方的回调处理 | 可接自有或本地模型，但调用方负责身份、网络、日志和失败控制；本轮未配置 |
| Browserbase 浏览器 + Model Gateway | 浏览器运行在 Browserbase；模型请求经 Browserbase Gateway | 由 Cloud 提供托管浏览器和模型路由；需要 Browserbase 凭据与对应服务配置，本轮未使用 |

v4 的 Browserbase Model Gateway 和托管服务器端缓存要求 Browserbase 浏览器。Stagehand v4 的请求缓存可重用符合条件的 `act`、`observe`、`extract` 结果，避免重复推理；本地浏览器没有这项服务器端缓存能力。不要把本地 `cache` 设置当成已经验证的持久缓存。对个性化或敏感页面应谨慎启用缓存。[浏览器配置](https://docs.stagehand.dev/v4/configuration/browser) [模型路由](https://docs.stagehand.dev/v4/configuration/models) [缓存指南](https://docs.stagehand.dev/v4/best-practices/caching)

Stagehand 可通过 `metrics()` 提供按方法统计的 Token 使用和推理耗时；本轮没有模型调用，因此没有成本或准确率数据。v4.5.0 的 OpenTelemetry 导出默认关闭，只有显式配置 OTLP endpoint 才导出这些 traces；这不等于证明所有 SDK、浏览器和 Provider 流量都不会出网。[指标说明](https://docs.stagehand.dev/v4/first-steps/introduction) [Observability](https://docs.stagehand.dev/v4/configuration/observability)

## 7. 测试与案例迁移

- **M1：** Stagehand 可执行 UI 路径，会员授权仍由 `membership_authorization` Oracle 核对。后续可分别验证 M1-R01、M1-R03、M1-R04 和时钟路径，但每条都需要独立 Run 和对应账本断言。
- **E1：** 可用确定性步骤固定购物车和测试数据，再观察或提取报价摘要；折扣、应付金额、优惠券生命周期和订单仍应从 `checkout_quote`、`coupon_ledger` 与 `order_ledger` 核验。本轮 **NOT RUN**。
- **S1：** 可在本地 Demo 观察开售前页面，但浏览器点击不能替代库存并发测试、库存守恒或服务端订单账本核验。本轮 **NOT RUN**。
- **CI：** 本轮没有把 Stagehand 加入仓库依赖或 CI，也没有运行 `npm run test:m1` / `npm test`。是否把确定性流程纳入 CI，需要单独进行运行时隔离、成本和失败可诊断性评估。

## 8. 常见问题

### Observe 是断言吗？

不是。它返回模型基于当前页面产生的动作线索；业务状态、权限和数据正确性需要确定性断言与独立 Oracle。本轮没有调用 Observe。

### v4 可以直接 `stagehand.agent()` 吗？

不可以。该 API 已从 v4 移除。要使用 Agent 循环，应由调用方提供编排；如必须维护 v3 API，应显式固定 v3 包版本并使用对应文档，不要混用示例。

### 本地浏览器没有模型 Key 能调用 Observe 吗？

确定性浏览器接口可运行；`observe`、`act`、`extract` 需要本地 Provider Key 或 LLM 回调。Browserbase Model Gateway 不是本地浏览器的无 Key 后备路线。API Key 需由应用读取并显式传给 Stagehand。[模型配置](https://docs.stagehand.dev/v4/configuration/models)

### 本地 `cache: true` 会省下模型调用吗？

不要这样推断。官方 v4 服务器端结果缓存依赖 Browserbase hosted browser；本轮本地运行显式关闭缓存且没有发出模型请求。

### Stagehand 能替代 Playwright Test 吗？

本轮不支持这一结论。Stagehand 提供浏览器 SDK，但没有为这次任务验证 Runner 集成、跨浏览器测试、重复稳定性或 CI 可靠性。可复用的检查仍应转成确定性测试，并核对业务 Oracle。

## 9. 安全边界与未完成范围

本轮用本地临时 Profile、无头 Chrome、仅允许 `127.0.0.1` 的域名策略和合成 M1 Seed。没有发送真实账号、会员或支付数据；没有模型/provider 请求；没有访问 Browserbase Cloud。未来若启用模型，必须先确定 Provider、数据流、费用、保留期限和页面内容脱敏；本地浏览器并不意味着推理留在本地。

以下事项仍为 **NOT RUN / UNVERIFIED**：Stagehand `observe` / AI `act` / `extract`，自有 Agent 编排，模型缓存效果，Provider 数据留存，跨平台安装，其他 M1 规则，E1/S1，重复运行，`npm run test:m1`、`npm test` 和 CI。此草稿不能晋升为 `verified`、`approved` 或 `published`。

## 参考

- [Stagehand npm 包](https://www.npmjs.com/package/%40browserbasehq/stagehand)
- [官方 TypeScript 包清单](https://github.com/browserbase/stagehand/blob/main/packages/sdk-ts/package.json)
- [官方 Quickstart](https://docs.stagehand.dev/v4/first-steps/quickstart)
- [官方本地与云浏览器配置](https://docs.stagehand.dev/v4/configuration/browser)
- [模型与 API Key 配置](https://docs.stagehand.dev/v4/configuration/models)
- [v3 → v4 迁移指南](https://docs.stagehand.dev/v4/migrations/v3)
- [缓存指南](https://docs.stagehand.dev/v4/best-practices/caching)
- [Telemetry / Observability](https://docs.stagehand.dev/v4/configuration/observability)
- [MIT License](https://github.com/browserbase/stagehand/blob/main/LICENSE)
