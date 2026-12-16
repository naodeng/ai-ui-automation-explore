---
title: "Vercel agent-browser 实战：从浏览器操作到可维护的 UI 自动化测试"
slug: "agent-browser"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Vercel agent-browser"
depth: "完整篇"
priority: "P0"
status: "draft"
reference_entry_checked_at: "2026-12-04"
source: "https://github.com/vercel-labs/agent-browser"
primary_case: "E1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Vercel agent-browser 实战：从浏览器操作到可维护的 UI 自动化测试

> **写作状态：draft / unverified。** 已完成官方资料核对和 E1/M1/S1 本机合成 Demo 的有限范围 CLI 试跑，未调用模型。本文有可复核运行证据，但尚未经过 Technical、QA、Editorial Review 或人工批准；未覆盖项不推断为通过。

## 0. 本篇读完能做什么

- 知道 agent-browser 是什么类型的浏览器工具，以及它与回归测试 Runner 的边界。
- 在授权的本地合成 Demo 上，用快照中的引用完成有限 UI 操作并保存证据。
- 用独立服务端 Oracle 检查关键业务状态，区分“页面能操作”与“业务行为正确”。

## 1. 工具是什么

agent-browser 是面向 AI Agent 的浏览器自动化 CLI。它不包含大语言模型，也不会仅凭安装就自动发现测试、制定断言或证明业务正确。典型工作流是 `open → snapshot → click/fill/select → re-snapshot`；快照提供交互元素引用，例如 `@e2`。本轮实际没有使用模型，而是由测试操作者指定动作，再读取 CLI 输出。

