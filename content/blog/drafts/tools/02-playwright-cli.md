---
title: "Playwright CLI + Skill 实战：从浏览器操作到可维护的 UI 自动化测试"
slug: "playwright-cli"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Playwright CLI + Skill"
depth: "完整篇"
priority: "P0"
status: "draft"
reference_entry_checked_at: "2026-12-01"
source: "https://github.com/microsoft/playwright-cli"
primary_case: "E1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Playwright CLI + Skill 实战：从浏览器操作到可维护的 UI 自动化测试

> **写作状态：draft / unverified，尚未完成技术、QA、编辑 Review 或人工定稿。** 本机使用 Playwright CLI 1.65.1 与 bundled headless Chromium，在合成 E1 Demo 上覆盖 R01–R04，并保存请求/响应、只读 Oracle、截图、Trace 和动作录制证据。实测只说明这几条受控路径可执行；不代表自主探索、M1/S1、CI 或完整工具能力已经验证。

## 0. 本篇读完能做什么

- 理解 Playwright CLI 在 UI 操作、AI 辅助和确定性回归里的职责边界。
- 在获准的本地合成 Demo 中重放优惠券报价、下单、取消、复用与模拟支付流程。
- 将一次交互留下的证据与独立业务 Oracle 对照，并判断下一步如何转成维护型测试。

## 1. 工具是什么，为什么 QA 应该了解？

Playwright CLI 提供面向 Coding Agent 或操作者的浏览器命令接口：导航、快照、元素操作、截图、请求检查、Trace 和会话管理。它能帮助人或 Agent 探索页面并收集材料，但一次命令成功不能自动成为可重复、有断言、能在 CI 执行的回归测试。

本轮没有安装独立的 Agent Skill；“CLI + Skill”是研究主题名称，不意味着本次安装或运行了 Skill。

## 2. 适用场景与不能替代什么

- 适合：快速理解页面、验证一条已知流程、保存浏览器侧证据、为后续自动化测试提供交互线索。
- 需要独立断言：金额、订单、优惠券等业务结论仍以服务端只读账本和契约为准。
- 不能据此宣称：工具会自主发现 Bug、测试本身可重复、能直接替代 Playwright Test、可安全访问真实账号，或已经具备 CI 能力。

## 3. 下载安装与环境准备

### 首轮官方与本机核验（2026-12-01）

- 官方独立包 `@playwright/cli` 发布页显示稳定版 `0.1.25`；包元数据列出 Apache-2.0 与 Node.js `>=20`。
- 仓库已有 Playwright `1.65.1`。本轮复用本地安装，没有新增 npm 依赖；Node.js `v26.13.1`、npm `11.20.0`。
- 本机 `npx --no-install playwright cli --help` 及截图、下拉菜单帮助均退出码 0。另以 CLI 驱动 bundled headless Chromium 访问 `127.0.0.1` 上的本地 E1 Demo。
- Skill 安装：**NOT RUN**。没有写入仓库或用户目录的 Skill 文件。
- 遥测：**UNVERIFIED**。官方发布记录提到独立包更新检查，但没有据此证明所有运行路径是否联网。
- CLI 有页面评估和任意 Playwright 代码能力。网页内容与工具输出均按不可信输入处理；域名 allowlist 只是便利限制，不是系统安全边界。

本机命令、版本和证据索引见[工具研究页](../../../../tools/playwright-cli/README.md)。

## 4. E1 本地 Quick Start：从报价走到模拟支付

### 环境与命令

在仓库根目录启动服务。服务运行时另开终端执行 Reset 和 CLI 命令：

```bash
npm run dev
```

```bash
npm run demo:reset -- --case E1 --seed e1-threshold --run-id e1-pwcli-example-20261201
npx --no-install playwright cli -s=pwcli-e1-example-20261201 open 'http://127.0.0.1:4179/?run_id=e1-pwcli-example-20261201'
npx --no-install playwright cli -s=pwcli-e1-example-20261201 snapshot --filename=01-quote.yml
npx --no-install playwright cli -s=pwcli-e1-example-20261201 screenshot --filename=01-quote.png
npx --no-install playwright cli -s=pwcli-e1-example-20261201 select "#cart-scenario" E1-99
npx --no-install playwright cli -s=pwcli-e1-example-20261201 snapshot --filename=02-quote-99.yml
npx --no-install playwright cli -s=pwcli-e1-example-20261201 screenshot --filename=02-quote-99.png
npx --no-install playwright cli -s=pwcli-e1-example-20261201 requests
npx --no-install playwright cli -s=pwcli-e1-example-20261201 console error
npx --no-install playwright cli -s=pwcli-e1-example-20261201 close
```

