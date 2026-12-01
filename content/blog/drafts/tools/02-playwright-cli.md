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

> **写作状态：`draft / unverified`，未完成技术、QA 与编辑 Review。** 已核对官方版本信息，并在本地 E1 合成 Demo 实测 99/100 金额边界、截图、CLI 网络响应与只读 Oracle 对照。文章目前只记录这一条路径，不代表工具完整能力或自主探索效果。适合读者、预计篇幅由「完整篇」控制。

## 0. 本篇读完能做什么
- 认识 `Playwright CLI + Skill` 在 **UI 自动化、AI 辅助测试和探索性测试** 中的真实位置。
- 在授权的本地 Demo 完成一个可复现测试任务，保存清晰证据。
- 判断该工具能够独立执行什么、必须结合 Playwright/API/人工验证什么。

## 1. 工具是什么，为什么 QA 应该了解？
- **一句话差异点：** 用短 CLI 命令观察、操作网页，再沉淀为可维护的 Playwright Test。
- 类型：Agent 浏览器执行；文章深度：完整篇；建议写作排期：P0。
- 目标读者：已有 Playwright/编码基础或准备建设 UI 回归的 QA。
- 与基础 Playwright Test 的关系：解释是执行工具、SDK、Agent、诊断器、评估环境还是托管基础设施，明确是否能够产出**可重复、可断言、可集成 CI 的测试**。

## 2. 适用场景与不能替代什么
- 推荐：用短 CLI 命令观察、操作网页，再沉淀为可维护的 Playwright Test。
- **能力边界：** CLI 操作成功不等于建立了可重复执行的回归测试。
- 明确区分：操作执行成功、业务断言成立、安全合规通过、回归持续稳定四种不同结论。

## 3. 下载安装与环境准备

### 首轮官方与本机核验（2026-12-01）
- 官方独立包 `@playwright/cli` 最新稳定版为 `0.1.25`，许可证 `Apache-2.0`，要求 Node.js `>=20`。
- 本仓库已有 Playwright `1.65.1`。官方 README 支持本地 `npx playwright cli`，最低 Playwright `1.59`；本机已实测 `npx --no-install playwright --version` 输出 `Version 1.65.1`，`npx --no-install playwright cli --help` 与截图/下拉菜单命令帮助均退出码 0。
- 本机运行时 Node.js `v26.13.1`、npm `11.20.0`。本轮没有安装独立 npm 包或 Agent Skill；已用 bundled headless Chromium 启动本地 E1 Demo。
- 遥测状态 `UNVERIFIED`。官方发布记录提到独立包存在更新检查，但未找到完整的使用遥测声明；不能据此声称 CLI 完全不联网。
- 安全边界：默认 headless、会话内存态；CLI 也支持 `eval` 和任意 Playwright 代码。页面内容视为不可信，域名 allowlist 只是便利性限制，不是系统边界。

本机研究记录、命令和下一步方案见[工具研究页](../../../../tools/playwright-cli/README.md)。

### 安装决策
- 在现有仓库里优先用 `npx --no-install playwright cli`，复用已安装且锁定的 Playwright，不做全局安装或依赖变更。
- `playwright-cli install --skills` **NOT RUN**；本轮不向 `.agents/skills`、`.claude/skills` 或用户目录写入文件。
- 已按批准方案完成本机 E1 Quick Start；只用可重置 Demo 和非持久会话。工具研究页记录实际命令、Run ID、退出码和证据。

## 4. 第一个可复现的 Quick Start
- **本机实测：PASS**，Playwright CLI 1.65.1、bundled headless Chromium；Run ID `e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71`。
- 在仓库根目录启动合成 Demo：

  ```bash
  node scripts/start-e1-demo.mjs --test-mode
  ```

