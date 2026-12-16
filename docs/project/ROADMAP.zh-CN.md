# ai-ui-automation-explore 项目 Roadmap 与 MVP

## 当前进度快照（2026-12-16）

- **研究目标：** 按测试分析、代码生成、执行、断言、维护、失败诊断和受限探索组织研究。24 个工具按 Runner、CLI、MCP、SDK、Computer Use、Agent、诊断等实际角色评估，不要求统一运行时，也不要求全部深度集成。
- **P3 基线：** E1/M1/S1 确定性 Playwright 基线已有完整通过记录，历史运行及其范围见 [P3-A 评审](../../reports/P3_A_REVIEW.md)。本轮完整本地回归通过，见[门禁完善验证](../../reports/REVIEW_HARDENING_2026-12-16.zh-CN.md)。历史阶段记录见 [P3-B](../../reports/P3_B_REVIEW.zh-CN.md)和 [P3-C](../../reports/P3_C_REVIEW.zh-CN.md)。
- **P3-B 工程收口：** 已修复 JSON 扫描边界并对齐 24 项文章状态；测试产物与历史证据隔离，CI 仅导出固定清单、附件哈希及规则 Oracle 校验后的摘要。14 条规则与 MVP 验收状态见 [规则追踪](../quality/CASE_TRACEABILITY.zh-CN.md)和[验收矩阵](MVP_ACCEPTANCE.zh-CN.md)。本轮远端 CI 与人工验收尚未执行。
- **P3-C 实验基础：** 已实现实验协议、Schema、39 个候选，包含 18 个观察样本、14 个规则设计参照和 7 个诊断参照、指标与离线报告；候选仍待人工批准，业务故障未注入真实 Demo。离线报告已补充授权、预检、复现、预算和可比性门禁。现有工具运行和有限 Midscene 样本仍是单项实践，不构成跨工具对照。
- **P4-A 准备：** EXP-01 已提供三份候选任务包与独立 Oracle 确定性对照；人工、模型和故障检出组仍为 `NOT RUN`，见[实验记录](../../reports/experiments/EXP-01-test-generation.zh-CN.md)。
- **P4-C 准备：** 已验证五个隔离业务故障与五个 E1 UI 变体。人工与模型修复对照仍为 `NOT RUN`，见[EXP-02 报告](../../reports/experiments/EXP-02-test-maintenance.zh-CN.md)。
- **P4 研究：** 已有 E1 四次、M1-R02 一次 Midscene 视觉样本，以及多项工具的单次本地实践；其范围和限制分散记于工具目录与运行记录。实验重复性、负样本误报/漏报、成本及生命周期对照仍为 `NOT RUN` 或 `UNVERIFIED`。
- **内容：** 24 篇工具文章当前为 9 篇 `draft / unverified`、15 篇 `outline`。文章状态以 Frontmatter 为准；实验结果只推动对应草稿，不能自动批准或发布。
- **范围边界：** E1/M1/S1 的 14 条批准规则、独立 Oracle 和 P5 延后安排保持不变。生产并发、真实业务、未授权模型调用和 `unknowns_to_approve` 仍不在范围内。Computer Use 是否为 MVP 必需工具尚未更改。

## 历史进度快照（2026-12-04）