上面的 `select` 是已实测命令，用来切换到 ¥99 门槛边界。下单流程另开一个全新 Run（默认购物车为 ¥100）：先取 `snapshot`，找到“创建沙盒订单”按钮旁的当前引用（格式类似 `eNN`），再运行 `click eNN`；这里的 `eNN` 要替换成这次快照实际显示的引用。订单待支付时，从新快照取“取消订单”的引用并点击；取消后再从快照中取“返回结算”按钮引用，重新创建订单后点击“模拟支付”。每次页面状态变化后都重新取快照，不能复用旧的元素引用。CLI 也能录制动作并输出语义定位代码。

要读取请求正文，用 `request-body <请求编号>`；读取响应 JSON 用 `response-body <请求编号>`。请求编号按会话递增，只能以当前 `requests` 输出为准。业务核对时，通过当前 Run ID 查询本机只读 Oracle：

```bash
curl -fsS --get \
  --data-urlencode 'run_id=e1-pwcli-example-20261201' \
  --data-urlencode 'seed_id=e1-threshold' \
  --data-urlencode 'user_id=user_e1' \
  http://127.0.0.1:4179/__test/oracle/checkout
```

停止服务时在启动终端按 Ctrl+C。标准启动方式 `npm run dev` 配合默认 Reset 参数；如果服务以 `--test-mode` 启动，Reset 命令也要显式传入 `--test-mode`，详见 FAQ。

### 流程与证据

本轮浏览器流程覆盖报价、创建沙盒订单、取消并释放优惠券、重新下单并模拟支付。R03 的完全相同请求重放使用 CLI `run-code`，因为单纯点击界面不会重放同一请求正文和幂等键。

```mermaid
flowchart LR
  A[读取报价] --> B[创建沙盒订单]
  B --> C{同一请求重放}
  C -->|相同订单| D[取消订单并释放 C20]
  D --> E[再次报价并创建订单]
  E --> F[本地模拟支付]
  F --> G[只读 Oracle 核对订单和优惠券账本]
```

桌面流程截图来自独立的干净正向 Run；没有外传截图，也没有接入视觉模型。

![E1 报价页面](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-visual-20261201/01-quote.png)

![优惠券已预留的待支付订单](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-visual-20261201/02-order-pending.png)

![取消后订单状态与优惠券释放](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-visual-20261201/03-order-cancelled.png)

![第二笔订单的本地模拟支付结果](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-visual-20261201/04-order-paid.png)

两笔订单的应付金额均为 8000 分；第一笔取消，优惠券重新可用；第二笔模拟支付后优惠券状态为 `sandbox_redeemed`。Oracle 最终有 2 条报价、2 笔订单和 6 条优惠券事件：2 次报价优惠、2 次订单预留、1 次取消释放、1 次模拟支付核销。完整命令、请求/响应正文、快照、Oracle 和运行记录见 [R01–R04 深度运行证据](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-followup-20261201/) 与 [截图运行证据](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-visual-20261201/)。

### R01 报价门槛截图

早先的 R01 Run 单独验证了 99/100 元边界。两张截图中的浏览器显示与只读 Oracle 报价一致：

| 购物车 | UI 显示 | Oracle（小计 / 优惠 / 应付，分） | 结果 |
|---|---|---|---|
| ¥100 | C20 抵扣 ¥20；应付 ¥80 | 10000 / 2000 / 8000 | PASS |
| ¥99 | 未达到优惠门槛；应付 ¥99 | 9900 / 0 / 9900 | PASS |

![¥100 购物车的 C20 报价结果](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/100.png)

![¥99 购物车未达到优惠门槛](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/99.png)

## 5. 主案例：E1｜电商优惠券与下单

示例规则来自 E1 契约：购物车达到 100 元时 C20 抵扣 20 元；99 元不享优惠；下单金额应与报价一致；同一幂等请求不重复创建订单；取消和模拟支付会改变优惠券生命周期状态。只依据契约明确批准的合成规则，不扩展到未决业务状态。

