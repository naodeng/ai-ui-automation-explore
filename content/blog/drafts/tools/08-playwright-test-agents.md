---
title: "Playwright Test Agents：从测试计划到可审查的回归用例"
slug: "playwright-test-agents"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "Playwright Test Agents"
depth: "完整篇"
priority: "P1"
status: "draft"
reference_entry_checked_at: "2026-12-04"
source: "https://playwright.dev/docs/test-agents"
primary_case: "E1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# Playwright Test Agents：从测试计划到可审查的回归用例

> **写作状态：`draft`，单次隔离 E1 Agent 流程已运行，尚未完成工具级验证。** 官方资料、本机包版本与许可已核对；Planner、Generator 和 Healer 在本机合成 E1 Demo 上完成了有限实测。本文记录一次边界用例与一次独立过期定位器修复，不代表完整测试覆盖、稳定性验证或已可直接复制的 Quick Start。

## 0. 读完后能做什么

- 分辨 Playwright Test Runner 与由 LLM Host 驱动的三个 Agent：Planner、Generator、Healer。
- 追踪自然语言测试计划如何变成 Playwright 测试，以及哪些产物必须人工审查。
- 用独立报价和订单 Oracle 判断测试是否覆盖业务规则，而不是只看 Agent 是否报告通过。

## 1. 工具是什么

Playwright Test Agents 是随 Playwright 提供的三份 Agent 定义，由所选 AI Host 调用 Playwright MCP 工具：Planner 探索页面并输出 Markdown 计划，Generator 根据计划生成测试并现场检查定位器与断言，Healer 重跑失败测试并提出修复。它们与负责执行和断言的 Playwright Test Runner 分工不同；Agent 定义并不是独立托管服务或独立模型。官方版本历史从 Playwright 1.56 开始列出这三种 Agent，当前官方发行说明列出 1.65；本机仓库锁定并运行 `@playwright/test@1.65.1`，npm Registry 的 `playwright@latest` 为 `1.65.2`（核验日期 2026-12-04）。

## 2. 适用场景和边界

- **适合：** 有可重置应用、Seed 测试和明确需求时，辅助探索路径、整理测试计划、生成第一版 Playwright 用例。
- **不替代：** 业务契约、测试 Oracle、代码评审和确定性 CI。生成的选择器或断言可能不符合规则；Agent 报告通过不是业务正确的证明。
- **Healer 风险：** 官方文档说明它会重放失败步骤、检查页面、建议修补并重跑；它也可能把认为功能损坏的测试标为跳过。本机 1.65.1 生成的 Codex Healer 定义还允许修改断言和使用 `test.fixme()`。每次改动都要审阅 diff 和原始失败；不得为绿灯弱化预期结果。

### 本轮隔离实测（2026-12-05）

- 在 `/private/tmp/pw-agents-research-20261204` 生成并运行 Codex Agent 定义；使用 Codex `--trust` 与 `--sandbox workspace-write`。浏览器种子通过 Playwright route 只允许 `127.0.0.1:4179`，测试只访问本机 E1 合成 Demo。
- Planner 保存 E1-R01 C20 门槛计划，Generator 生成一条 99/100 边界候选测试。候选初次失败是测试期望问题：UI 将零折扣显示为 `− ¥0.00`，Oracle 返回分字段整数 cents。保留初始失败后，候选仅修正对应展示文本和 Oracle 字段映射；最终 `test_run` 为 1/1 PASS，`test_debug` 为 1/1 PASS。
- 独立只读 Oracle 结果：99 元 → 折扣 0、应付 99；100 元 → 折扣 20、应付 80。订单数 0，券仍为 `available`。
- Healer 另在单文件合成测试中修复了一个故意过期的标题定位器：初次 1/1 失败，定位器从 `订单确认` 改为页面实际标题 `确认订单`，重跑 1/1 PASS。没有改变业务断言。该结果只验证这一种定位器修复。
- 证据、原始失败和前后差异见 [`E1-R01 隔离运行记录`](../../../../evidence/tool-runs/playwright-test-agents/research-install-20261204.md)、[候选断言差异](../../../../evidence/tool-runs/playwright-test-agents/e1-r01-20261205/e1-r01-c20-boundary.diff)和[独立 Oracle 结果](../../../../evidence/tool-runs/playwright-test-agents/e1-r01-20261205/oracle-verification.md)。完整仓库套件未运行；候选未纳入正式回归测试；模型留存与遥测仍未核实。

## 3. 版本、许可和安装（核验于 2026-12-04）

