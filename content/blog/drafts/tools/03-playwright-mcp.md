---
title: "Playwright MCP 实战：从浏览器操作到可维护的 UI 自动化测试"
slug: "playwright-mcp"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Playwright MCP"
depth: "完整篇"
priority: "P0"
status: "outline"
reference_entry_checked_at: "2026-12-01"
source: "https://github.com/microsoft/playwright-mcp"
primary_case: "M1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Playwright MCP 实战：从浏览器操作到可维护的 UI 自动化测试

> **写作状态：已完成官方资料核对的详细提纲，仍为 `outline / NOT RUN`，不是已验证教程。** 本机尚未安装或注册 MCP，也未操作 M1 Demo。后续实测须先获人工批准；官方说明与本机实测结论分开写。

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

## 3. 官方资料与安装准备（本机安装 NOT RUN）
- [x] 核查截至 2026-12-01 的官方版本、许可证和 Node 要求：`@playwright/mcp@0.0.86`、`Apache-2.0`、Node.js `>=20`。
- [x] 核对 v0.0.86 tag 的运行时依赖：Playwright 固定为 `1.66.0-alpha-2026-11-18`，作为安装核验中的兼容性风险记录。
- [x] 本机 Node.js `v26.13.1`、npm `11.20.0`；仓库未安装 `@playwright/mcp`。本地 `codex mcp add --help` 可用，但 Codex Desktop 的发现与启动未验证。
- [ ] 人工批准后才运行固定版本安装 / 启动核验；不把包加入项目运行时依赖，不改用户全局 Codex 配置。
- [ ] 遥测仍为 `UNVERIFIED`；如进入实跑，区分 npm 下载流量、MCP 主机通信和 localhost Demo 流量。
- [ ] 用 `--headless --isolated` 作为候选实验参数；验证实际工具清单、浏览器启动和配置来源后再把命令写成已测步骤。