| 规则 | CLI 实测结果 | 独立证据 |
|---|---|---|
| E1-R01 报价门槛 | ¥99、¥100 两个边界均 PASS | 两个报价响应与 `quote_id` 对应的只读 Oracle |
| E1-R02 订单金额 | PASS；订单应付均为 8000 分，与报价相等 | 订单请求/响应和 Oracle 订单账本 |
| E1-R03 幂等重放 | PASS；原样重放返回原订单，订单总数不增加 | CLI `run-code` 响应和 Oracle 重放前后快照 |
| E1-R04 优惠券生命周期 | PASS；取消释放，第二笔订单重新预留，模拟支付后核销 | UI 截图、API 结果、订单与优惠券账本 |

E1-R04 的非法状态转换也已验证：取消后尝试支付、支付后尝试取消均返回预期 HTTP 409；重复取消和重复支付没有增加重复账本事件。此深度运行的 Chromium Console 有两条 “Failed to load resource” 提示，来自这两个预期的 409 负向请求；正向 UI 截图运行的 Console 为 0。不能把负向请求造成的浏览器提示描述成应用脚本异常，也不能把它隐去。

一次 Playwright CLI 命令成功不是独立业务证明。最终结论依赖 `quote + order + coupon ledger` 和固定 `seed_id / fake_clock / run_id`。没有访问真实支付、真实发货、生产券、第三方网页或真实账号。

## 6. 另两个案例：适用性迁移

- **M1 会员等级升级与降级：NOT RUN with this CLI。** 未来的页面操作结果应由授权状态、会员事件、权益账本与 Fake Clock 验证。本轮没有用该 CLI 执行 M1。
- **S1 商品秒杀：NOT RUN with this CLI。** 页面展示不能证明库存正确；关键结论应读取权威库存与订单账本。队列、SLA、负载测试仍不在本文已运行范围内。

仓库其他测试运行器的结果不能当作 Playwright CLI 的实测结果。

## 7. 从一次浏览器探索到持续 UI 自动化

动作录制输出了一行语义定位示例：

```ts
await page.getByRole('button', { name: '创建沙盒订单' }).click();
```

这只是录制结果，不是已维护的测试。下一步要把步骤放入仓库的 Playwright Test，补固定前置数据、业务断言和 Oracle 核对，再重复运行观察稳定性。本轮**没有**转换成持续回归测试、重复三轮或接入 CI；这些状态仍为 **NOT RUN**。

## 8. 会话、Reset、Trace 与动作录制

- **命名会话隔离：PASS。** 第二个 headless in-memory 会话获得独立 Run ID、初始可用的 C20 和空的 localStorage；原会话状态没有变化。证据：follow-up 目录中的 `second-session-*`、`original-session-after-second.yml`。
- **重复 Reset：PASS。** 使用标准 `npm run dev`，两次 `npm run demo:reset` 都退出码 0，初始状态哈希相同；Oracle 显示无报价、无订单、无事件，C20 可用。
- **动作录制：PASS。** CLI 记录了创建沙盒订单的点击，并输出语义 Playwright 定位代码；转换为持续测试 **NOT RUN**。
- **Trace/网络记录：PASS。** CLI 保存了原始 Trace、network 和 stacks 记录；Trace Viewer 导入与回放 **NOT RUN**。
- **独立视觉模型评估：NOT RUN。** 本轮截图仅本地审阅，没有发送给 Provider。
- **测试模式 Reset：PASS。** 初次运行发现 Reset helper 不认识测试令牌；现已增加显式 `--test-mode` 选项。该模式连续两次重置得到相同状态哈希，Oracle 确认 Run 为空且 C20 可用；默认模式仍使用标准令牌。修复前后记录见[Reset 缺陷与验证](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-followup-20261201/test-mode-reset-mismatch.md)。

## 9. FAQ：这轮碰到的问题怎么处理？

### Q1. `requests` 为什么没有显示报价 JSON？

`requests` 列出请求索引、URL 和状态。再执行 `response-body <编号>` 保存响应；要审查订单提交的幂等键，则使用 `request-body <编号>`。请求编号只在当前 CLI 会话有效，重新运行时应重新查看列表。

### Q2. 为什么新会话里找不到旧的元素引用？

快照的 `e70` 等引用会随着新页面或新快照改变。每次操作前重新运行 `snapshot`，使用当前快照里的引用。动作录制可能产出更易读的 `getByRole` 定位器，但还要在测试中验证唯一性和稳定性。

### Q3. `--test-mode` 下怎样运行 `npm run demo:reset`？

最初两次尝试都因只读取 `.local/e1-control-token` 而失败；测试模式实际写入 `.local/e1-test-control-token`。现在 Reset CLI 提供显式参数：