- Playwright 官方发布历史已列出 v1.65；官方 npm Registry 当前 `playwright@latest` 为 `1.65.2`。仓库 `package-lock.json` 和本机 CLI 使用 `1.65.1`。本轮不升级依赖，以免改变现有 P3 确定性基线。
- 官方仓库许可证和已安装包元数据均为 Apache-2.0。包 manifest 要求 Node `>=20`；当前官方安装页建议 Node 22、24 或 26，并要求 macOS 14 或更高版本。本机为 macOS `27.2.1`、arm64、Node `26.14.0`、npm `11.21.3`。
- Agents 不是单独安装的 npm 包。官方命令是 `npx playwright init-agents --loop=codex`；升级 Playwright 后官方要求重新生成定义。命令会在仓库写入 Codex Agent 文件，属于 workspace 修改。
- **本地安装核验：** 仓库 `playwright --version` 与 `init-agents --help` 均退出 0。随后在 `/private/tmp/pw-agents-research-20261204` 调用仓库已安装的 1.65.1 CLI，`init-agents --loop=codex --config=playwright.config.ts --project=chromium` 退出 0，生成三个 `.codex/agents/*.toml` 和 `specs/README.md`。这是静态定义生成 smoke；没有安装/升级依赖、打开浏览器、运行 Agent 或调用模型。
- **安全观察：** 生成的 Healer 默认 `workspace-write`，并能使用 `browser_run_code_unsafe`、`test_run`、`test_debug` 等工具。Agent Host 的模型、数据留存与遥测没有在本轮核实；不声称这些行为关闭或数据留在本机。

研究记录和散列见 [`Research + Installation Verification`](../../../../evidence/tool-runs/playwright-test-agents/research-install-20261204.md)。

## 4. Quick Start 试跑范围

本轮启动命令为 `node scripts/start-e1-demo.mjs --test-mode`，监听 `127.0.0.1:4179`；用 `node scripts/reset-e1-run.mjs --case E1 --seed e1-threshold --test-mode` 建立独立 Run。随后在临时项目用本机 Playwright 1.65.1 CLI 生成 Codex 定义，由 Planner 保存计划、Generator 生成候选，再对单一测试文件运行 Playwright Test。最终通过本地只读 Oracle 核对报价值，未创建订单。

这是一次获批的隔离研究流程，不是完整的产品 Quick Start：Agent 文件和候选测试都留在临时目录，未加入仓库；全量套件、重复 Run、M1/S1 以及 Provider 数据留存和遥测均未验证。运行记录列出各 MCP 调用与结果。

## 5. 主案例：E1-R01｜C20 门槛边界

- **Given：** 独立合成 Run，Seed 为 `e1-threshold`，商品小计分别为 99 与 100；运费和税为 0。
- **When：** Agent 规划并生成页面测试，读取页面显示并查询只读报价 Oracle。
- **Then：** 99 不享受 C20 折扣、应付 99；100 才适用 20 折扣、应付 80。测试分别记录 Run ID、Seed、UI 和 Oracle 值。
- 实测 Run ID：`e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2`，Seed：`e1-threshold`。Oracle 独立确认 99 元无折扣、应付 99 元；100 元折扣 20 元、应付 80 元；订单数 0、优惠券仍可用。重复报价产生 11 条报价优惠账本事件，不是订单或券预留。
- 第一版候选失败记录已保留；最后通过的边界测试只覆盖这两个阈值，不覆盖其他优惠券或订单生命周期规则。E1-R02/R03/R04 的订单、幂等和券生命周期仍未运行。
- 不得让 Healer 修改 Demo、业务契约或 Oracle；如果测试失败，先判断真实规则回归还是生成用例错误。

## 6. 迁移到 M1 和 S1

- **M1：** Agent 可以整理 Gold→Silver 展示和旧会话权限流程；最终事实由 `membership_authorization`、`membership_events` 和 `entitlement_ledger` 核验。
- **S1：** Agent 可补齐开售前或售罄提示的 UI 检查；库存与订单账本必须单独断言。浏览器操作不能代替并发或负载测试。
- M1 与 S1 的 Playwright Test Agents 实测均为 **NOT RUN**。

## 7. 从生成用例到可维护回归

将 Agent 输出先当作候选代码：对照业务契约审查测试名称、前置 Seed、操作范围、定位器、断言和 Oracle 关联；运行差异审查；人工批准后才纳入正式测试目录。进入 CI 的是已审查、确定性的 Playwright 测试，而不是每次 CI 都重新调用 Planner/Generator/Healer。保留 Trace、截图、Run/Seed 和失败原始输出。

