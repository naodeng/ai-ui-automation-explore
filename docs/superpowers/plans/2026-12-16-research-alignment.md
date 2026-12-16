# AI UI Automation Explore 研究方向调整实施计划

> **执行方式：** 在当前 `develop` 分支按 Task 顺序实施。遵循仓库 TDD 与验证要求。每个 Task 留下可复核的命令、结果和证据。此计划不授权提交、推送、发布、外部模型调用或修改未批准的业务规则。

**目标：** 将项目从分散的工具实践推进为一套可重复的 AI 辅助 UI 自动化研究流程，能够测量质量、效率、维护成本、误报、风险和适用范围。

**实施方式：** 保留 E1/M1/S1、14 条已批准规则、Seed/Fake Clock、只读 Oracle、Playwright 确定性基线、A/B/C 技术路线和 24 个工具目录。先完成工程收口，再建设实验协议与数据，随后依次验证代码生成、测试维护、视觉判断及其他 QA 生命周期任务。每项实验沿用各工具自己的接入方式，不新建通用 Agent 或统一执行引擎。

**技术栈：** Node.js、TypeScript、Playwright Test、Python、JSON Schema、Yaml。只有出现真实需求时才增加依赖。

**依据：** `AGENTS.md`、`00_START_HERE.md`、`PRODUCT.zh-CN.md`、`docs/project/PROJECT_CHARTER.zh-CN.md`、`docs/project/ROADMAP.zh-CN.md`、`docs/project/MVP_ACCEPTANCE.zh-CN.md`、`docs/architecture/REPOSITORY_BOUNDARIES.zh-CN.md`、`docs/quality/QUALITY_GATES.zh-CN.md`、`contracts/cases/E1.yaml`、`contracts/cases/M1.yaml`、`contracts/cases/S1.yaml`。

## 全局约束

- 仅针对本地、可重置的合成 Demo，不访问生产系统、真实账号、真实支付或未批准的外部服务。
- 不更改 `unknowns_to_approve` 中的业务行为；新增样本不得暗中变成业务规则。
- 每项业务结论由独立 Oracle、账本或其他预先定义真值核对，AI 输出只作为待审核结果。
- 运行记录与历史证据分开保存。`evidence/` 中的已审核记录不得被普通测试覆盖。
- 真实模型、Provider、Browser Use 或 Computer Use 调用必须已有对应授权；没有执行的步骤标为 `NOT RUN`。
- 文章仍按 `outline → draft → verified → approved → published` 管理；没有证据或人工签核时不升级到 `verified` 及之后的状态。
- 保留 `develop` 作为唯一开发分支。此次不创建工作树，不提交、不推送、不发布。
- MVP 工具必需范围沿用当前文档。是否把具体 Computer Use 工具改为可选能力验证属于范围决策，本计划不自行变更。
- 新增实验故障只在独立夹具或副本中体现。若必须修改 Demo 业务行为，先停在该 Task 并取得具体规则批准。

## 复核重点

- 工具目录或依赖目录中的 JSON 是否被错误纳入项目自有文件校验。Task 1 用临时项目树测试忽略第三方目录且继续检查仓库文件。
- 测试执行是否改写 `evidence/` 中的旧记录。Task 3 用文件哈希核对运行前后是否一致。
- 实验是否把工具操作成功误当成业务正确。Task 6–10 要求每条指标能够追溯到独立真值。
- 故障样本是否引入未批准规则或污染正常 Demo。Task 9 仅建立隔离样本，变更业务契约须先获批。
- AI 修复是否删除、跳过或弱化断言来制造通过。Task 12 将业务缺陷保留能力列为阻断条件。

## 当前核对基线（2026-12-16）

- 工作分支是 `develop`，工作树存在 22 个已修改文件与 11 个未跟踪路径。所有既有修改和新增研究证据都属于用户工作，实施时保留并先读相关 diff。
- 当前 Catalog 中 24 个条目对应 24 篇文章，文章状态为 9 个 `draft`、15 个 `outline`。`agent-browser` 与 `ego-lite` 两项与 Catalog 不一致，其余状态匹配。
- `scripts/validate_project.py` 使用 `ROOT.rglob('*.json')` 扫描项目，已知会把 `node_modules` 下的第三方 `tsconfig.json` 当成项目文件。此项作为 Task 1 的明确复现目标。
- 一些 Playwright API/UI 测试直接写入已跟踪的 `evidence/` 路径。Task 3 先盘点所有写入点，再逐步迁移。
- 当前工具资料和文章里已有的单次运行、模型运行、对照实验需区分。已有实验不得仅因格式更新而被算作新协议下的重复样本。
- 上一轮在临时副本完成的确定性基线为 29 项 Node 单测及 36 项 Playwright 测试通过。本轮开始前没有重新运行全套回归，实施后的结果以本轮新日志为准。