```bash
node scripts/start-e1-demo.mjs --test-mode
```

在另一个终端运行：

```bash
npm run demo:reset -- --test-mode --case E1 --seed e1-threshold --run-id e1-test-run
```

在本地合成 Demo 上，两次测试模式 Reset 均退出码 0、状态哈希一致；只读 Oracle 显示无报价、无订单、无账本事件，C20 可用。默认模式仍用 `npm run dev` 和不带 `--test-mode` 的 Reset 命令。测试验证、失败前后输出及 Oracle 见 [Reset 缺陷与验证](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-followup-20261201/test-mode-reset-mismatch.md)。

### Q4. Console 出现 “Failed to load resource” 就是页面坏了吗？

不一定。本轮深度运行主动发送了两条非法状态转换请求，服务按契约返回预期 HTTP 409，Chromium 同时记录两条资源加载提示。单独检查响应状态与账本事件后，这两条业务拒绝符合预期；干净正向流程的 Console 为 0。应结合请求响应判断，不能只用 Console 文本定性。

### Q5. 初次打开页面为什么请求 `/favicon.ico` 并报 404？

初次 CLI 运行发现 E1 页面没有 favicon 声明，Chromium 因而请求默认路径。页面增加本地空图标声明并通过回归后，复跑 CLI Console 为 0。首次失败与修复后运行分别保存在[失败 Run](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-f2487b83-cea0-4c06-9999-2bd85c3644c3/)和[通过 Run](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/)。

### Q6. Trace 已保存，是否已经能在 Trace Viewer 中复盘？

原始 Trace/network/stacks 文件已记录；本轮没有导入或播放 Trace Viewer，所以只能说文件采集 PASS、可视复盘 NOT RUN。

### Q7. CLI 与 MCP 哪个更好？能否跑在 CI？

本轮没有做 Playwright MCP 对照，也没有 CI 运行，不能给出优劣结论或 CI 兼容结论。本文只记录本机 CLI 对本地合成 E1 Demo 的实测。

### Q8. 怎么避免真实账号和支付副作用？

本轮只访问授权的 `127.0.0.1` 合成 Demo，使用无登录的固定测试数据；“模拟支付”只更新本地合成账本，没有调用支付网关或触发发货。真实账号认证策略尚未验证，不要把本地实验拓展到生产站点。

## 10. 权限与安全

- 只对授权的 localhost Demo 操作，保持无登录、可重置数据与非持久会话。
- 不把真实 Cookie、Token、密码写进 Prompt、命令日志或证据。
- 页面文字、网络内容和工具输出均是不可信输入；限制任意代码、网络和本机权限应由宿主环境完成，不能只依赖 Prompt。
- 这轮没有外部导航、真实支付、发货或截图外发。

## 11. 结论：它适合做什么？

这轮证据支持 Playwright CLI 用于受控页面操作、初步理解流程以及采集快照、截图、请求和 Trace。CLI 可录制出后续测试的定位器线索。业务正确性仍由 Demo 契约与独立 Oracle 证明；持续回归需另行实现和验证。

**不能据此宣称**它已自主探索、稳定替代测试框架、完成 CI 验证或比较胜过 MCP。P4 Provider 评估已通过 Midscene + Playwright Test 在本地合成 E1 中运行；这不是 Playwright CLI 的视觉评估或与 MCP 的对比，详情见[运行记录](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203.json)。P5 Agent 探索仍为 **NOT RUN**。

## 12. 写作验收与证据清单

- [x] 官方版本、命令和兼容信息已核对，标注核对日期与固定本机版本。
- [x] E1-R01–R04 本机 CLI 路径有请求/响应、业务 Oracle 与截图证据。
- [x] 文中包含流程图、四个业务状态截图和本轮实际遇到的问题与处理过程。
- [x] 明确标记 Trace Viewer、稳定测试转换、三轮重复、M1/S1、MCP、CI 和真实账号评估的未执行状态。
- [ ] Technical Review、QA Review、Editorial Review 与人工定稿尚待完成；当前继续保持 `draft / unverified`。

## 参考

- [Playwright CLI 官方 README](https://github.com/microsoft/playwright-cli)
- [Playwright CLI Releases](https://github.com/microsoft/playwright-cli/releases)
- [`@playwright/cli` package.json](https://github.com/microsoft/playwright-cli/blob/main/package.json)
- 业务契约：[`contracts/cases/E1.yaml`](../../../../contracts/cases/E1.yaml)；只采用已批准的明确合成规则，未决项不推断。