## 8. 进阶：计划追踪与 Healer 差异审查

- `specs/` 中每个场景应能映射到契约规则和生成的单条测试；缺少映射时标出未覆盖规则。
- 审查 Generator 的断言是否精确对应 E1-R01，而不是只断言按钮可点或页面没有报错。
- 审查 Healer diff 是否只更新过时定位器/等待条件；若变更金额、优惠结果、错误处理或删减断言，必须拒绝该补丁并独立复现。
- 将 Healer 的“测试通过”与“功能通过”分开记录；`test.fixme()` 或跳过仍代表未通过覆盖门禁。

## 9. FAQ（研究结论）

### Q1. Playwright Test Agents 会替我运行测试吗？

Agent Host 负责驱动 Agent，Generator 可现场检查生成步骤，Healer 会重放失败；确定性测试仍由 Playwright Test Runner 执行。Agent 执行不取代 CI 中的常规测试。

### Q2. Healer 修复后测试变绿就能合并吗？

不能。它可能改变断言或把测试跳过。本机 1.65.1 Codex Healer 定义明确允许更改断言与 `test.fixme()`；必须审查 diff、保留原失败并对照契约和 Oracle。

### Q3. 如何隔离业务数据？

在每条计划和测试中使用独立 E1 Run 与 Seed，只向本机合成页面操作；使用只读 Oracle 关联相同 Run。不要使用真实支付、真实优惠券或第三方账户。

### Q4. 可以把 Agents 放进 CI 吗？

CI 可运行已经人工审查、固定并可重复的 Playwright 测试。官方文档未要求在 CI 中再次运行这些 Agent；模型调用、数据留存和遥测取决于所选 Host/Provider，本轮未核实。

## 10. 常见失败与排查

- 初始化命令版本与项目锁文件不一致：先用项目本地 CLI 检查版本，不要让 `npx` 临时下载另一版定义。
- Planner 找不到正确初始状态：核对 Seed 测试、project 和配置文件，再检查 Demo 是否已启动。
- Generator 输出无法运行：保留原文件和日志，人工判断是定位器、等待、Fixture 还是应用缺陷；不可直接交给 Healer 扩大修改。
- Healer 静音测试：检查是否改成跳过、`fixme` 或更弱断言；以原始失败和业务 Oracle 判定，不以 Agent 的结论判定。
- 以上 Agent 行为本轮没有在 E1 上复现，故均为排查建议，不是已验证故障。

## 11. 权限与安全

这套 Agent 定义通过本机 Playwright MCP Server 暴露浏览器和测试工具；生成文件中的 Healer 有 workspace 写权限，部分 Agent 可调用页面 JavaScript。只在临时工作区和合成 Demo 运行，限制 Host 文件写入和浏览器外联；不要把“只允许 localhost”的提示词当作系统网络边界。实际 Host/Provider 数据处理和遥测为 **UNVERIFIED**。

## 12. 结论

Playwright Test Agents 的价值是把探索、计划和初版测试连接起来。它们不能代替确定性 Runner、业务 Oracle 和代码评审。本轮验证了本机 1.65.1 Codex 定义、单条 E1-R01 边界候选及一项 Healer 定位器修复；证据支持本文进入 `draft`，不支持声称完整工具、跨 Run 稳定性或 CI 集成已验证。

## 13. 写作验收与证据清单

- [x] 官方 Agents、Release Notes、安装要求和许可证已核对（2026-12-04）。
- [x] 本机 1.65.1 CLI 版本、帮助和隔离目录的 `init-agents --loop=codex` 生成通过。
- [x] 检查生成的三份 Codex 定义，记录 Healer 写权限、断言改写和跳过风险。
- [x] 在临时项目运行 Planner、Generator 与单条 E1-R01 边界用例；保留初始失败、最终测试和候选差异。
- [x] 独立读取 E1 Oracle，并运行一次隔离的 Healer 过期定位器修复练习。
- [ ] 完整测试套件、重复 Run、M1/S1、CI 集成及 Provider 留存/遥测仍未验证；候选在人工审查前不进入正式测试目录。

## 参考

- [Playwright Test Agents](https://playwright.dev/docs/test-agents)
- [Playwright Release Notes](https://playwright.dev/docs/release-notes)
- [Playwright 安装与系统要求](https://playwright.dev/docs/intro)
- [Playwright npm Registry](https://registry.npmjs.org/playwright/latest)
- [Playwright LICENSE](https://github.com/microsoft/playwright/blob/main/LICENSE)
- 业务契约：[contracts/cases/E1.yaml](../../../../contracts/cases/E1.yaml)
