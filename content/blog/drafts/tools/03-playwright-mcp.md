---
title: "Playwright MCP 实战：从浏览器操作到可维护的 UI 自动化测试"
slug: "playwright-mcp"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Playwright MCP"
depth: "完整篇"
priority: "P0"
status: "draft"
reference_entry_checked_at: "2026-12-01"
source: "https://github.com/microsoft/playwright-mcp"
primary_case: "M1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Playwright MCP 实战：从浏览器操作到可维护的 UI 自动化测试

> **写作状态：`draft / unverified`。** 固定版本的独立 stdio 启动、Apps-disabled catalog 边界、六个禁用工具名的定向搜索，以及本机 M1-R01–R05 浏览器操作和各自独立 Oracle GET 已记录。R03 文案矛盾已修正；新 Run 在 +29 秒显示优惠券有效，到 +30 秒显示过期。R04 事件重放和 R05 零秒模拟同步符合合成规则。修复后浏览器 error 级 console 查询为 0，favicon HTTP 路由返回 200。P4 的 3 次截图试验使用 Midscene SDK，不代表 Playwright MCP 的视觉能力；三次断言返回真，独立 Oracle 核对金额、券状态和零订单，结果仅为候选。P4 后确定性 `npm test` PASS：typecheck、29 项 unit、36 项 Playwright；汇总见[基线证据](../../../../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)，视觉记录见[运行证据](../../../../evidence/tool-runs/playwright-mcp/p4-e1-visual-20261203.json)。PR #3 跟进提交 `d9e83be` 的 `validate` 和 `playwright` 均 PASS。25 项 catalog 计数的过滤阶段和完整 runtime inventory 仍未确定，持久 Host、遥测也未验证。文章保持未验证草稿。

## 0. 本篇读完能做什么
- 认识 `Playwright MCP` 在 **UI 自动化、AI 辅助测试和探索性测试** 中的真实位置。
- 在授权的本地 Demo 完成一个可复现测试任务，保存清晰证据。
- 判断该工具能够独立执行什么、必须结合 Playwright/API/人工验证什么。

## 1. 工具是什么，为什么 QA 应该了解？
- **一句话差异点：** 通过 MCP 让 Codex 等 Host 进行页面快照、导航和交互。
- 类型：Agent 浏览器执行；文章深度：完整篇；建议写作排期：P0。
- 目标读者：已有 Playwright/编码基础或准备建设 UI 回归的 QA。
- 与基础 Playwright Test 的关系：解释是执行工具、SDK、Agent、诊断器、评估环境还是托管基础设施，明确是否能够产出**可重复、可断言、可集成 CI 的测试**。

## 2. 适用场景与不能替代什么
- 推荐：通过 MCP 让 Codex 等 Host 进行页面快照、导航和交互。
- **能力边界：** MCP Server 不是安全边界，部分工具可能允许任意代码执行。
- 明确区分：操作执行成功、业务断言成立、安全合规通过、回归持续稳定四种不同结论。

## 3. 官方资料与安装准备
- [x] 核查截至 2026-12-01 的官方版本、许可证和 Node 要求：`@playwright/mcp@0.0.86`、`Apache-2.0`、Node.js `>=20`。
- [x] 本机 npm cache 确认 v0.0.86 固定依赖 `playwright` / `playwright-core@1.66.0-alpha-2026-11-18`；仓库依赖未改变。
- [x] 本机 Node.js `v26.13.1`、npm `11.20.0`、Codex CLI `0.171.0`。独立启动测试使用临时 stdio 客户端；另有两次不持久化的 Codex CLI 可见性请求，均返回空列表。没有写全局配置。
- [x] `--browser chromium --headless --isolated` 下完成 MCP 握手、工具清单读取与 `about:blank` 浏览器快照；实测记录见 [`stdio-smoke-20261201.json`](../../../../evidence/tool-runs/playwright-mcp/stdio-smoke-20261201.json)。
- [ ] 遥测仍为 `UNVERIFIED`；未观察真实外发流量，npm 下载流量与后续浏览器网络需分开评估。
- [ ] 三次只读负向搜索覆盖六个配置禁用工具名，目标均未出现在对应结果中（定向搜索 PASS）；25 项 catalog 计数的过滤阶段及完整 runtime inventory 仍未验证。桌面发现行为待核验。独立 stdio 的 25 项工具清单含 `browser_run_code_unsafe`，未调用。