- 另开终端执行下面的浏览器操作。实际 Run 使用了唯一 ID 和非持久 `pwcli-...` 会话；这里缩短 session 名称以便阅读：

  ```bash
  npx --no-install playwright cli -s=e1-smoke open "http://127.0.0.1:4179/?run_id=<run_id>"
  npx --no-install playwright cli -s=e1-smoke snapshot --filename=e1-100.md
  npx --no-install playwright cli -s=e1-smoke screenshot --filename=e1-100.png
  npx --no-install playwright cli -s=e1-smoke select "#cart-scenario" E1-99
  npx --no-install playwright cli -s=e1-smoke snapshot --filename=e1-99.md
  npx --no-install playwright cli -s=e1-smoke screenshot --filename=e1-99.png
  npx --no-install playwright cli -s=e1-smoke requests --filter /api/checkout/quote
  npx --no-install playwright cli -s=e1-smoke response-body 4 > e1-100-quote.json
  npx --no-install playwright cli -s=e1-smoke response-body 7 > e1-99-quote.json
  npx --no-install playwright cli -s=e1-smoke console error
  npx --no-install playwright cli -s=e1-smoke close
  ```

  `requests` 显示报价请求编号与 HTTP 状态；要读取并保存报价 JSON 和 `quote_id`，还需执行 `response-body <编号>` 并重定向到文件。本次两个请求编号是 4 和 7，均返回 HTTP 201；新 Run 应以 `requests` 输出的编号为准。

- 清理：CLI 会话关闭后，在启动 Demo 的终端按 `Ctrl+C` 停止服务。启动脚本会在服务退出时删除本次令牌文件；进程内 Run 状态随服务结束而清空。

- 把浏览器响应里的 `run_id + quote_id` 传给本机只读 Oracle：

  ```bash
  curl --get --data-urlencode "run_id=<run_id>" \
    --data-urlencode "seed_id=e1-threshold" \
    --data-urlencode "user_id=user_e1" \
    --data-urlencode "quote_id=<quote_id>" \
    http://127.0.0.1:4179/__test/oracle/checkout
  ```

  ```mermaid
  flowchart LR
    A[打开本地页面和唯一 Run] --> B[读取 UI 金额]
    B --> C[CLI 获取报价响应和 quote_id]
    C --> D[本机只读 Oracle 按 Run 与 quote_id 查询]
    D --> E[截图、响应和账本金额核对]
  ```

- 实测结果：

  | 购物车 | UI 显示 | Oracle（小计 / 优惠 / 应付，分） | quote_id | 结果 |
  |---|---|---|---|---|
  | ¥100 | C20 已应用；应付 ¥80 | 10000 / 2000 / 8000 | `d60ce6eb-b8eb-41b0-850e-de005b0e15d7` | PASS |
  | ¥99 | 未达到门槛；应付 ¥99 | 9900 / 0 / 9900 | `55ea2b6f-9c52-49fe-89ec-141826fbcd0a` | PASS |

- 实际截图和页面快照保存在 [`evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/`](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/)。只用了合成 Run，没有创建订单、触发模拟支付、访问外部站点或把截图发送给视觉模型/外部评测服务；证据作为合成文件随项目版本存档。

  ![¥100 购物车的 C20 报价结果](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/100.png)

  ![¥99 购物车未达到优惠门槛](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/99.png)

- 首轮发现页面没有 favicon 声明，浏览器访问 `/favicon.ico` 得到 404。已增加本地空图标声明，并补充回归检查；修复后 CLI 控制台为 0 errors。第一次失败和修复后成功的证据见[首次失败 Run](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-f2487b83-cea0-4c06-9999-2bd85c3644c3/)及[通过的 Run](../../../../evidence/tool-runs/playwright-cli/e1-pwcli-a6e388ef-41a4-4dbe-b6bc-e7f5eac36a71/)。

## 5. 主案例：E1｜电商优惠券与下单
- 示例业务规则：Demo：购物车小计达到 100 元时 C20 抵扣 20 元；99 元不得享受优惠；相同幂等键不能创建多个有效订单。
- **风险假设：** 金额漂移、重复下单、优惠券状态不一致。
- **本次 CLI 覆盖：** 仅运行 E1-R01 的 99/100 报价边界与 UI/Oracle 对照。E1-R02（订单金额一致）、E1-R03（幂等订单）和 E1-R04（优惠券生命周期）均为 **NOT RUN in the CLI smoke**；仓库的确定性 Playwright Test 回归通过，不代表这些路径已由 CLI 实测。
- 测试动作（根据该工具实际能力删减）：
  1. **已运行：** 在 99 元与 100 元边界切换购物车金额并检查 UI 与报价 API 一致。
  2. **NOT RUN：** 修改数量、刷新或返回购物车后重新计算。
  3. **NOT RUN：** 重复提交订单并读取只读订单账本验证幂等行为。
- 独立验证：`checkout_quote + order_ledger + coupon_ledger`。
- 安全限制：禁止真实支付、真实发货和生产券核销。
- 输出：操作日志 / 截图 / 测试断言 / 后端只读证据 / 可复现步骤；不支持的证据标记为「需用其他工具补齐」。