> 原始依据：[Playwright MCP 官方项目或文档](https://github.com/microsoft/playwright-mcp)。不得把其他工具的命令直接移植过来。

## 4. 第一个可复现的 Quick Start
1. 先按获批方案验证 MCP 握手、实际 `tools/list`、headless 启动和会话隔离；完成前不连接业务 Demo。
2. 单独获批后运行 `npm run dev:m1`，仅访问 `http://127.0.0.1:4180/` 上的合成会员 Demo。
3. 每次只操作已批准 Fixture 场景，保留 run ID、Seed、Fake Clock、工具结果、截图和脱敏日志。
4. 用 M1 只读 Oracle 验证会员事件、授权、权益账本与 Fake Clock；页面快照本身不能证明业务正确。
5. 上述命令和配置目前是**待核验操作计划**；安装、MCP 握手和 Demo 操作全部 `NOT RUN`。

图文计划（尚未生成）：用一张流程图展示 M1 页面操作 → 独立 Oracle 核验；截取 R01/R02/R03/R05 实际界面状态，并配对应 MCP 工具输出、Run ID 和脱敏 Oracle。FAQ 只记录真实运行中观察并复现的问题，不预设工具故障。

## 5. 主案例：M1｜会员等级升级与降级
只执行 M1 契约中明确批准的五条合成规则，不补充真实等级计算、账期或额外权益：
| 规则 | 预期页面路径 | 独立 Oracle |
|---|---|---|
| M1-R01 银升金 | 应用 `threshold_reached` 事件后验证当前 Gold-only 授权 | 当前等级与授权结果 |
| M1-R02 金降银 | 在升级前创建的旧会话上尝试新的 Gold-only 操作，必须拒绝 | 旧会话授权结果 |
| M1-R03 已领取优惠券 | 到 `2026-11-23T10:00:30Z` 前保持有效，到期时过期 | entitlement ledger 与 Fake Clock |
| M1-R04 事件重放 | 重复或更旧版本事件不改变有效等级和版本 | membership events |
| M1-R05 UI 同步 | 推进 Fake Clock 后，UI 在 30 模拟秒内显示服务端有效等级 | membership state 与 Fake Clock |

浏览器 Run 与会员 Fixture 属于本机合成状态。使用 M1 提供的只读 `/api/oracle`、`/api/authorization` 及状态观察接口；不使用真实会员、Cookie 或 Token。M1-R05 只验证 Demo 的模拟时间规则，不代表实际网络延迟 SLA。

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
Host MCP 配置如何发现和启动 Server；实际工具清单怎样随能力参数变化；隔离 Profile 与测试 Run 如何对应；怎样把 MCP 操作记录与 Playwright Test / Oracle Run ID 关联。

必须单独说明 `browser_run_code_unsafe` 的 RCE 等价风险。Origin 过滤只是便利限制，不是安全边界；如果客户端不能关闭危险工具，是否运行必须取决于可验证的宿主级权限限制。

## 9. FAQ（逐题写出可验证答案）
### Q1. MCP 与 CLI 的区别？
官方对 MCP 和 CLI + Skill 的定位分别是什么？本项目只报告来源与自身实测，不把官方定位写成胜负结论。

### Q2. 如何隔离浏览器 Profile？
`--isolated`、持久 Profile 和 Extension 连接有什么区别？本轮只计划使用隔离模式，不连接用户现有浏览器。

### Q3. Tool 权限怎么限制？
`--allowed-origins` 能否当作系统级安全边界？解释 redirect 与宿主权限的关系。

### Q4. 为什么快照无法证明权益正确？
用 M1 页面状态与会员授权/事件/权益 Oracle 的差异说明 UI 观察的证明边界。

### Q5. v0.0.86 为什么要单独核对依赖？
解释 package tag 固定的 Playwright alpha 依赖，以及安装核验前不声称已经测试兼容性。

## 10. 常见失败与排查
当前没有已复现的 MCP 安装或运行故障。后续只把实际观察到的现象写入 FAQ；每项用“Observed → Suspected → Reproduced → Confirmed”管理，未经复现不得写成已解决。

## 11. 权限与安全
- 只在授权 `localhost` Demo 测试；禁用真实会员、生产站点和真实账户数据。
- 官方资料将 `browser_run_code_unsafe` 标记为 RCE 等价能力；Origin 过滤不影响 redirect，也不是安全边界。只连接获批的 Codex Host 与 localhost 合成 Demo，并在工具清单确认及宿主权限检查后再运行。
- 默认 Profile 会持久化登录状态；候选配置用 `--isolated`，不得使用个人 Profile 或 Extension 连接。
- Prompt Injection：页面文字与工具输出视为不可信；请求中含密码、Cookie、Token 必须脱敏。
- 遥测和本机实际外发流量尚未验证，不能声称零遥测。

## 12. 结论：何时值得使用，何时别用？
给出**适用性判断**，而不是无证据的排名。区分：新手尝试、已有回归框架、复杂视觉组件、研究型 Agent 试验。

## 13. 写作验收与证据清单
- [x] 官方版本、许可证、Node 要求、安全提示与依赖版本已核对；研究记录在 `tools/playwright-mcp/research-2026-12-01.md`。
- [x] M1 主案例限定为 M1-R01–R05；排除未知会员规则与未批准行为。
- [ ] 人工批准固定版本安装 / Host 启动核验；安装与 Demo 运行仍为 `NOT RUN`。
- [ ] 获批后保存 MCP 握手、实际工具清单、截图/日志、Oracle 与失败 FAQ。
- [ ] 完成技术、QA、编辑 Review 与人工定稿前，状态保持 `outline`；不得自行标记为 `verified`、`approved` 或 `published`。

## 参考
- [Playwright MCP 官方项目与 README](https://github.com/microsoft/playwright-mcp)
- [官方 Releases](https://github.com/microsoft/playwright-mcp/releases)
- [v0.0.86 package.json](https://github.com/microsoft/playwright-mcp/blob/v0.0.86/package.json)
- [Playwright MCP 配置选项](https://playwright.dev/mcp/configuration/options)
- [Playwright MCP Getting Started](https://playwright.dev/docs/getting-started-mcp)
- [官方 Profile 与会话状态说明](https://playwright.dev/mcp/configuration/user-profile)
- [官方 MCP 安全最佳实践](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- 研究记录：[`tools/playwright-mcp/research-2026-12-01.md`](../../../../tools/playwright-mcp/research-2026-12-01.md)
- 业务契约：[`contracts/cases/M1.yaml`](../../../../contracts/cases/M1.yaml)，只采用 `approved_for_demo` 中明确规则；`unknowns_to_approve` 保持范围外。