- **P2 Demo：** E1、M1、S1 已批准的规则均有本机合成实现与通过记录；详细结果见 [E1 生命周期评审](../reviews/P2-E1-R04-review.md)、[M1 实现评审](../reviews/P2-M1-review.md) 和 [S1 实现评审](../reviews/P2-S1-review.md)。M1 与 S1 各覆盖五条规则；S1 的 101 请求检查仅代表单进程内存服务，不是生产级并发或负载证明。
- **P3 基线：** P4 Midscene 实验后完整 `npm test` 通过：typecheck、29 项 unit、36 项 Playwright；Run ID、Seed 和结果哈希见[基线证据](../../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)。
- **P4 Midscene：** 已完成 E1 窄屏截图 4 次（最初 3 次与重新授权后的 1 次复测）及一次 M1-R02 视觉切片，业务状态分别由独立 Oracle 核对。此项走 Midscene SDK 路线，不是 Playwright MCP 的视觉评估；[P4 评审](../../reports/P4_B_REVIEW.zh-CN.md)与[运行记录索引](../../evidence/README.md)列出范围和限制。文章仍为 `draft / unverified`。
- **agent-browser 工具试跑：** 官方 0.45.0 CLI 在 E1/M1/S1 本机合成 Demo 完成了有界 UI 路径；独立 Oracle 核对 E1 报价/支付/取消与优惠券复用、M1 等级/授权/重放/到期，以及 S1 预约/释放/重试/完成。未调用模型。E1 相同幂等键、M1 延迟传播 SLA、S1 开售前拒绝/容量/并发与相同 key 重放、遥测捕获和 CI 仍未验证；详情见[汇总运行记录](../../evidence/tool-runs/agent-browser/agent-browser-run-20261204.md)。文章为 `draft / unverified`，此试跑不是视觉评估或跨工具对照。
- **Codex Browser Use / Computer Use：** 2026-12-04 官方产品边界与安装路径核查、文章精确大纲已完成；本机设置/权限和 M1-R02 均 `NOT RUN`。当前任务工具面板未暴露原生 `@Browser/@Computer` 操作入口，不以独立 CUA 插件冒充目标工具。详见[Research + Installation Verification](../../evidence/tool-runs/codex-computer-use/research-20261204.md)；本地试跑需原生入口可用并获人工批准。
- **依赖风险：** 仓库审计记录 16 项 HIGH、0 项 CRITICAL。官方 v1.19.0 源码锁仍解析出多项受公告影响的依赖；该记录没有确认漏洞代码可达或可利用，也没有应用 override。[依赖核查](../../evidence/tool-runs/playwright-mcp/p4-midscene-package-lifecycle-20261204.json)。
- **当前交付：** PR #6 目标为 `main`，截至本快照仍开放、尚未合并；head `3ebac41` 的两个 Actions workflow 共 4 个 `validate` / `playwright` checks 均通过。

**尚未完成：** P4 跨工具对照、其他案例/视口准确率与成本评估、Midscene 1.19.0 Demo 路由 E2E、AI Quick Start 的模型动作/断言，以及遥测和其他进程外发流量核验均为 `NOT RUN` 或 `UNVERIFIED`。后续任何模型或 Provider 调用都需单独授权；未授权前只推进可用现有证据完成的本地文档与静态核对。

| 阶段 | 实施内容 | 验收条件 |
|---|---|---|
| P0 | 仓库体检、工具/许可证/遥测核验、Demo 业务假设审查 | 人工批准 readiness、风险登记和版本锁定计划 |
| P1 | Case Contract / JSON Schema / Seed / Fake Clock / 只读 Oracle 设计 | 正反例 TDD；无权更改核心业务规则 |
| P2 | 三个独立、可重置的 Demo（E1/M1/S1） | 每个 Demo 关键规则有真实红绿重构证据；重置前后一致 |
| P3-A | 确定性 Playwright UI/API 基线 | 三案例批准路径自动化，Trace、独立业务断言和 CI 结果可复查 |
| P3-B | 工程收口、证据隔离、规则追踪和 MVP 验收对齐 | 静态门禁通过；测试运行不改写历史 Evidence；14 条规则可追踪 |
| P3-C | 实验协议、Schema、候选样本、指标和报告工具 | 离线校验与报告通过；正式样本批准和实测仍待完成 |
| P4-A | AI 辅助测试代码生成 | 与人工和确定性基线比较质量、时间、人工改动及 Oracle 完整度 |
| P4-B | AI 视觉断言 | 同数据、视口和真值比较 DOM/截图/AI，报告误报、漏报、成本和重复性 |
| P4-C | AI 辅助测试维护与修复 | 比较修复正确率、断言保留和业务缺陷掩盖风险 |
| P4-D | AI 操作可靠性 | 对照确定性基线，记录业务通过率、接管与成本 |
| P4-E | AI 失败诊断 | 比较根因正确率、证据引用与诊断时间 |
| P4-F | AI 测试分析与设计 | 对照批准规则评价覆盖、有效新增和无依据假设 |
| P4-G | 工具组合与 MVP 验收 | 完成依赖风险、CI 策略、证据与人工验收复核 |
| P5（MVP 后，延后） | 受限 Browser Agent 探索 PoC | MVP v0.1–v0.3 全部功能与验收完成后，另行批准运行时和目标；验证环境级权限、任务预算、独立复现与越权阻断 |
| P6（P5 后） | 三条技术路线对照研究 | 使用统一 Seed、Fake Clock 和评估指标；公开失败与不可比情形；未执行的路线标记 `NOT RUN` |
| P7 | 文章最终 Review 与发布 | 对已形成的文章完成官方资料核对、技术/QA/编辑三审和人工批准；写作从 P3 起随证据推进，不等到 P7 才开始 |