> 原始依据：[Playwright MCP 官方项目或文档](https://github.com/microsoft/playwright-mcp)。不得把其他工具的命令直接移植过来。

## 4. 第一次启动：只验证 MCP 与浏览器

本轮在 npm cache 中运行固定版 Server，没有把它加为项目依赖。临时 Python stdio 客户端发送 `initialize`（协议 `2025-06-18`），随后调用 `tools/list` 和 `browser_snapshot`。服务器返回 Playwright `1.66.0-alpha-2026-11-18`；工具清单共 25 项；隔离 Chromium 快照停留在 `about:blank`。完整记录见 [本轮运行证据](../../../../evidence/tool-runs/playwright-mcp/stdio-smoke-20261201.json)。

```text
npx --yes @playwright/mcp@0.0.86 --browser chromium --headless --isolated
initialize: PASS · tools/list: PASS (25 tools)
browser_snapshot: PASS · Page URL: about:blank
temporary client exit: 0 · server after cleanup: 0
```

本次只证明固定包能够响应 MCP stdio 并启动隔离无头浏览器；没有验证 M1 业务行为、截图/Trace 或 Oracle。

```mermaid
flowchart LR
  M[Playwright MCP server] -->|stdio smoke| B[Chromium about:blank]
  B -->|snapshot PASS| E[stdio 证据 JSON]
  M -.工具清单含有但未调用.-> U[browser-run-code-unsafe]
  H[首轮请求：用户配置合并] -->|过滤检查| F[visible [] · FAIL_OBSERVED]
  T[临时 CODEX_HOME] -->|mcp list 仅 1 个 Server；白名单精确| I[本机隔离配置 PASS]
  I -.未登录；未用于模型请求.-> D[当时 M1 Demo NOT RUN]
  C[第二轮：ignore-user-config] -->|过滤检查| G[visible [] · FAIL_OBSERVED]
  F -.没有工具调用.-> D
  G -.没有工具调用.-> D
  A[Apps-disabled trace] -->|Apps catalog PASS| P[Playwright catalog]
  A -->|tool_search PASS · payload captured| S[browser_snapshot schema]
  A -->|browser_evaluate search · target absent| W[targeted probe PASS]
  A -->|browser_run_code_unsafe absent| Y[RCE tool targeted PASS]
  A -->|four remaining disabled names absent| Z[combined probe PASS]
  Z -.随后获批的单场景验证.-> R[M1-R01–R05 + 独立 Oracle evidence]
  W -.runtime inventory incomplete.-> X[full allowlist NOT VERIFIED]
```

之后用 Codex CLI `0.171.0` 做了一次临时可见性检查，白名单只配置 `browser_snapshot`，模型返回 `{"visible": []}`，没有调用任何工具。`codex mcp list --json` 显示命令行覆盖与已有配置合并，仍保留了其它用户 MCP 项；名称未写入仓库证据。该轮可能让模型看到其它 MCP 工具描述，因此隔离条件不合格。本次过滤结果记为 `FAIL_OBSERVED`，不是过滤成功；Codex 下 MCP 是否启动及空结果根因仍未确认。详见[过滤检查记录](../../../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)。

随后在全新的临时 `CODEX_HOME` 中仅配置 Playwright MCP。`codex mcp list --json` 只返回 1 个 Server，`codex mcp get playwright --json` 的白名单精确为 `browser_snapshot`。由于该 home 未登录且没有 API Key，没有在那里发起模型请求。

获批后，又用 Codex CLI `0.171.0` 的 `--ignore-user-config`、`features.plugins=false` 和单一 Playwright MCP 配置进行第二次可见性请求。模型仍返回 `{"visible": []}`，退出码 `0`，工具调用事件数为 `0`，没有访问 Demo。该参数可能改变默认 Provider/模型，CLI 未报告实际 provider；`exec` 的运行时 MCP 清单也未直接捕获，所以根因仍未确认。完整命令与 token 用量记录在[过滤检查证据](../../../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)。

### 本机业务 Quick Start：M1-R01–R05 已运行

1. 原始 payload 捕获与 CLI 的 Apps catalog 边界均已验证。三次负向搜索覆盖全部六个配置禁用名称；完整 runtime inventory 尚未核验，详见[browser_evaluate 查询](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-disabled-tool-probe-20261202.json)、[RCE 等价工具查询](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-unsafe-tool-probe-20261202.json)和[其余四项的合并查询](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-remaining-disabled-probe-20261202.json)。
2. 获批后仅访问 `http://127.0.0.1:4180/`，按各自契约执行 M1-R01–R05 单次合成操作；五条规则均由对应独立只读 Oracle 核验，R04 不探测 Gold-only 授权。
3. Run ID、Seed、Fake Clock、工具结果、截图和快照已保存；参见下方五条实测记录和批次证据 JSON。
4. 2026-12-03 的确定性全量回归已 PASS；持久 Host、完整 runtime inventory、遥测及其他外发流量仍为 `NOT RUN` 或未验证，不能据单次探索推断未测范围。

## 5. 主案例：M1｜会员等级升级与降级
只执行 M1 契约中明确批准的五条合成规则，不补充真实等级计算、账期或额外权益：
| 规则 | 预期页面路径 | 独立 Oracle |
|---|---|---|
| M1-R01 银升金 | 应用 `threshold_reached` 事件后验证当前 Gold-only 授权 | 当前等级与授权结果 |
| M1-R02 金降银 | 在升级前创建的旧会话上尝试新的 Gold-only 操作，必须拒绝 | 旧会话授权结果 |
| M1-R03 已领取优惠券 | 到 `2026-11-23T10:00:30Z` 前保持有效，到期时过期 | entitlement ledger 与 Fake Clock |
| M1-R04 事件重放 | 重复或更旧版本事件不改变有效等级和版本 | membership events |
| M1-R05 UI 同步 | Silver → Gold 后，UI 在 ≤30 模拟秒内显示服务端有效等级 | membership state 与 Fake Clock |

浏览器 Run 与会员 Fixture 属于本机合成状态。使用 M1 提供的只读 `/api/oracle`、`/api/authorization` 及状态观察接口；不使用真实会员、Cookie 或 Token。M1-R05 只验证 Demo 的模拟时间规则，不代表实际网络延迟 SLA。

### 本机单次实测：M1-R01 Silver → Gold

2026-12-02，在 Codex CLI 0.171.0、`@playwright/mcp@0.0.86`、隔离无头 Chromium 中，只执行一次已批准的 `silver_to_gold` 场景。启用的浏览器工具为导航、快照、点击和截图；未启用页面脚本、危险代码、上传、拖放或网络请求工具。浏览器只导航到 `http://127.0.0.1:4180/`。

```mermaid
flowchart LR
  A[导航到本机 M1] --> B[读取初始快照]
  B --> C[点击一次 Silver → Gold]
  C --> D[页面观察：Gold / v6 / 允许]
  D --> E[GET /api/oracle]
  E --> F[独立核验：M1-R01 allowed]
```

Run `m1-4bcd01c2-e1be-40d9-8d6b-b89bdc925bf7` 的页面显示会员等级 Gold、事件版本 v6、当前会话 Gold-only 授权允许。对同一 Run 单独发出的只读 `/api/oracle` 响应确认 `M1-R01 / allowed / gold / event_version 6`。这次 2026-12-02 的 Run 只证明 R01 这条合成路径；当时没有运行 R02–R05、Playwright Test 回归、遥测或外发流量观测。

![M1-R01 Silver → Gold 的本机合成观察结果](../../../../evidence/tool-runs/playwright-mcp/m1-r01-20261202.png)

截图、前后快照、Oracle 和控制台日志见[完整运行记录](../../../../evidence/tool-runs/playwright-mcp/m1-r01-run-20261202.json)。Codex CLI 使用 ChatGPT 登录模型进行编排和自动审批审查；页面快照及截图作为工具结果交给模型处理。因此这是本机 Demo 目标的实验，不是 air-gapped 或纯本地模型运行。控制台当时还记录到 `/favicon.ico` 404；后来补了 M1 图标路由。修复后的浏览器复查在 2026-12-03 完成，error 级 console 查询为 0 条，详见 R03 边界跟进记录。

### 本机单次实测：M1-R02 Gold → Silver

2026-12-03，经用户单独批准，在同一隔离环境中只运行一次 `gold_to_silver` 场景。Code Mode 只搜索并调用导航、快照、点击、截图四项浏览器工具；只访问 `http://127.0.0.1:4180/`。初始页面 Run `m1-8fe9edfa-dbf6-42f8-a999-930312d4925e` 在点击场景后创建新 Run `m1-16c8ac98-e3af-4e29-924a-03f68ce24116`，Seed 为 `m1-gold-to-silver`。

页面显示 Silver、事件版本 v6，旧会话仍可用，但其发起新 Gold-only 操作的授权观察为拒绝。对同一 Run 执行只读 `/api/oracle`，得到 `M1-R02 / denied / old / silver / event_version 6`。该场景记录合成授权探测，没有创建订单或支付。

![M1-R02 Gold → Silver 的本机合成观察结果](../../../../evidence/tool-runs/playwright-mcp/m1-r02-20261203.png)

完整运行记录、Oracle、调用清单和哈希见[运行 JSON](../../../../evidence/tool-runs/playwright-mcp/m1-r02-run-20261203.json)，前后快照见[初始快照](../../../../evidence/tool-runs/playwright-mcp/m1-r02-pre-snapshot-20261203.yml)与[结果快照](../../../../evidence/tool-runs/playwright-mcp/m1-r02-post-snapshot-20261203.yml)。ChatGPT 登录模型和自动审查处理了页面快照与截图；该运行不是 air-gapped 实验。后续 R03–R05 结果见下文。写下 R02 记录时确定性回归尚未运行；2026-12-03 全量基线后来通过，遥测仍未验证。

### 本机单次实测：M1-R03 已领取优惠券到期

2026-12-03 的首个 Run `m1-cc866c95-ffd4-4a62-9282-a49a9d26ce0e` 从 `2026-11-23T10:00:00Z` 起始，推进 `+30 秒` 后页面和 Oracle 均显示优惠券到期。首轮快照同时暴露了说明文字与契约不一致：页面写着 Seed 未定义具体过期时间，而契约/Oracle 提供了 `2026-11-23T10:00:30Z`。

修正 `public/index.html` 的静态说明和 `public/app.js` 的时钟反馈后，后续 Run `m1-03c3d53e-d9a8-4e74-b46c-7499c62f0f73` 先推进 29 秒、再推进 1 秒：`10:00:29Z` 时页面状态和 Oracle 均为 `valid`；精确到 `10:00:30Z` 后均为 `expired`。独立 Oracle 保留相同的 `exact_expiry`。浏览器快照显示了新文案；error 级 console 查询为 0 条。`/favicon.ico` 的 HTTP 检查跟随重定向到 `/favicon.svg`，返回 200 和 `image/svg+xml`。

![M1-R03 修正文案与精确到期边界](../../../../evidence/tool-runs/playwright-mcp/m1-r03-boundary-fixed-20261203.png)

首轮与后续运行 JSON、命令/退出码及哈希见[批次证据](../../../../evidence/tool-runs/playwright-mcp/m1-r03-r05-batch-20261203.json)和[R03 边界修复记录](../../../../evidence/tool-runs/playwright-mcp/m1-r03-boundary-fix-20261203.json)；[首轮到期快照](../../../../evidence/tool-runs/playwright-mcp/m1-r03-post-snapshot-20261203.yml)与[修正后状态快照](../../../../evidence/tool-runs/playwright-mcp/m1-r03-boundary-fixed-snapshot-20261203.yml)保留了变更前后证据。

### 本机单次实测：M1-R04 重复和较旧事件重放

Run `m1-1c2e6d7d-31b0-4266-b15b-31310fb138fe` 中，页面各点击一次当前 v5 与较旧 v4 重放。独立 Oracle 分别记录 `duplicate` 和 `older`；两次处理前后有效等级都为 Gold、当前版本都为 v5，没有等级转换。页面 Gold-only 授权显示“尚未探测”，因此本次只支持事件重放规则结论。

分别保存了[重放前快照](../../../../evidence/tool-runs/playwright-mcp/m1-r04-pre-snapshot-20261203.yml)、[v5 重放后快照](../../../../evidence/tool-runs/playwright-mcp/m1-r04-after-v5-20261203.yml)和[v4 重放后快照](../../../../evidence/tool-runs/playwright-mcp/m1-r04-after-v4-20261203.yml)。本 Run 未单独截图。

### 本机单次实测：M1-R05 UI 同步

单击 Silver → Gold 场景后创建 Run `m1-f5a17dfc-24cc-4eeb-b3fc-6ae348bcc59b`。页面显示 Gold、事件版本 v6、当前会话 Gold-only 授权允许，以及“0 个模拟秒（即时同步）”。独立 Oracle 记录 `threshold_reached` v6 从 Silver 转为 Gold 并已应用，观察时间保持在 Seed 的 `2026-11-23T10:00:00Z`。因此本次模拟观察为 0 秒，符合 M1-R05 的 `≤30` 秒规则；它不是实际网络延迟或 SLA 测量。

![M1-R05 零模拟秒同步的本机合成观察](../../../../evidence/tool-runs/playwright-mcp/m1-r05-20261203.png)

R03–R05 Oracle 关键字段、环境、命令/退出码、工具调用次数、限制和 SHA-256 见[批次运行 JSON](../../../../evidence/tool-runs/playwright-mcp/m1-r03-r05-batch-20261203.json)；R05 的[状态快照](../../../../evidence/tool-runs/playwright-mcp/m1-r05-post-snapshot-20261203.yml)一并存档。三次页面快照及 R03/R05 两张截图交给 ChatGPT 登录模型处理；R04 以三份状态快照留证，因此批次不是 air-gapped 实验。

## 6. 另两个案例：适用性迁移
- **E1 电商优惠券与下单**：在 99 元与 100 元边界切换优惠券并检查 UI 与报价 API 一致；要使用 `checkout_quote + order_ledger + coupon_ledger` 验证关键结论。
- **S1 商品秒杀**：只能迁移已批准的开售时间、库存、用户成功单上限、幂等、预约/取消/超时释放规则；用库存与订单 Oracle 验证。排队语义仍是 `unknowns_to_approve`，不点击推断、不描述为 PASS；服务端并发验证是单独批准的 API 测试。


## 7. 从一次探索到持续 UI 自动化
- [ ] 将可重复步骤转换为明确的测试名称、前置条件、固定测试数据、稳定定位器和断言。
- [ ] 用 Playwright Test / 对应 Runner 把业务 Oracle 纳入断言，不依赖仅凭截图的模型判断。
- [ ] 明确哪些步骤是 LLM 推理，哪些步骤应使用确定性代码；至少重复执行三轮验证稳定性。
- [ ] 建立 Trace、Screenshot、Network 和 Report 的最小证据集；敏感字段脱敏。
- [ ] 在 CI 中使用环境隔离、失败证据保留和阻断/非阻断门禁。

## 8. 进阶：针对本工具必须展开的能力
Host MCP 配置如何发现和启动 Server；实际工具清单怎样随能力参数变化；隔离 Profile 与测试 Run 如何对应；怎样把 MCP 操作记录与 Playwright Test / Oracle Run ID 关联。Codex CLI 0.171.0 源码会在准备模型工具时应用 `enabled_tools` / `disabled_tools`。本机三次只读搜索覆盖了配置中的六个禁用工具名，六个目标都未出现在各自搜索结果；25 项 catalog 计数的过滤阶段和完整 runtime inventory 仍未确认。旧 CLI 版本曾有 allowlist 问题报告，见[问题 #47102](https://github.com/openai/codex/issues/47102)。

必须单独说明 `browser_run_code_unsafe` 的 RCE 等价风险。Origin 过滤只是便利限制，不是安全边界；如果客户端不能关闭危险工具，是否运行必须取决于可验证的宿主级权限限制。

## 9. FAQ（逐题写出可验证答案）
### Q1. MCP 与 CLI 的区别？
官方对 MCP 和 CLI + Skill 的定位分别是什么？本项目只报告来源与自身实测，不把官方定位写成胜负结论。

### Q2. 如何隔离浏览器 Profile？
`--isolated`、持久 Profile 和 Extension 连接有什么区别？2026-12-01 独立 stdio 冒烟中的 `about:blank` 快照使用隔离模式，没有连接用户现有浏览器。

### Q3. Tool 权限怎么限制？
`--allowed-origins` 能否当作系统级安全边界？解释 redirect 与宿主权限的关系。

### Q4. 为什么快照无法证明权益正确？
用 M1 页面状态与会员授权/事件/权益 Oracle 的差异说明 UI 观察的证明边界。

### Q5. v0.0.86 为什么要单独核对依赖？
实测确认该包运行时使用 Playwright alpha 依赖；握手与浏览器启动通过，但这不等于生产兼容性或稳定性评估。

### Q6. 这次运行已经验证了什么？
独立 stdio 检查完成 MCP 握手、25 项 `tools/list` 与隔离 Chromium 的 `about:blank` 快照。早期 Codex CLI 可见性请求曾返回空列表或没有可观察到的搜索调用。之后三次负向搜索覆盖六个禁用名称，三份原始 payload 均只返回 `browser_snapshot`，未返回相应目标；见[browser_evaluate 证据](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-disabled-tool-probe-20261202.json)、[unsafe 证据](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-unsafe-tool-probe-20261202.json)和[其余四项证据](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-remaining-disabled-probe-20261202.json)。

Apps catalog 边界与 `browser_snapshot` 正向发现为 PASS。三次定向搜索覆盖六个配置禁用工具名，均未在对应结果中出现；这些搜索级目标检查为 PASS。25 项 catalog 计数处于过滤前还是过滤后仍未确定，因此完整 runtime inventory 和所有调用路径尚未全面验证。本机 M1-R01–R05 浏览器操作及各自独立 Oracle GET 已记录；R03 文案与 +29/+30 秒边界已复核，持久 Host、遥测和其他外发流量仍未完成或验证。

### Q7. 为什么 `--help` 没有给出帮助？
本机一次 `npx ... --help` 探查 10 秒没有输出，随后以 SIGINT 中断。原因未查明，因此只记录为单次观察，不把它写成已确认缺陷；安装验证使用了实际 MCP 握手，而不是依赖该帮助输出。

### Q8. Codex 的工具白名单是否生效？
此前的 Apps-disabled 运行 trace 只记录 Playwright catalog、没有 `codex_apps`；这证明 Apps catalog 边界通过，详见[该次运行证据](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-raw-payload-20261202.json)。三次定向查询覆盖六个禁用名称，原始搜索 payload 均只含允许的 `mcp__playwright__browser_snapshot`，没有对应目标，因此这些搜索级检查为 PASS。25 项 catalog 计数处于过滤前还是过滤后未确定，且没有取得完整 runtime inventory；不能据此声称所有调用路径均已验证。没有调用浏览器或 Codex Apps 工具，也没有连接 Demo。证据见[browser_evaluate 查询](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-disabled-tool-probe-20261202.json)、[unsafe 查询](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-unsafe-tool-probe-20261202.json)和[剩余四项合并查询](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-remaining-disabled-probe-20261202.json)。

### Q9. 为什么隔离配置没有马上重试？
临时 `CODEX_HOME` 已核验只含 Playwright MCP 和 `browser_snapshot` 白名单，但没有登录态。随后改用 `--ignore-user-config` 执行了第二次请求，仍返回空列表；该命令的实际 MCP 清单没有直接捕获，根因未确认。

### Q10. Codex CLI 为什么可能看不到已经启动的 MCP 工具？
Codex CLI 0.171.0 的源码显示，构建本轮工具目录时，对尚未就绪的可选 MCP 服务默认只给 1,000 ms；仍在启动的服务可能被省略出本轮工具绑定。配置项 mcp_optional_startup_grace_ms = 0 可让服务按各自的 startup_timeout_sec 等待。

本机直接通过 Node 启动缓存中的 Playwright MCP，initialize 和 tools/list 总共用了 214 ms，并返回 25 项工具，含 browser_snapshot。这证明 MCP 服务本身可完成握手，但没有测到之前失败的 Codex 请求所用 npx 启动耗时。离线运行 npx 时因 npm registry 元数据未缓存，在启动前以 ENOTCACHED 结束，所以本轮没有网络访问，也没有测到 npx 耗时。

排查流程：
1. Codex exec 建立本轮工具目录。
2. 可选 MCP 服务在默认 1,000 ms 内就绪时，工具进入本轮目录。
3. 服务超时仍在启动时，工具可能被本轮省略。

更新后的对照削弱了启动竞态假设：本机用缓存 Node 入口启动 MCP，并保持默认 1,000 ms 宽限，Codex 仍回答 browser_snapshot 不可见；该请求没有触发工具调用，也没有捕获到可选服务省略日志。npx 冷启动可能仍是一个变量，但不能再当作当前最可能的根因。

Codex CLI 0.171.0 源码将 `ToolSearch` 转成 Code Mode 嵌套函数；是否进入工具目录还受模型能力、`code_mode_tool_search` 开关、工具策略及可搜索延迟工具影响。本机模型目录显示 `gpt-6.1-terra` 支持搜索，工具模式是 `code_mode_only`。隔离 prompt-input 预览出现 `tool_search` 指引与 `mcp__playwright` 延迟命名空间，未列出 `browser_snapshot` schema；这是延迟发现形式，不等于运行时搜索成功。

之前把 JSONL 中没有 `exec` / `tool_search` 项，以及 stderr 过滤无匹配，作为独立佐证不足。`codex exec --json` 的事件映射不含 Code Mode 嵌套调用项；源码将嵌套派发事件写到 `codex_otel.trace_safe`，而第六次的 `RUST_LOG` 只选了 `codex_core` / `codex_mcp`。CLI 请求还使用 `--ephemeral`，没有保存可回看的 rollout。源码和 prompt-input 审计解释了“为什么看不到”，但没有证明第五、六次实际发起了搜索或拿到了什么结果。以上为当时的可观察性结论。后续 Apps-disabled 请求已由 trace 验证只物化 Playwright catalog，确认一次成功 `tool_search`，并独立捕获原始结果；此前 410 项 `codex_apps` 目录的隔离疑问已在该次运行中关闭，完整记录见[原始 payload 证据](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-raw-payload-20261202.json)。较早轮次证据仍保留：[`codex-code-mode-observability-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-code-mode-observability-20261202.json)、[`codex-tool-search-dispatch-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-dispatch-20261202.json) 和遇到容量错误的 [`codex-tool-search-raw-payload-attempt-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-raw-payload-attempt-20261202.json)。

### Q11. 本机 Demo 启动时遇到 `EPERM` 怎么办？
`npm run dev:m1` 在 Codex 沙箱中绑定 `127.0.0.1:4180` 返回 `EPERM`；M1-R02 的 Codex CLI 沙箱尝试也在访问页面前因本机 app-server `EPERM` 退出。按仓库规则停止沙箱内重试，并对准确命令申请一次性授权；不要关闭沙箱或使用 `--no-sandbox`。独立 Oracle 的 loopback GET 也需一次性沙箱外只读请求。

### Q12. MCP 导航为什么被拒绝？
第一次非交互 CLI 会话的实际 `approval_policy=never`，因此导航和快照在访问页面前被拒绝。最终隔离会话使用 `--approve-for-me` 后，trace 显示 `approval_policy=on-request` 和 `sandbox_policy=workspace-write`，由自动审查处理 MCP 调用。这个模式不是只读沙箱；本轮通过关闭 Apps/Plugins 并把 MCP 工具限定为四个必要动作控制范围，未修改全局 Codex 配置。

### Q13. 控制台的 `favicon.ico` 404 如何处理？
第一次页面运行中，默认图标请求两次返回 404。根因是 M1 静态服务没有图标路由；已添加 SVG 图标、内容类型和 `.ico` 到 `.svg` 的重定向。2026-12-03 修复后复查的 error 级 console 查询为 0 条，`/favicon.ico` 跟随重定向至 SVG 返回 HTTP 200；详情见[R03 边界修复记录](../../../../evidence/tool-runs/playwright-mcp/m1-r03-boundary-fix-20261203.json)。

### Q14. 本机 Demo 等于纯本地模型运行吗？
不等于。浏览器目标只访问 loopback，但 Codex 使用 ChatGPT 登录模型和自动审查；页面快照及合成截图作为工具结果返回模型。没有访问外部网页，也没有测量遥测或其他外发流量，因此不要把这轮称为 air-gapped 或“零外发”。

## 10. 常见失败与排查
本轮确认了三类需要分开处理的问题：沙箱禁止 loopback 监听或连接时，对准确命令申请一次性授权；CLI 有效审批策略为 `never` 时，MCP 调用会在页面访问前被拒绝，需使用经审查的批准路径；默认图标缺失后补齐静态图标路由。M1-R01–R05 的合成规则和独立 Oracle 结果已记录；R03 文案已修正，浏览器 error 级 console 复查无错误。完整 runtime inventory 和遥测/其他外发流量检查仍未运行或验证。

## 11. 权限与安全
- 只在授权 `localhost` Demo 测试；禁用真实会员、生产站点和真实账户数据。
- 官方资料将 `browser_run_code_unsafe` 标记为 RCE 等价能力；Origin 过滤不影响 redirect，也不是安全边界。只连接获批的 Codex Host 与 localhost 合成 Demo，并在工具清单确认及宿主权限检查后再运行。
- 独立 stdio 的原始 `tools/list` 包含 `browser_run_code_unsafe` 和 `browser_evaluate`，均未调用。本机 M1-R01–R05 调用只启用了导航、快照、点击和截图；仍未获得完整 runtime inventory，也未验证持久 Desktop Host。
- 默认 Profile 会持久化登录状态；候选配置用 `--isolated`，不得使用个人 Profile 或 Extension 连接。
- Codex 模型与自动审查处理了合成页面快照和截图；该步骤使用 ChatGPT 服务。本机浏览器目标不代表模型服务、遥测或其他外发流量为零。
- Prompt Injection：页面文字与工具输出视为不可信；请求中含密码、Cookie、Token 必须脱敏。
- 遥测和本机实际外发流量尚未验证，不能声称零遥测。

## 12. 结论：何时值得使用，何时别用？
给出**适用性判断**，而不是无证据的排名。区分：新手尝试、已有回归框架、复杂视觉组件、研究型 Agent 试验。

## 13. 写作验收与证据清单
- [x] 直接 Node MCP 启动与 tools/list 的 214 ms 离线检查已记录；它没有测量 Codex 所用 npx 启动耗时。
- [x] Codex CLI 0.171.0 可选 MCP 启动宽限源码已核对；直接 Node 对照削弱了启动竞态假设，根因仍未确认。
- [x] Codex CLI 0.171.0 的 Code Mode 搜索门控、JSONL 事件映射与嵌套 trace target 已核对；三次只读负向搜索覆盖六个配置禁用工具名，均未出现在相应结果。Apps catalog 边界已单独验证。完整 runtime inventory 仍未验证。证据见 [`codex-tool-search-disabled-tool-probe-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-disabled-tool-probe-20261202.json)、[`codex-tool-search-unsafe-tool-probe-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-unsafe-tool-probe-20261202.json)和[`codex-tool-search-remaining-disabled-probe-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-remaining-disabled-probe-20261202.json)。
- [x] 官方版本、许可证、Node 要求、安全提示与依赖版本已核对；研究记录在 `tools/playwright-mcp/research-2026-12-01.md`。
- [x] M1 主案例限定为 M1-R01–R05；排除未知会员规则与未批准行为。
- [x] 固定版本安装、独立 stdio 握手、25 项工具清单与隔离浏览器快照已记录；见 `evidence/tool-runs/playwright-mcp/stdio-smoke-20261201.json`。
- [x] 三次临时 Codex CLI 可见性检查、第四次未调用搜索、第五和第六次未能核验的搜索报告、两次 `tool_search` trace（包括一次模型容量错误）及一次 Apps-disabled 的原始 payload 捕获均已记录。
- [x] 临时 `CODEX_HOME` 仅含 Playwright MCP 且白名单精确的本机检查已记录；由于该 home 没有登录，未从该环境发起模型请求。
- [x] `tool_search`、原始 payload 捕获、Apps-disabled 的 Apps catalog 边界，以及六个禁用工具名的定向搜索均有证据；完整 MCP runtime inventory 和持久 Desktop Host 仍未验证。
- [x] M1-R01–R05 单次浏览器操作和独立 Oracle 已记录；R03 +29/+30 秒边界通过后续 Run 复核，R03/R05 与修正后 R03 截图、R03–R05 状态快照已归档，R04 未单独截图。修复后 favicon console error 查询为 0。P4 Midscene 3 个截图断言和独立 E1 Oracle 已记录；P4 后的 P3 `npm test` 于 2026-12-03 PASS（typecheck、29 unit、36 Playwright）；[证据](../../../../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)。PR #3 跟进提交 `d9e83be` 的 CI `validate`、`playwright` 均 PASS；完整 runtime inventory、持久 Host 和遥测仍为 `NOT RUN` 或未验证。
- [ ] 技术、QA、编辑 Review 与人工定稿前保持 `draft / unverified`，不得标记为 `verified`、`approved` 或 `published`。

## 参考
- [Playwright MCP 官方项目与 README](https://github.com/microsoft/playwright-mcp)
- [官方 Releases](https://github.com/microsoft/playwright-mcp/releases)
- [v0.0.86 package.json](https://github.com/microsoft/playwright-mcp/blob/v0.0.86/package.json)
- [Playwright MCP 配置选项](https://playwright.dev/mcp/configuration/options)
- [Playwright MCP Getting Started](https://playwright.dev/docs/getting-started-mcp)
- [官方 Profile 与会话状态说明](https://playwright.dev/mcp/configuration/user-profile)
- [官方 MCP 安全最佳实践](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- [Codex MCP 工具过滤实现](https://github.com/openai/codex/blob/main/codex-rs/codex-mcp/src/tools.rs)
- [Codex CLI 0.171.0 MCP 启动宽限配置](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/config/src/config_toml.rs#L304-L308)
- [Codex CLI 0.171.0 MCP 工具目录启动等待](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/codex-mcp/src/connection_manager/tool_catalog.rs#L305-L365)
- [Codex CLI 0.171.0 MCP 工具延迟暴露](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/core/src/mcp_tool_exposure.rs#L145-L149)
- [Codex CLI 0.171.0 Code Mode 搜索开关](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/features/src/lib.rs#L2429-L2435)
- [Codex CLI 0.171.0 搜索工具注册条件](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/core/src/tools/spec_plan.rs#L2943-L2994)
- [Codex CLI 0.171.0 Code Mode 内嵌搜索工具](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tools/src/code_mode.rs#L1142-L1199)
- [Codex CLI 0.171.0 MCP 工具批准模式](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/config/src/mcp_types.rs#L1644-L1659)
- [Codex CLI 0.171.0 MCP 服务批准配置](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/config/src/mcp_types.rs#L2067-L2073)
- [Codex CLI 0.171.0 MCP 工具过滤实现](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/codex-mcp/src/tools.rs#L1018-L1084)
- [Codex CLI 0.171.0 运行时工具过滤调用点](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/codex-mcp/src/connection_manager.rs#L2761-L2824)
- [Codex enabled_tools 问题报告 #47102](https://github.com/openai/codex/issues/47102)
- [本机 Codex CLI 工具过滤检查](../../../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)
- [Codex CLI `--ignore-user-config` 参数源码](https://github.com/openai/codex/blob/main/codex-rs/exec/src/cli.rs)
- [Codex CLI 0.171.0 Code Mode `tool_search` 转换](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tools/src/code_mode.rs#L217-L249)
- [Codex CLI 0.171.0 `exec --json` 事件映射](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/exec/src/event_processor_with_jsonl_output.rs#L132-L312)
- [Codex CLI 0.171.0 Code Mode 嵌套派发 trace](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/core/src/tools/code_mode/mod.rs#L327-L364)
- [Codex CLI 0.171.0 Rollout Trace 本地采集与还原](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/rollout-trace/README.md#L171-L180)
- [Codex CLI 0.171.0 ToolCall 原始结果 payload 引用](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/rollout-trace/src/model/runtime.rs#L1065-L1145)
- [Codex CLI 0.171.0 Apps feature 与 MCP catalog 门控](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/features/src/lib.rs#L2681-L2683)
- [Codex CLI 0.171.0 `codex_apps` compatibility registration](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/core/src/mcp.rs#L2301-L2349)
- [Codex CLI 0.171.0 Rollout Trace Zstandard payload record format](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/rollout-trace/README.md)
- 单项负向探测：[`codex-tool-search-disabled-tool-probe-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-disabled-tool-probe-20261202.json)
- RCE 等价工具负向探测：[`codex-tool-search-unsafe-tool-probe-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-unsafe-tool-probe-20261202.json)
- 剩余四个禁用工具的合并负向探测：[`codex-tool-search-remaining-disabled-probe-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-remaining-disabled-probe-20261202.json)
- 研究记录：[`tools/playwright-mcp/research-2026-12-01.md`](../../../../tools/playwright-mcp/research-2026-12-01.md)
- 业务契约：[`contracts/cases/M1.yaml`](../../../../contracts/cases/M1.yaml)，只采用 `approved_for_demo` 中明确规则；`unknowns_to_approve` 保持范围外。