## 6. 另两个案例：适用性迁移
- **M1 会员等级升级与降级 — NOT RUN with this CLI**：未来可用测试事件将银卡升级为金卡，并检查展示；关键结论须由 `membership_authorization + membership_events + entitlement_ledger + fake_clock` 验证。
- **S1 商品秒杀 — NOT RUN with this CLI**：未来可检查开售前/开售瞬间/售罄后的界面；关键结论须由 `campaign_clock + flashsale_ledger + user_order_ledger` 验证。队列行为仍不在已批准规则内。


## 7. 从一次探索到持续 UI 自动化
- [ ] 将可重复步骤转换为明确的测试名称、前置条件、固定测试数据、稳定定位器和断言。
- [ ] 用 Playwright Test / 对应 Runner 把业务 Oracle 纳入断言，不依赖仅凭截图的模型判断。
- [ ] 明确哪些步骤是 LLM 推理，哪些步骤应使用确定性代码；至少重复执行三轮验证稳定性。
- [ ] 建立 Trace、Screenshot、Network 和 Report 的最小证据集；敏感字段脱敏。
- [ ] 在 CI 中使用环境隔离、失败证据保留和阻断/非阻断门禁。

## 8. 进阶：针对本工具必须展开的能力
会话隔离与状态重置、Trace、从探索日志转换为测试代码均为 **NOT RUN**；需要后续实验再补实际命令和证据。

## 9. FAQ（逐题写出可验证答案）
### Q1. 怎么保存证据？
本机试验用 `snapshot --filename=...` 保存语义快照、`screenshot --filename=...` 保存 PNG、`requests` 查看请求状态，再用 `response-body <编号> > quote.json` 保存响应 JSON。页面截图不能替代报价账本；本案例再以 `run_id + quote_id` 查询只读 Oracle。当前试验只验证了本地文件保存，CI 产物归档方式仍待核验。

### Q2. 如果启动时控制台出现 `/favicon.ico` 的 404 怎么办？
首轮 CLI 运行报告 1 条错误。原因是页面没有声明 favicon，Chromium 会请求默认路径，而 E1 Demo 没有该路由。页面加入 `<link rel="icon" href="data:," />` 后，UI 回归先按原状失败、修复后通过；CLI 复跑的控制台显示 0 errors。证据见首次失败 Run 和修复后的 Run 记录。这个修复只消除了演示页的浏览器噪音，不改变优惠券业务逻辑。

### Q3. 为什么 `requests` 没有显示报价 JSON？
`requests` 只列请求编号、URL 和 HTTP 状态。先用 `request <编号>` 查看请求元数据，再按提示执行 `response-body <编号>`；本次保存 100 元与 99 元的响应分别使用 `response-body 4` 和 `response-body 7`。重新运行时要以当前会话的请求编号为准。

### Q4. CLI 和 MCP 怎么选？
待依据本版本官方文档和实际对照补充；本次没有测 Playwright MCP。

### Q5. 如何避免录入真实账号？
本次只使用无账号的本地合成 E1 Demo。CLI 认证配置、真实账号隔离方式尚未验证。

### Q6. 可否 CI 运行？
NOT RUN。当前证据只覆盖本机 headless 会话，不代表 CI 安装、并发或产物归档行为。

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
- [x] 官方版本/命令/兼容矩阵已核对，标注核对日期与固定版本。
- [x] Quick Start 本机复现成功，包含命令、截图、网络响应与 Oracle 日志。
- [x] 主案例已有 99/100 状态与对应业务 Oracle；其它场景仍标记未实测。
- [ ] 3 条 FAQ 已基于本次实测回答；至少 1 个进阶用例仍为 NOT RUN，避免夸大工具自主发现 Bug 的能力。
- [x] 状态为 `draft / unverified`；Technical、QA、Editorial Review 与人工批准尚未完成。

## 参考
- [Playwright CLI 官方 README](https://github.com/microsoft/playwright-cli)
- [Playwright CLI Releases](https://github.com/microsoft/playwright-cli/releases)
- [`@playwright/cli` package.json](https://github.com/microsoft/playwright-cli/blob/main/package.json)
- 业务契约：`content/blog/cases/E1-电商优惠券与下单.md`（本案例只依据 `contracts/cases/E1.yaml` 已批准的明确合成规则；未决项不推断）。