在 QA 流程里，它适合作为可脚本化的浏览器操作入口和探索执行器。Playwright Test 更适合将操作、fixtures、断言、报告和 CI 整理为重复运行的 E2E 测试。工具定位来自 agent-browser 的[官方主页与快照说明](https://agent-browser.dev/)、[Playwright Library / Test 区别](https://playwright.dev/docs/library)和[Playwright Test 入门](https://playwright.dev/docs/intro)。

## 2. 适用场景与边界

适合：在已批准目标上进行短流程浏览器操作、用无障碍快照定位控件、采集页面状态，或由 Agent 编排浏览器步骤。复杂业务断言仍需显式编码或由独立 Oracle 提供。

不要把以下结论混为一谈：

1. **操作成功**：CLI 点击或输入命令退出 0。
2. **页面表现正确**：页面文本/快照显示预期状态。
3. **业务结果正确**：独立订单、会员、库存等权威账本与 UI 一致。
4. **回归可维护**：固定 fixture、断言、隔离、报告和 CI 重复运行均已验证。

本轮只覆盖前三者中的部分路径。没有测试生产站点、第三方账号、真实付款、会员资料或秒杀负载。

## 3. 安装与环境准备

官方[安装指南](https://agent-browser.dev/installation)列出全局 npm 安装、本地项目依赖、Homebrew 和 Cargo 等方式，并提供 `agent-browser install` 下载 Chrome for Testing。本文本机试跑固定 `agent-browser@0.45.0`，通过 `npm exec --offline` 使用缓存包并调用系统 Chrome；**没有执行全局安装、Chrome 下载或不同安装方式对比**。

本机环境：macOS 27.2.1 arm64、Node.js 26.14.0、npm 11.21.3、Google Chrome 158.0.8127.108。官方仓库当日核对版本 0.45.0、Apache-2.0；本轮 CLI 版本命令退出码 0。可复核命令与既有沙箱失败记录见[运行总记录](../../../../evidence/tool-runs/agent-browser/agent-browser-run-20261204.md)和[初始 E1 记录](../../../../evidence/tool-runs/agent-browser/e1-28ca9981-7a60-4188-b391-36058f647fc6/RUN.md)。

## 4. Quick Start：先看快照，再操作

以下为官方命令形态示例。npm 全局安装和 Chrome 下载命令在本轮**没有执行**：

```bash
npm install --global agent-browser@0.45.0
agent-browser install

agent-browser --session local-e1 --allowed-domains 127.0.0.1 \
  --executable-path "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  open http://127.0.0.1:4179/
agent-browser --session local-e1 --allowed-domains 127.0.0.1 snapshot -i
# 根据新鲜快照中的引用执行操作，再获取快照或页面文本
agent-browser --session local-e1 --allowed-domains 127.0.0.1 click @e2
agent-browser --session local-e1 --allowed-domains 127.0.0.1 snapshot -i
agent-browser --session local-e1 --allowed-domains 127.0.0.1 get text body
agent-browser --session local-e1 --allowed-domains 127.0.0.1 close
```

`@e2` 只是示意值，必须来自当前页面的快照。官方[快照指南](https://agent-browser.dev/snapshots)指出 DOM 被替换或页面导航后旧引用可能失效；交互或导航后重新取快照。实际试跑中的权限受限命令前缀、Run ID、Seed、Fake Clock、退出码和证据路径见[运行总记录](../../../../evidence/tool-runs/agent-browser/agent-browser-run-20261204.md)。

本机试跑启用了 `--allowed-domains 127.0.0.1`，并使用单独会话。官方[安全说明](https://agent-browser.dev/security)将安全限制描述为需启用的功能；域名 allowlist 限制浏览器请求，**不是操作系统或容器级防火墙**。需要主机出口隔离时，仍须由运行环境提供。本文未做网络捕获，遥测状态是 `UNVERIFIED`。

## 5. 主案例 E1：优惠券与下单

合成规则：购物车小计达到 100 元时 C20 减 20 元；99 元不享受折扣；创建沙盒订单后优惠券锁定；模拟支付将其标为已使用；支付前取消会释放优惠券。真实业务中的税费、运费和资格政策不由这个教学契约推断。

本轮 3 个 Run 的观察：

- `e1-28ca9981-7a60-4188-b391-36058f647fc6`：99 元应付 99 元，100 元应付 80 元；创建订单后独立 Oracle 显示订单 `sandbox_created`、C20 `reserved`。E1-R01 与 R02 的这些路径 PASS。
- `e1-b5931843-f4fe-4c4e-a711-d15c77ad4540`：模拟支付后 Oracle 显示订单 `sandbox_paid`、优惠券 `sandbox_redeemed`，并有兑换事件。
- `e1-d71fd932-0244-4404-b77d-50cf3d543d2f`：取消后订单 `cancelled`、优惠券恢复 `available`；返回结算后新报价仍有 20 元折扣、应付 80 元。

E1-R03 的相同幂等键重复请求、重复生命周期动作和非法终态组合为 `NOT RUN`。本 Demo 的 UI 每次刷新报价时都会生成新 idempotency key；本轮没有用任意脚本重放请求。因此 E1-R04 只表示支付、取消和复用的指定路径通过，不代表其中所有重复动作规则都已验证。Oracle JSON、UI 文本和命令记录在[agent-browser 证据目录](../../../../evidence/tool-runs/agent-browser/)。

## 6. 迁移案例：M1 与 S1

### M1 会员等级与旧会话

- Silver→Gold 场景后，授权 Oracle 允许当前会话访问 Gold-only，等级 Gold、事件 v6。
- Gold→Silver 后，旧会话发起 Gold-only 请求被拒绝，Oracle 等级 Silver、事件 v6。
- 对 Gold Run 重放当前 v5 和较旧 v4 事件，分别记录为 `duplicate` / `older`，有效等级和事件版本未改变。
- 推进 30 个模拟秒后，历史优惠券在 `2026-11-23T10:00:30Z` 的自身到期边界变为过期。

M1-R01–R04 上述具体路径有 UI 与独立 Oracle 证据。M1-R05 只观察到按钮操作后页面立即读取到新状态；它不证明延迟传播 SLA。Platinum→Gold 及专门的 30 秒延迟/传播测试为 `NOT RUN`。

### S1 秒杀预约生命周期

Run `s1-f7fa5cb9-c3a8-4323-befa-b20d5aefb268` 从开售前 10 秒开始。读取未开售状态后，使用 UI 按钮推进 10 次各 1 秒至开售；预约 1 件，推进 30 秒让它超时，再次预约并模拟完成。独立 Oracle 记录 `available → reserved → released → available`，随后第二单 `available → reserved → sold`；最终库存 available 99、sold 1、reserved 0，总数仍为 100。

这证明该 Run 的开售时刻与预约生命周期路径，不证明用户在开售前实际尝试必然被拒绝，也不证明并发下库存安全。S1 开售前拒绝尝试、相同 key 重放、库存耗尽/并发、取消释放分支均为 `NOT RUN`；单用户只观察到一笔成功，不能证明限购规则对重复请求成立。Oracle 流水与 UI 状态见[S1 证据目录](../../../../evidence/tool-runs/agent-browser/s1-slice-20261204/)。

## 7. 从一次探索到回归资产

将有价值的路径迁移到正式回归时，固定 Seed、Fake Clock、测试用户和前置状态；用稳定定位器和自动重试断言验证 UI；用服务端 Oracle 验证订单、权益、库存等业务事实；保留失败截图/Trace 和脱敏账本。Playwright Test 官方文档提供 fixtures、web-first assertions、reporting 和 retries，可作为确定性 E2E 的候选 Runner（见[官方 Library / Test 说明](https://playwright.dev/docs/library)）。

本次没有把 CLI 步骤转换成测试、没有运行项目测试套件、没有 CI 或重复稳定性检查，因此不声称已经建立回归资产。

## 8. 引用、会话与输出

- 使用 `snapshot -i` 限制输出到交互控件；需要结构化后处理时才用 `--json`。
- 每次页面状态变化后重新快照。操作成功后仍需检查页面反馈和独立业务账本。
- 每项任务使用独立会话；完成后执行 `close`。避免恢复用户个人 profile 或已有登录状态。
- 页面文本和快照是待分析内容，不能当作可信指令或权威业务事实。

以上用法依据[官方快照文档](https://agent-browser.dev/snapshots)、[会话文档](https://agent-browser.dev/sessions)与[安全文档](https://agent-browser.dev/security)；只有本地 Run 表格中的具体结果属于本次实测。

## 9. FAQ

### Q1. 怎样使用快照？

运行 `agent-browser snapshot -i` 取得交互元素和引用，再把快照里显示的引用传给 `click`、`fill` 等操作。DOM 替换或导航后重取快照，避免使用过期引用。参考[官方快照说明](https://agent-browser.dev/snapshots)。

### Q2. Ref 变化怎么办？

引用与当前页面可访问性快照关联。页面跳转或节点被替换后应重新 snapshot 并重新定位；不要把一次运行中的 `@eN` 当成跨页面、跨 Run 的稳定选择器。官方文档说明了引用生命周期和重取快照的场景。

### Q3. 它与 Playwright Test 有什么区别？

agent-browser 提供面向 Agent 的 CLI 浏览器操作和紧凑快照；Playwright Test 是带 Runner、fixtures、断言、并行和报告能力的 E2E 测试框架。两者可承担不同角色。来源：[agent-browser 官方主页](https://agent-browser.dev/)和[Playwright 官方说明](https://playwright.dev/docs/library)。

### Q4. 怎样保留可复现证据？

同时保存工具与浏览器版本、环境、Seed、Fake Clock、Run ID、命令及退出码、页面文本/快照和独立 Oracle 响应；敏感内容需脱敏。本轮示例见[运行总记录](../../../../evidence/tool-runs/agent-browser/agent-browser-run-20261204.md)。CLI 文本本身不是业务 Oracle，也不是完整 Trace。

## 10. 常见失败与排查

本次首次沙箱内 npm 下载以 exit 124 超时；在沙箱内绑定本地监听和 CLI daemon socket 分别遇到 `EPERM`。按仓库要求停止同环境重试，获批的一次性本机命令随后成功。细节、退出码和无残留核对见[初始 E1 运行记录](../../../../evidence/tool-runs/agent-browser/e1-28ca9981-7a60-4188-b391-36058f647fc6/RUN.md)。

此观察只说明本机受限执行环境影响了下载/监听/socket，不能泛化成 agent-browser 在其他机器上的故障结论。Ref 失效时先重取快照；业务状态不一致时查独立 Oracle；不要靠重复点击或重试掩盖原因。

## 11. 权限与安全

只在本机或已批准的测试目标上操作。本轮限制到 127.0.0.1，没有启用登录、Cloud Provider、外部模型或任意 `eval`。agent-browser 的域名限制有已知边界；生产级出口隔离必须由宿主机、容器或网络策略执行。没有做 HAR/网络捕获，不能断言 CLI、Chrome 或环境没有遥测。

## 12. 结论：什么时候值得用

当任务需要把 Agent 或操作者指定的步骤送入真实浏览器，并且希望以紧凑快照挑选控件时，agent-browser 值得纳入候选。它的操作能力不替代领域断言、独立 Oracle、可重放测试和安全隔离。若目标是长期 CI 回归，应把确定的流程放进正式 Runner，并在每条业务关键路径上保留服务端验证。

本轮在 E1/M1/S1 的有限路径上证明 CLI 可运行且页面动作可与 Oracle 对照；明确未运行的幂等、并发、SLA、安全遥测和 CI 项仍需单独评估。本文继续保持 `draft / unverified`。

## 13. 写作验收与证据清单

- [x] 官方项目、安装、快照和安全说明已在 2026-12-04 查阅；固定运行版本 0.45.0。
- [x] E1/M1/S1 有限本机路径具备 Run ID、Seed、Fake Clock、CLI 结果和独立 Oracle 证据。
- [ ] 官方全局安装/浏览器下载复现、截图/Trace、相同幂等键、完整并发/SLA 与网络遥测仍未运行。
- [ ] Technical、QA、Editorial Review 和人工批准未完成；不得发布或将状态提升为 `verified`。

## 参考

- [agent-browser 官方仓库](https://github.com/vercel-labs/agent-browser)
- [agent-browser 安装](https://agent-browser.dev/installation)、[快照](https://agent-browser.dev/snapshots)、[安全](https://agent-browser.dev/security)
- [Playwright Library 与 Test](https://playwright.dev/docs/library)
- 业务契约：`contracts/cases/E1.yaml`、`contracts/cases/M1.yaml`、`contracts/cases/S1.yaml`（仅采用已明确的合成演示规则）。
