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

> **写作状态：`draft / unverified`。** 官方资料与固定版本的独立 stdio 启动已核验；前三次 Codex CLI 可见性检查均未确认 `browser_snapshot` 可直接调用。第四次模型没有产生搜索调用。第五、六次记录仍为 `NOT_VERIFIED`。后续一次隔离请求通过修正 trace 确认 `tool_search` 派发及成功返回（804 字符）；最终答复列出 `mcp__playwright__browser_snapshot`，但原始搜索结果 payload 尚未独立捕获。随后启用 Rollout Trace 的捕获尝试遇到模型容量错误，未进入 Code Mode。trace 还记录 Host 同时物化 410 项 `codex_apps` 工具目录；没有调用其中的工具。CLI feature list 确认 `--disable apps --disable plugins` 可关闭两项功能，且 0.171.0 源码将隐式 Apps catalog 注册置于 Apps 开关之后；实际运行目录是否已收窄仍待验证。M1 Demo 业务操作与 Oracle 均为 `NOT RUN`。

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
- [ ] Codex CLI 工具过滤检查返回空列表，未证明过滤通过；桌面发现行为待核验。`browser_run_code_unsafe` 已出现在实际工具清单，未调用。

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
  I -.未登录；未用于模型请求.-> D[M1 Demo NOT RUN]
  C[第二轮：ignore-user-config] -->|过滤检查| G[visible [] · FAIL_OBSERVED]
  F -.没有工具调用.-> D
  G -.没有工具调用.-> D
```

之后用 Codex CLI `0.171.0` 做了一次临时可见性检查，白名单只配置 `browser_snapshot`，模型返回 `{"visible": []}`，没有调用任何工具。`codex mcp list --json` 显示命令行覆盖与已有配置合并，仍保留了其它用户 MCP 项；名称未写入仓库证据。该轮可能让模型看到其它 MCP 工具描述，因此隔离条件不合格。本次过滤结果记为 `FAIL_OBSERVED`，不是过滤成功；Codex 下 MCP 是否启动及空结果根因仍未确认。详见[过滤检查记录](../../../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)。

随后在全新的临时 `CODEX_HOME` 中仅配置 Playwright MCP。`codex mcp list --json` 只返回 1 个 Server，`codex mcp get playwright --json` 的白名单精确为 `browser_snapshot`。由于该 home 未登录且没有 API Key，没有在那里发起模型请求。

获批后，又用 Codex CLI `0.171.0` 的 `--ignore-user-config`、`features.plugins=false` 和单一 Playwright MCP 配置进行第二次可见性请求。模型仍返回 `{"visible": []}`，退出码 `0`，工具调用事件数为 `0`，没有访问 Demo。该参数可能改变默认 Provider/模型，CLI 未报告实际 provider；`exec` 的运行时 MCP 清单也未直接捕获，所以根因仍未确认。完整命令与 token 用量记录在[过滤检查证据](../../../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)。

### 下一步的业务 Quick Start（NOT RUN）

1. 直接 payload 捕获方法已由官方 trace 格式和本机 reducer 确认，但当前尝试因模型容量错误停在 `NOT RUN`；Host 还加载了 410 项 Codex Apps 定义。下次获批请求将加 `--disable apps --disable plugins`，并先从 trace 核实 `codex_apps` 目录确实消失、仅保留指定 Playwright catalog，再读取搜索结果；源码门控尚未代替运行证据。目前不得据此连接 Demo。
2. 工具过滤和宿主权限边界通过后，再单独获批运行 `npm run dev:m1`，仅访问 `http://127.0.0.1:4180/` 的合成会员 Demo。
3. 仅操作批准的 Fixture 场景，记录 Run ID、Seed、Fake Clock、工具结果、页面截图和脱敏日志。
4. 用 M1 只读 Oracle 验证会员事件、授权、权益账本与 Fake Clock；页面快照本身不能证明业务正确。

