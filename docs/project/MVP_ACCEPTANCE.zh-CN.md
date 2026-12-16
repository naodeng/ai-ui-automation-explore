# MVP 验收与 DoD

## 判定方式

本表记录 2026-12-16 本地工作树的证据。**已实现**表示代码或文档存在；**已验证**表示列出的检查实际执行并有结果；**已验收**需要人工对范围、结果和风险签核。三者分别判定。当前没有本轮 MVP 人工签核，任何一项本地 `PASS` 都不自动代表发布批准。

`PASS`、`FAIL`、`NOT RUN`、`BLOCKED`、`SKIPPED` 与 `UNVERIFIED` 分别表示通过、失败、未执行、被依赖阻断、明确跳过与证据不足。历史运行只证明其当时的环境和范围。

## v0.1：准备

| 验收项与标准 | 实现 | 验证 | 验收 | 依据、缺口与后续 |
|---|---|---|---|---|
| 项目目标、边界、三案例契约和工具目录齐全 | 已实现 | 本地静态 PASS | 待签核 | [章程](PROJECT_CHARTER.zh-CN.md)、[契约](../../contracts/cases/)、[工具目录](../../data/tool-catalog.json)；发布范围由 Task 18 复核 |
| 正反例通过 Schema 检查；缺陷确认有独立证据和人工批准 | 已实现 | 本地 Python 76 项 PASS | 待签核 | [P1 评审](../reviews/P1-contract-review.md)、[门禁](../quality/QUALITY_GATES.zh-CN.md)；新增实验 Schema 由 Tasks 7、10 验证 |
| 仅实现批准规则，未批准事项保持待澄清 | 已实现 | 本地静态及案例回归 PASS | 待签核 | [规则追踪](../quality/CASE_TRACEABILITY.zh-CN.md)；Task 18 汇总范围 |

## v0.2：基础

| 验收项与标准 | 实现 | 验证 | 验收 | 依据、缺口与后续 |
|---|---|---|---|---|
| E1：99/100 边界、报价与订单一致、幂等、券预留/支付/取消账本 | 已实现 | 本地 PASS | 待签核 | [规则追踪](../quality/CASE_TRACEABILITY.zh-CN.md)、[P2 E1](../reviews/P2-E1-R04-review.zh-CN.md)；运费税费规则未批准 |
| M1：升降级、旧会话撤权、历史券到期、重复与旧事件、模拟 UI 同步 | 已实现 | 本地 PASS | 待签核 | [P2 M1](../reviews/P2-M1-review.md)；仅即时同步，真实延迟未验证 |
| S1：开售边界、限购、幂等、库存守恒、取消与超时释放 | 已实现 | 本地 PASS | 待签核 | [P2 S1](../reviews/P2-S1-review.md)；101 请求限于已批准的单进程服务检查，跨进程和生产负载未验证 |
| 固定 Seed、Fake Clock、独立 Run、可重置；UI/API/账本独立核对 | 已实现 | 本地 PASS | 待签核 | [规则追踪](../quality/CASE_TRACEABILITY.zh-CN.md)、[P3-B 评审](../../reports/P3_B_REVIEW.zh-CN.md)；本轮本地回归通过，当前工作树未提交 |
| Playwright Test 基线无顺序依赖，运行产物不改写历史证据 | 已实现 | 本地 PASS | 待签核 | [P3-B 评审](../../reports/P3_B_REVIEW.zh-CN.md)；远端 CI 尚未对本轮修改运行 |
| Playwright CLI、Playwright MCP、agent-browser 有可复现的本地使用记录及边界 | 部分实现 | 各工具按已有记录判定 | 待签核 | [工具证据](../../evidence/README.md)、[工具目录](../../tools/README.md)；单次试跑不代表跨工具对照，Task 17–18 复核缺口 |

## v0.3：进阶

| 验收项与标准 | 实现 | 验证 | 验收 | 依据、缺口与后续 |
|---|---|---|---|---|
| ego-lite 等视觉路线有可重置任务、独立真值和可复核运行 | 待补齐 | 按单项记录；完整比较 NOT RUN | 待签核 | [工具目录](../../tools/README.md)；Tasks 6–10、13、17 |
| Midscene 对同一数据比较 DOM、截图与 AI，包含正负样本、重复性和成本 | 部分实现 | E1 四次及 M1-R02 一次历史观察；完整评估 NOT RUN | 待签核 | [P4-B 评审](../../reports/P4_B_REVIEW.zh-CN.md)；样本不足以计算准确率，Tasks 9、13 |
| Computer Use 的本地权限与合成任务实测，范围与数据流可复核 | 待补齐 | NOT RUN | 待签核 | [研究与安装核查](../../evidence/tool-runs/codex-computer-use/research-20261204.md)；原生入口和运行批准待确认，Tasks 17–18 |
| 代码生成、维护、执行、诊断与测试设计有人工基线、失败和独立复核 | 待实现 | NOT RUN | 待签核 | Tasks 11–16；真实模型调用须单独授权 |
| 实验协议、故障样本、指标和报告能离线复现 | 已实现 | 离线 PASS；39 个候选待批准 | 待签核 | [P3-C 评审](../../reports/P3_C_REVIEW.zh-CN.md)、[本轮门禁验证](../../reports/REVIEW_HARDENING_2026-12-16.zh-CN.md)；Tasks 6–10，真实实验由 Tasks 11–16 执行 |

Computer Use 是否可以从必需项改为可选项尚待范围决策；决定前保留现行 v0.3 范围。v0.1–v0.3 全部功能和人工验收完成后，才可单独批准 P5；P5 不属于 MVP。

## 内容与发布

| 验收项与标准 | 当前状态 | 依据、缺口与后续 |
|---|---|---|
| 主力工具有准确版本、安装/Quick Start、排错与许可核查 | 部分实现；UNVERIFIED | [文章流程](../content/BLOG_WORKFLOW.zh-CN.md)；逐工具实测及官方资料复核由 Tasks 17–18 完成 |
| 主案例完整，另外两案例适用边界、FAQ、CI 和安全限制清楚 | 部分实现；UNVERIFIED | 24 篇工具文章中 9 篇 draft、15 篇 outline；随实验推进，Task 18 汇总 |
| 技术、QA、编辑审查及人工批准后手动发布 | 待验收；NOT RUN | Task 18 整理候选稿，P7 审查与批准；当前未获发布批准 |

所有运行记录只证明对应环境。完整阶段与依赖见 [Roadmap](ROADMAP.zh-CN.md)；本轮工程证据见[门禁完善验证](../../reports/REVIEW_HARDENING_2026-12-16.zh-CN.md)。