## 阶段与依赖

```text
P3-B 工程收口       Task 1–5
        ↓
P3-C 实验基础       Task 6–10
        ↓
P4-A 代码生成       Task 11
P4-C 测试维护       Task 12
P4-B 视觉断言       Task 13
        ↓
P4-D 执行可靠性     Task 14
P4-E 失败诊断       Task 15
P4-F 测试设计       Task 16
        ↓
P4-G 工具组合、CI 与 MVP 验收   Task 17–18
        ↓
P5 Agent（MVP 后且单独批准） → P6 综合比较 → P7 评审发布   Task 19
```

## 任务清单

### Task 1：修复项目静态校验与文章状态

**优先级：** P0

**依赖：** 无

**预计改动：** `scripts/validate_project.py`、`tests/test_structure.py`、新增 `tests/test_validate_project.py`、`data/tool-catalog.json`。

- [x] 先为 JSON 扫描函数编写失败测试，覆盖 `node_modules` 下非法 JSON 被忽略、项目维护 JSON 仍被检查。
- [x] 将扫描边界收敛到项目文件，并排除生成目录、依赖目录、Git 元数据和只读归档。
- [x] 将校验器执行入口置于 `main()`，以便单测安全导入 JSON 扫描逻辑。
- [x] 修正 `agent-browser`、`ego-lite` 与 Frontmatter 一致的 Catalog 状态。
- [x] 增加对 24 个 Catalog 状态与文章 Frontmatter 完全一致的结构检查。
- [x] 运行项目校验及 Python 单测，记录实际失败和通过数。

**验收：** 依赖安装状态不影响静态校验；项目自有非法 JSON 仍失败；Catalog/Frontmatter 24 项一致；无规则被删除或放宽。

### Task 2：更新项目目标、状态与 Roadmap

**优先级：** P0

**依赖：** Task 1

**文件：** `PRODUCT.md`、`PRODUCT.zh-CN.md`、`README.md`、`README.zh-CN.md`、`00_START_HERE.md`、`AGENTS.md`、`AGENTS.zh-CN.md`、`data/tool-catalog.json`、`tools/README.md`、`content/blog/drafts/README.md`、`docs/content/BLOG_WORKFLOW.zh-CN.md`、`docs/project/PROJECT_CHARTER.zh-CN.md`、`docs/project/ROADMAP.zh-CN.md`。

- [x] 以 QA 生命周期研究为目标，统一更新项目定位与阶段顺序。
- [x] 同步工具角色：Runner、CLI、MCP、SDK、Computer Use、Agent、诊断、基准环境，避免按工具名推断能力。
- [x] 记录真实进度并区分资料核查、安装验证、确定性运行、AI 运行、横向对照。
- [x] 将工具文章当前统计同步为 9 篇 draft、15 篇 outline，若实施时状态已变则重新从 Frontmatter 汇总。
- [x] 标注工程修复、实验评估、MVP 验收和未完成项之间的关系。
- [x] 对中英文项目入口同步事实、链接、顺序和状态。

**验收：** 全仓项目入口不再陈述互相矛盾的数量或阶段；历史状态有日期与证据路径；不提前宣称对照结论。

### Task 3：隔离运行产物与已审核证据

**优先级：** P0

**依赖：** Task 1

**文件：** `tests/e1/`、`tests/m1/`、`tests/s1/`、`tests/support/`、`scripts/playwright-evidence.mjs`、各 Playwright 配置、`.gitignore`、`.github/workflows/static-checks.yml`、`evidence/README.md`、新增或调整 `tests/unit/`。

- [x] 盘点所有直接写入 `evidence/` 的截图、JSON、Trace 与运行记录。
- [x] 增加回归检查，证明运行测试不会覆盖已跟踪的历史证据。
- [x] Playwright 用例使用 `testInfo.outputPath()`、附件或现有 Evidence Reporter 写入 `test-results/`。
- [x] 保留通过人工审核、需要长期引用的文件在 `evidence/`，迁移时不删除旧证据并修复引用。
- [x] 确认 CI 上传范围、保留期限与敏感信息检查；只导出经过字段校验的摘要，原始 Trace 和 HTML 不上传。
- [x] 连续运行两轮确定性回归，比较旧证据哈希及 Git 状态。