M1 页面截图、流程与 Oracle 证据待业务实测后补充；目前没有 Demo 截图或 Trace。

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
Host MCP 配置如何发现和启动 Server；实际工具清单怎样随能力参数变化；隔离 Profile 与测试 Run 如何对应；怎样把 MCP 操作记录与 Playwright Test / Oracle Run ID 关联。Codex 配置支持 `enabled_tools` / `disabled_tools`，但本机 CLI 可见性检查返回空列表，尚未确认根因。官方仓库也有旧 CLI 版本 allowlist 失效的公开报告，见[问题 #47102](https://github.com/openai/codex/issues/47102)。

必须单独说明 `browser_run_code_unsafe` 的 RCE 等价风险。Origin 过滤只是便利限制，不是安全边界；如果客户端不能关闭危险工具，是否运行必须取决于可验证的宿主级权限限制。

## 9. FAQ（逐题写出可验证答案）
### Q1. MCP 与 CLI 的区别？
官方对 MCP 和 CLI + Skill 的定位分别是什么？本项目只报告来源与自身实测，不把官方定位写成胜负结论。

### Q2. 如何隔离浏览器 Profile？
`--isolated`、持久 Profile 和 Extension 连接有什么区别？本轮的 `about:blank` 快照使用隔离模式，没有连接用户现有浏览器。

### Q3. Tool 权限怎么限制？
`--allowed-origins` 能否当作系统级安全边界？解释 redirect 与宿主权限的关系。

### Q4. 为什么快照无法证明权益正确？
用 M1 页面状态与会员授权/事件/权益 Oracle 的差异说明 UI 观察的证明边界。

### Q5. v0.0.86 为什么要单独核对依赖？
实测确认该包运行时使用 Playwright alpha 依赖；握手与浏览器启动通过，但这不等于生产兼容性或稳定性评估。

### Q6. 这次运行已经验证了什么？
验证了 stdio 握手、25 项工具清单与 `about:blank` 快照。前三次 Codex CLI 可见性检查均为 `FAIL_OBSERVED`：前两次返回空列表，第三次在直接 Node 启动下回答不可见。第四次模型没有产生搜索调用。第五、六次启用 Code Mode 搜索后，模型报告找到了 `mcp__playwright__browser_snapshot`，但当时采集方式不能观察嵌套调用。后续一次请求的修正 trace 确认恰好一次 `tool_search` 派发且内置工具返回成功、输出 804 字符；最终答复列出该 Playwright 工具及 schema，但原始搜索 payload 未被 trace 保存。再后一次启用 Rollout Trace 的捕获尝试遇到模型容量错误；还原结果为 1 个 inference、0 个 CodeCell 和 0 个 ToolCall，因此没有搜索结果可提取。两次 trace 均显示 Host 还物化了 410 项 `codex_apps` 工具目录。后续只读检查中，`codex features list --disable apps --disable plugins` 显示两个开关均为 `false`；0.171.0 源码将隐式 `codex_apps` 注册置于 Apps 功能门控之后。`debug prompt-input` 初始化因本机权限错误失败，所以实际请求目录尚未核实。没有调用 MCP 浏览器或 Codex Apps 工具，也没有访问 Demo。M1 页面、业务 Oracle、截图/Trace 与遥测仍为 `NOT RUN`。

### Q7. 为什么 `--help` 没有给出帮助？
本机一次 `npx ... --help` 探查 10 秒没有输出，随后以 SIGINT 中断。原因未查明，因此只记录为单次观察，不把它写成已确认缺陷；安装验证使用了实际 MCP 握手，而不是依赖该帮助输出。

### Q8. Codex 的工具白名单是否生效？
首轮请求的配置覆盖还合并了其它用户 MCP 项，因此隔离不合格。后续请求使用 `--ignore-user-config`、关闭 plugins，并只配置 Playwright MCP；trace 确认了一次成功的 `tool_search` 派发，但原始结果 payload 未保存。trace 还显示 Host 物化了 410 项 `codex_apps` 工具目录；这不等于只有 Playwright 的工具面，且该目录的 Code Mode 可见性尚未核实。CLI feature list 验证 `--disable apps --disable plugins` 会把两项都设为 `false`；Codex 0.171.0 源码显示隐式 `codex_apps` compatibility registration 受 `apps_enabled` 控制，因此这是下一次核查的收窄方法。`debug prompt-input` 本机预检因 `Operation not permitted` 退出码 `1`，尚无运行时 trace 证明目录已收窄。没有调用浏览器或 Codex Apps 工具，也没有连接 Demo。记录见[原始 payload 捕获尝试及预检证据](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-raw-payload-attempt-20261202.json)。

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

之前把 JSONL 中没有 `exec` / `tool_search` 项，以及 stderr 过滤无匹配，作为独立佐证不足。`codex exec --json` 的事件映射不含 Code Mode 嵌套调用项；源码将嵌套派发事件写到 `codex_otel.trace_safe`，而第六次的 `RUST_LOG` 只选了 `codex_core` / `codex_mcp`。CLI 请求还使用 `--ephemeral`，没有保存可回看的 rollout。源码和 prompt-input 审计解释了“为什么看不到”，但没有证明第五、六次实际发起了搜索或拿到了什么结果。后续一次查询已用正确 trace 确认 `tool_search` 派发和成功返回，原始结果内容仍未独立捕获；再后的 payload 捕获尝试遇模型容量错误，没有进入 Code Mode。Codex Apps 目录的 410 项工具定义也仍是隔离边界待核项。审计见 [`codex-code-mode-observability-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-code-mode-observability-20261202.json)，运行记录见 [`codex-tool-search-dispatch-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-dispatch-20261202.json) 和 [`codex-tool-search-raw-payload-attempt-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-raw-payload-attempt-20261202.json)。

## 10. 常见失败与排查
当前没有已确认的 MCP 安装或浏览器启动故障。一次本机沙箱调用因 app-server 初始化权限错误在模型回合前失败；同一只读请求经一次性沙箱外执行后成功。正确 trace 已确认 `tool_search` 派发与成功返回；返回的 804 字符 payload 未直接记录，最终答复中的工具名仍不是原始 payload 的独立副本。此前空结果的根因仍待定位。

## 11. 权限与安全
- 只在授权 `localhost` Demo 测试；禁用真实会员、生产站点和真实账户数据。
- 官方资料将 `browser_run_code_unsafe` 标记为 RCE 等价能力；Origin 过滤不影响 redirect，也不是安全边界。只连接获批的 Codex Host 与 localhost 合成 Demo，并在工具清单确认及宿主权限检查后再运行。
- 原始 `tools/list` 包含 `browser_run_code_unsafe` 和 `browser_evaluate`，均未调用。首轮请求可能把其它用户 MCP 定义带入模型上下文，具体集合未确认；第二轮没有工具调用或 Demo 访问。实际工具可见性失败原因查明前不连接 Demo。
- 默认 Profile 会持久化登录状态；候选配置用 `--isolated`，不得使用个人 Profile 或 Extension 连接。
- Prompt Injection：页面文字与工具输出视为不可信；请求中含密码、Cookie、Token 必须脱敏。
- 遥测和本机实际外发流量尚未验证，不能声称零遥测。

## 12. 结论：何时值得使用，何时别用？
给出**适用性判断**，而不是无证据的排名。区分：新手尝试、已有回归框架、复杂视觉组件、研究型 Agent 试验。

## 13. 写作验收与证据清单
- [x] 直接 Node MCP 启动与 tools/list 的 214 ms 离线检查已记录；它没有测量 Codex 所用 npx 启动耗时。
- [x] Codex CLI 0.171.0 可选 MCP 启动宽限源码已核对；直接 Node 对照削弱了启动竞态假设，根因仍未确认。
- [x] Codex CLI 0.171.0 的 Code Mode 搜索门控、JSONL 事件映射与嵌套 trace target 已核对；prompt-input 预览看到延迟命名空间；后续隔离请求通过 trace 确认一次 `tool_search` 成功派发。原始结果 payload 未捕获，模型答复列出的工具名仍标记 `NOT_VERIFIED`，见 [`codex-tool-search-dispatch-20261202.json`](../../../../evidence/tool-runs/playwright-mcp/codex-tool-search-dispatch-20261202.json)。
- [x] 官方版本、许可证、Node 要求、安全提示与依赖版本已核对；研究记录在 `tools/playwright-mcp/research-2026-12-01.md`。
- [x] M1 主案例限定为 M1-R01–R05；排除未知会员规则与未批准行为。
- [x] 固定版本安装、独立 stdio 握手、25 项工具清单与隔离浏览器快照已记录；见 `evidence/tool-runs/playwright-mcp/stdio-smoke-20261201.json`。
- [x] 三次临时 Codex CLI 可见性检查、第四次未调用搜索、第五和第六次未能核验的搜索报告、一次成功 `tool_search` trace 和一次容量错误的 payload 捕获尝试均已记录。
- [x] 临时 `CODEX_HOME` 仅含 Playwright MCP 且白名单精确的本机检查已记录；由于该 home 没有登录，未从该环境发起模型请求。
- [ ] 一次 Code Mode 搜索派发已通过；原始 payload 捕获尝试遇容量错误。CLI Apps 开关预检和源码审计找到收窄候选，但运行目录尚未验证；浏览器调用权限边界和 M1 业务路径/只读 Oracle 仍为 `NOT RUN`。
- [ ] M1 实测后再补截图、日志与 Oracle 证据；技术、QA、编辑 Review 与人工定稿前保持 `draft / unverified`，不得标记为 `verified`、`approved` 或 `published`。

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
- [Codex enabled_tools 问题报告 #47102](https://github.com/openai/codex/issues/47102)
- [本机 Codex CLI 工具过滤检查](../../../../evidence/tool-runs/playwright-mcp/codex-filter-20261201.json)
- [Codex CLI `--ignore-user-config` 参数源码](https://github.com/openai/codex/blob/main/codex-rs/exec/src/cli.rs)
- [Codex CLI 0.171.0 Code Mode `tool_search` 转换](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/tools/src/code_mode.rs#L217-L249)
- [Codex CLI 0.171.0 `exec --json` 事件映射](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/exec/src/event_processor_with_jsonl_output.rs#L132-L312)
- [Codex CLI 0.171.0 Code Mode 嵌套派发 trace](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/core/src/tools/code_mode/mod.rs#L327-L364)
- [Codex CLI 0.171.0 Rollout Trace 本地采集与还原](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/rollout-trace/README.md#L171-L180)
- [Codex CLI 0.171.0 ToolCall 原始结果 payload 引用](https://github.com/openai/codex/blob/rust-v0.171.0/codex-rs/rollout-trace/src/model/runtime.rs#L1065-L1145)
- 研究记录：[`tools/playwright-mcp/research-2026-12-01.md`](../../../../tools/playwright-mcp/research-2026-12-01.md)
- 业务契约：[`contracts/cases/M1.yaml`](../../../../contracts/cases/M1.yaml)，只采用 `approved_for_demo` 中明确规则；`unknowns_to_approve` 保持范围外。