## 内容与工程并行

P0–P4 构成 MVP v0.1–v0.3 的实施阶段。**P5 是 MVP 完成后的可选 Agent 能力实验，在全部 MVP 功能和验收完成前不执行；它是 MVP 之后最后一个新的执行能力阶段。** 当前已完成的 OrbStack 隔离基础层仅作为可选实验记录，不等于 P5 已启动或完成，也不是后续 P5 的指定运行时。P6 是依赖 P5 结果的路线评估；如果 P5 未获批或未运行，C 路线保持 `NOT RUN`，不得宣称完成三路线对比。P7 是最终审查与发布门槛。MVP 阶段可以推进 A/B 草稿；C 路线草稿先保留，待 P5 实际执行后再补写。

## Demo 完成门禁

后续视觉、工具对比和探索性测试均以稳定的 E1/M1/S1 Demo 为目标环境。进入 P4 前，三个 Demo 中所有已批准且明确的规则都必须有可重置的 Seed/Run、对应 UI/API 路径、独立只读 Oracle 和可复核证据；完成这些行为后重新运行 P3 确定性基线。未获批准的 `unknowns_to_approve` 不因“完成 Demo”而自动补成业务规则，需先单独确认具体合成行为。当前 P4 本地 Mock 干跑只验证候选复核流程，不满足此门禁，也不算视觉评估。

| 项目阶段 | 同步推进的内容 |
|---|---|
| P3-A/P3-B | Playwright Test 实战、基线证据、证据治理与规则追踪 |
| P3-C/P4 | 按测试生成、维护、视觉断言、执行、诊断和测试设计推进实验；对应证据同步更新 canonical drafts |
| P5（MVP 完成后）受限 Agent 探索 | 在 MVP v0.1–v0.3 全部完成并单独获批后，才推进自主 Agent 路线文章和实际参与 PoC 的工具文章；运行时隔离方式按实际环境决定，不指定 OrbStack |
| P6（P5 后）三路线对照 | P5 实际证据产生后，再完善三案例科普与路线比较；未运行路线保留 `NOT RUN` |
| P7 最终审查 | 完成技术、QA、编辑 Review，等待人工定稿和发布批准 |

## MVP 范围

- **v0.1（准备）**：本包的项目文档、三案例业务契约和 Schema；P0 及工具研究准备。
- **v0.2（基础）**：可运行三个 Demo、确定性测试基线；先完成 Playwright Test、Playwright CLI、Playwright MCP、agent-browser 的可复现使用。
- **v0.3（进阶）**：ego-lite、Midscene、Computer Use 等视觉路线实验与验收。完成 v0.3 全部功能和验收后，MVP 才算完成；自主 Agent 的 P5 不属于 MVP，延后到 MVP 完成后单独启动。
- **v1.0（稳定研究方法）**：24 工具目录持续维护、主力工具实际教程、可复现实验与证据规则稳定。**不要求 24 个工具全部成为运行时依赖，也不强制全部深度集成。**

每个阶段均要求 TDD（RED→GREEN→REFACTOR）、实际命令/退出码、可定位证据和人工审批。未执行的工作必须标注 `NOT RUN`。详细 Epic 与 Prompt 见 `docs/lab/13-路线图与Codex任务拆分.md`、`prompts/lab/`。