**验收：** 两轮产物互相隔离；已跟踪证据哈希不变；失败时仍能找到截图、Trace 和 Run Manifest；旧链接仍有效。

### Task 4：建立案例规则追踪矩阵

**优先级：** P0

**依赖：** Task 3

**新增：** `docs/quality/CASE_TRACEABILITY.zh-CN.md`。

- [x] 覆盖 E1-R01–R04、M1-R01–R05、S1-R01–R05 共 14 条批准规则。
- [x] 每条映射契约、单测、API 测试、UI 测试、Oracle、Evidence 和状态。
- [x] 状态区分 `PASS`、`FAIL`、`NOT RUN`、`BLOCKED`、`SKIPPED` 与 `UNVERIFIED`。
- [x] 明确 S1 结果仅为单进程回归，不代表生产并发；M1 即时路径不代表延迟 SLA；其他边界按 P2 Review 原文记录。

**验收：** 每条规则都有唯一可定位依据；缺证据项明确标记；不把 UI 展示当作业务真值。

### Task 5：更新 MVP 验收矩阵与质量门禁

**优先级：** P0

**依赖：** Tasks 2、4

**文件：** `docs/project/MVP_ACCEPTANCE.zh-CN.md`、`docs/quality/QUALITY_GATES.zh-CN.md`、`docs/architecture/REPOSITORY_BOUNDARIES.zh-CN.md`、`reports/`。

- [x] 为每个验收项增加标准、状态、证据、未完成原因和关联 Task。
- [x] 区分“已实现”“已验证”“已验收”。
- [x] 使 P3-B/P3-C/P4 子阶段与现有 P0–P7 映射清楚，P5 保持 MVP 后延迟。
- [x] 记录 Computer Use 等具体工具是否必须完成为待决范围项，在决策前保持当前范围。
- [x] 明确每日 CI、人工触发 AI 实验、外部模型授权和发布审批边界。

**验收：** 每个未完成验收有后续 Task；不因工作量调整悄悄降低现有范围。

### Task 6：制定统一实验协议

**优先级：** P0

**依赖：** Task 5

**新增：** `docs/evaluation/EXPERIMENT_PROTOCOL.zh-CN.md`、`templates/qa/experiment-plan.md`、`templates/qa/experiment-report.md`。

- [x] 定义研究问题、假设、基线、实验组、结果单位与任务终点。
- [x] 固定 Commit、Seed、Fake Clock、浏览器、视口、输入、允许动作、Oracle 和重置步骤。
- [x] 预先规定预检、正式重复次数、重试政策、中止条件和排除标准。
- [x] 记录模型与工具版本、数据流、权限、Token/费用、准备时间、操作时间和人工复核时间。
- [x] 说明样本不可比、分母为零和未采集数据的处理方法。
- [x] 建立实验前审批字段，避免事后挑选成功结果。

**验收：** 两位执行者可按模板复现同一任务；未执行项目只能标 `NOT RUN`；预算和权限在实验开始前明确。

### Task 7：增加实验与故障样本数据契约

**优先级：** P0

**依赖：** Task 6

**文件：** `contracts/experiment.schema.json`、`contracts/experiment-result.schema.json`、`contracts/fault-case.schema.json`、`contracts/examples/`、Python Schema 测试。

- [x] 关联 `experiment_id`、业务案例、规则、轨道、Seed、Run、工具版本和证据。
- [x] 结果中区分 TP/FP/FN/TN、运行错误、业务失败、人工结论、成本和状态。
- [x] 校验单条记录的 Run ID、时间戳、合法状态和必要真值来源；跨记录唯一性由 Task 10 校验。
- [x] 添加通过与失败样例，验证旧 Run Manifest Schema 不回归。

**验收：** 合法正例通过，缺少真值或状态非法的反例失败；零值、未知值和未测量值不混为一类。

### Task 8：定义评估指标和计算逻辑

**优先级：** P0

**依赖：** Task 7

**文件：** `docs/evaluation/METRICS.zh-CN.md`、`scripts/evaluation/calculate-metrics.mjs`、`tests/unit/evaluation-metrics.test.ts`。

- [x] 定义精确率、召回率、误报率、漏报率、独立复现率、证据完整度和运行成功率。
- [x] 定义测试开发、执行、维护、诊断、人工审核时间及其统计边界。
- [x] 定义 Token、模型、算力和人力的总成本与每个有效结果成本。
- [x] 定义安全指标，未授权成功执行或外传作为零容忍阻断项。
- [x] 以 TDD 覆盖真/假阳性、真/假阴性、零分母、缺值和重复记录。

**验收：** 同一输入产生确定结果；零分母为 `N/A`；未采集费用为 `NOT MEASURED`；可从汇总追溯源 Run。

### Task 9：设计隔离的正负样本与维护样本

**优先级：** P0

**依赖：** Tasks 6、7

**新增：** `docs/evaluation/FAULT_INJECTION.zh-CN.md`、`fixtures/experiments/` 或经评审确定的等价隔离目录。

- [x] 每个案例设计正常、视觉异常、展示与 Oracle 不一致、定位器/DOM 变化和业务故障候选样本。
- [x] 每个样本保存真值、业务规则、适用评估层、重置方法和预期类别。
- [x] 首轮设计 18 项候选矩阵，每案例 6 项，先核对批准规则再实施隔离快照；正式实验前仍需人工批准。
- [x] UI 展示错误与业务状态错误分开；Agent 只能发现其权限范围内可观测的真值。
- [x] 未更改 Demo 业务语义；需要变更时先提交具体契约供用户批准。

**验收：** 样本可重置、不会进入常规 Demo/CI 路径、真值独立可查、没有未批准业务规则。

### Task 10：实现实验校验、汇总和报告输出

**优先级：** P0

**依赖：** Tasks 7–9

**文件：** `scripts/evaluation/`、`tests/unit/`、`reports/experiments/`、`package.json`。

- [x] 以现有 Run Manifest、Evidence Index 和 Oracle 响应作为输入。
- [x] 验证每次运行匹配实验定义、Seed、工具版本和真值。
- [x] 生成指标与预算摘要、Markdown 报告和可分析的 CSV。
- [x] 在报告中保留失败运行、异常和不可比较理由。
- [x] 对重复 Run、缺失文件、无效 JSON 与部分完成实验添加测试。

**验收：** 不需要数据库或新执行框架；输入相同则输出确定；报告不遗漏失败与限制。

### Task 11：P4-A / EXP-01 AI 辅助测试代码生成

**优先级：** P0

**依赖：** Task 10；真实模型组需单独授权

**目录：** `experiments/exp-01-test-generation/`、`reports/experiments/EXP-01-test-generation.zh-CN.md`。

- [x] 固定 E1 金额边界、M1 降级授权、S1 开售前限制三个候选任务说明，待人工批准。
- [ ] 比较人工编写、人工使用 AI、Playwright MCP、Playwright Test Agents 等实际获准可用方式。
- [x] 提供业务正确性、断言完整度、定位器稳定性、可读性、独立性和安全评分草案，待人工确认。
- [ ] 采集首次通过率、开发时间、人工改动、Oracle 使用、故障样本检出和 CI 可用比例。
- [ ] 保留生成文件、逐步提示、所有失败和人工审查差异。

**验收：** 不以单次成功证明普遍收益；每条业务断言经 Oracle 核对；人工基线用实测时间，不从既有代码倒推。

本轮对照和待审批范围见 [EXP-01 报告](../../../reports/experiments/EXP-01-test-generation.zh-CN.md)。人工、模型和故障检出仍为 `NOT RUN`。

### Task 12：P4-C / EXP-02 AI 测试维护与修复安全

**优先级：** P0

**依赖：** Task 10

**目录：** `experiments/exp-02-test-maintenance/`、对应报告与 `content/blog/drafts/tools/08-playwright-test-agents.md`。

- [x] 在 E1 隔离副本准备定位器、DOM、文案、等待时序和交互流程变化，并核对 Oracle。
- [x] 准备订单、授权和库存等业务故障的隔离副本，验证基线与故障 Oracle 差异；AI 保留失败的能力待测。
- [ ] 对比人工、AI 建议和 Healer 的修复耗时、正确率、断言保留率、复核时间。
- [ ] 检查删除/弱化断言、skip/fixme、业务实现改动和固定等待掩盖问题。
- [ ] 所有修复先保存 diff，再由独立测试与 Oracle 验证。

**验收：** 没有业务缺陷被修复流程隐藏；错误修复单独统计；文章更新仅到有证据支持的 `draft` 内容。

本轮控制与剩余审批见 [EXP-02 报告](../../../reports/experiments/EXP-02-test-maintenance.zh-CN.md)。

### Task 13：P4-B / EXP-03 视觉 AI 断言增量价值

**优先级：** P0

**依赖：** Tasks 9–10；Provider 与截图流量须获批

**目录：** `experiments/exp-03-visual-assertion/`、更新 `reports/P4_B_REVIEW*` 和 Midscene 文章。

- [ ] 重新整理现有 E1 四次和 M1-R02 一次样本，标注为旧协议预检或历史观察。
- [ ] 对比 DOM、像素/截图断言、AI 视觉及组合方式。
- [ ] 使用一致案例、视口、截图、Seed 和 Oracle 真值。
- [ ] 分别测可见遮挡、错误文案、状态显示与业务账本不一致、正常页误报。
- [ ] 统计 TP/FP/FN/TN、重复稳定性、执行耗时、模型用量、费用和人工复核。

**验收：** 结论限于所测案例与样本；页面外观判断和业务正确性分开报告；所有负样本留档。

### Task 14：P4-D / EXP-04 AI 执行可靠性

**优先级：** P1

**依赖：** Task 10；工具和模型权限按需审批

**目录：** `experiments/exp-04-execution-reliability/` 与对应报告。

- [ ] 固定三个案例各一个可重置业务任务。
- [ ] 先与 Playwright 确定性基线对照，再选择一到两种已验证 AI 执行方式。
- [ ] 记录业务通过率、工具运行错误、重试、人工接管、执行时间和成本。
- [ ] 明确 `agent-browser` 等未调用模型的执行结果不计为 AI 推理结果。

**验收：** 工具错误、模型错误和业务错误分开；不把浏览器操作成功当成业务通过。

### Task 15：P4-E / EXP-05 自动化失败诊断

**优先级：** P1

**依赖：** Task 10；模型/Trace 数据权限按需审批

**目录：** `experiments/exp-05-failure-diagnosis/` 与对应报告。

- [ ] 建立 Locator、Timing、Data、Assertion、Business、Environment、Visual 失败分类。
- [ ] 比较人工诊断、普通报告、AI+日志、AI+Trace/Screenshot 及获准诊断工具。
- [ ] 记录首要根因正确率、证据引用率、误分类率和诊断时间。
- [ ] 对失败真值由独立维护者或预先标注工单提供。

**验收：** 报告区分相关性与根因证据；AI 的无依据猜测计入错误。

### Task 16：P4-F / EXP-06 AI 测试分析和场景设计

**优先级：** P1

**依赖：** Tasks 4、10

**目录：** `experiments/exp-06-test-design/` 与对应报告。

- [ ] 由 14 条已批准业务规则建立人工审核的场景参照集。
- [ ] 对比仅提供需求、提供结构化契约、提供契约和页面信息的 AI 结果。
- [ ] 统计规则覆盖、有效新增、重复、无依据假设、可自动化比例和审核成本。
- [ ] 把未批准规则作为待澄清问题，不纳入自动实施。

**验收：** AI 补充的业务前提与批准契约分开；场景价值由人工按预先规则审阅。

### Task 17：P4-G / 工具组合、依赖与 CI 运行策略

**优先级：** P0

**依赖：** Tasks 11–16 的试验计划与现有依赖审计复核

**文件：** `package.json`、锁文件、`.github/workflows/`、`docs/architecture/`、风险登记和工具目录。

- [ ] 按测试分析、生成、执行、断言、维护、诊断、探索分类 24 个工具，并标明 Runner/CLI/MCP/SDK/Computer Use/Agent 等职责。
- [ ] 以实测价值确定主力工具，其他工具按研究收益排期，不要求 24 个都深度集成。
- [ ] 复核 Midscene 及其他实验依赖风险，区分常规基线依赖与可选研究依赖。
- [ ] 定义确定性测试、离线评估、人工触发模型实验和正式发布门禁。
- [ ] 未验证遥测、外发网络或依赖可达性的事项保持 `UNVERIFIED`。

**验收：** 无不必要新依赖或统一框架；常规 CI 不产生未授权模型请求；风险有负责人、证据及后续动作。

### Task 18：MVP 决策、文章流程与可复用成果

**优先级：** P0/P1

**依赖：** Tasks 1–17 的相关交付。

- [ ] 更新 `docs/project/MVP_ACCEPTANCE.zh-CN.md`，按证据逐项判定 v0.1–v0.3。
- [ ] 生成 `reports/MVP_ACCEPTANCE.zh-CN.md` 与 `reports/AI_UI_AUTOMATION_DECISIONS.zh-CN.md`。
- [ ] 对每项 AI 能力做出“进入回归 / 人工辅助 / 有限试点 / 暂不推荐 / 证据不足”之一的结论。
- [ ] 更新 `docs/content/BLOG_WORKFLOW.zh-CN.md`，让已产生的证据在同一轮推动对应 canonical draft。
- [ ] 按实验进展建立专题实验草稿，不提前撰写未验证结论。
- [ ] 形成可供 Starter、BugMaster 评估的复用清单，不直接修改其他仓库。

**验收：** 工程通过、实验结果、风险和文章审批是不同状态；没有证据支持的稿件保持 `draft / unverified`。

### Task 19：P5、P6、P7 延后阶段

**优先级：** P2

**依赖：** MVP 完成、运行环境和目标单独批准。

- [ ] P5 先确认宿主、网络、文件、模型权限、预算、盲评真值和独立复现流程。
- [ ] 执行自主 Agent 测试探索，记录越权尝试、拦截和任何外传事件。
- [ ] P6 只在 H/A/B/C 各路线数据可比时发布综合比较；缺失路线标 `NOT RUN`。
- [ ] P7 完成技术、QA、编辑 Review 和人工发布批准。

**验收：** MVP 验收前不启动 P5；未运行 C 路线时不声称三路线比较完成；文章不得自动发布。

## 计划完整性核对

- [x] 项目目标与研究问题。
- [x] 三个 Demo、批准规则、Oracle 和确定性基线。
- [x] 工具角色、优先级、依赖和 CI 策略。
- [x] 运行证据、历史证据、可追踪性及安全风险。
- [x] 实验协议、Schema、样本、指标、报告生成。
- [x] 代码生成、维护、自修复、视觉断言、执行、诊断、测试设计。
- [x] MVP 验收、文章治理、跨项目复用和 P5–P7 延后工作。
- [x] 模型授权、业务规则批准、发布审批和其他不可越过的决策边界。
- [x] 每个 Task 均有依赖、改动范围、执行步骤和验收条件。

## 变更决策记录

- `Ruling: 保留当前 develop 分支直接实施 — AGENTS.md 明确 develop 是唯一开发分支并禁止临时分支/工作树 — 若此规则过期，工作应另行迁移分支；当前工作区有未提交改动，所有改动均保持原位。`
- `Ruling: 在范围决策获批前保留现有 MVP 工具要求 — Computer Use 是否为必需工具会实质改变验收范围，用户尚未明确选择 — 若维持旧范围会增加无法运行时的排期成本，但不会导致未经批准的范围缩小。`
- `Ruling: 保留历史 P4-B 视觉阶段编号，将新维护研究放到 P4-C — 既有 P4_B_REVIEW 与运行记录已使用 P4-B 指代视觉 — 调换编号会导致旧证据被误读。`

## 实施记录

- Task 1：完成。新增扫描边界测试，先在原有 `rglob` 行为下观察到 8 个被排除目录的失败，再以剪枝遍历修复；修正两项 Catalog 状态；新增 import-safe `main()` 入口。
- Task 1 验证：`.venv/bin/python scripts/validate_project.py` → exit 0；`.venv/bin/python -m unittest discover -s tests -v` → exit 0，18 tests。
- Task 1 注意：静态校验只检查项目 JSON；Node 运行产物、依赖与历史归档从遍历中排除。修复没有覆盖任何既有工作区修改。
- Task 2：完成。更新英文/中文产品目标与项目入口、Roadmap、章程、文章流程和工具目录说明；搜索确认活跃文档已没有 20 篇提纲/4 篇工具草稿等旧统计。
- Task 2 验证：`git diff --check` → exit 0；`.venv/bin/python scripts/validate_project.py` → exit 0；`.venv/bin/python -m unittest discover -s tests -v` → exit 0，18 tests；24 篇文章状态 9 draft、15 outline 且无 Catalog 不匹配。
- Task 3：完成。E1/M1/S1 的常规截图和 JSON 输出改用 Playwright 测试目录；逐用例 reporter 保留随机 Run ID 的 Manifest、Oracle 与索引。CI 仅上传字段校验过的运行摘要，保留 14 天；含请求信息的原始 Trace、截图和 HTML 不上传。
- Task 3 验证：`node --test tests/unit/evidence-output-policy.test.ts` 先失败后通过；`npm run typecheck` → exit 0；两次 `npm test` → exit 0，各 30 项 Node 单测、36 项 Playwright 测试通过。258 个已跟踪 Evidence 文件的 SHA-256 均未改变。运行日志见本机 `.superpowers/sdd/2026-12-16-research-alignment/task-3-tests.log`；运行产物见 `test-results/`。
- Task 3 环境限制：沙箱内 `npm test` 因监听 `127.0.0.1` 返回 `EPERM`，经授权在沙箱外完成两次本地回归。未调用模型。
- Task 3 补充：检查发现失败 Trace 可能包含请求头，CI 改为仅上传严格校验字段的摘要。新增导出测试先失败后通过，类型检查通过；第三轮 `npm test` → exit 0，32 项 Node 单测、36 项 Playwright 通过。原始 Trace、截图和 HTML 仅留运行环境。
- Task 4：完成 14 条规则的逐层追踪，核对 60 个本地链接。验证脚本 → exit 0；缺少专门测试的层标为 `—`，即时同步与单进程限制单独列出。
- Task 5：完成 MVP 分项验收、质量门禁、仓库边界和 [P3-B 评审](../../../reports/P3_B_REVIEW.zh-CN.md)。本地验证通过；远端 CI 与人工验收均 `NOT RUN`。保留 Computer Use 的现有 MVP 范围。
- Task 6：完成实验协议、计划和报告模板；区分人工与 A/B/C，定义预检、重复、审批、重试、中止、不可比和未测量处理。
- Task 7：完成实验计划、结果、故障样本 Schema 与明确标为未运行的样例。对案例与样本不匹配、缺少真值、无审批、脏工作树缺指纹、未运行却填写成本等反例做了红绿验证。跨记录 Run ID 唯一性由 Task 10 执行，JSON Schema 负责单条记录。
- Task 8：完成指标口径与确定性计算；测试覆盖 TP/FP/FN/TN、缺值、重复、成本和安全阻断。先复现无 Run ID 的安全事件被漏计，再修复并验证。类型检查与定向单测通过。
- Task 9：设计 18 个未批准候选及独立快照，提供可重载的离线夹具和 HTML 观察渲染。契约、真值引用、重置和 HTML 转义检查通过；实际 Demo 故障注入与视觉评估均未运行。
- Task 10：完成离线报告、版本与证据校验、预算门禁和 Markdown/CSV 输出。支持 E1-R01、M1-R02、S1-R01 的业务 Oracle 适配；其他规则需单独扩展。计划预演保留 3 个无记录轮次，未调用模型。
- P4 准备：在 [研究设计草案](../../evaluation/P4_STUDY_DESIGNS.zh-CN.md)整理 Tasks 11–16 的输入、终点、指标与缺口；实际实验、人工计时与批准保持未完成。

## 本轮自审与后续

- 已按计划核对 P3-B/P3-C、契约、证据、安全和文章状态。自审发现并修复 CI 缺少失败用例位置、Oracle 未关联业务 Run、生成目录扫描等问题；对应测试先失败后通过。自审不能替代人工验收。
- P3-B/P3-C 的本地检查与限制见 [P3-B](../../../reports/P3_B_REVIEW.zh-CN.md)和 [P3-C](../../../reports/P3_C_REVIEW.zh-CN.md)。本轮最终 33 项 Python、39 项 Node、36 项 Playwright 通过；远端 CI 为 `NOT RUN`。
- Tasks 11–16 已有研究设计草案。正式样本、具体工具与模型、权限、数据去向、预算和次数需先审批；人工基线由实际参与者计时。Tasks 17–19 依照前置结果和阶段门禁继续。
- CI 不上传原始 Trace、截图和 HTML；需要深入排查时在获准环境复现并脱敏归档。当前未提交、推送或发布。
- 计划基线于 2026-12-16 核对。实现命令及结果在本轮结束时补录。

## 2026-12-16 整体复审整改

原 Task 3、7 至 10 的早期验收存在证据与评分缺口，已按[整改计划](2026-12-16-review-remediation.md)补齐并重新验证。历史执行记录保留。Tasks 11–19 的正式研究、范围决策和人工验收继续按原门禁执行。
