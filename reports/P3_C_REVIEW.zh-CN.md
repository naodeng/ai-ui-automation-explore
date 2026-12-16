> 本文保留整改前的阶段记录。当前实现和最新验证见[整体整改评审](REVIEW_REMEDIATION_2026-12-16.zh-CN.md)。旧版导出命令的会话参数与当前实现不同。

# P3-C 实验基础评审

**状态：离线实现与验证通过，待人工复核。** 本轮没有运行真实 AI 或视觉实验，没有批准候选样本。P4 草案与真实结果分开保存。

## 交付

- [实验协议](../docs/evaluation/EXPERIMENT_PROTOCOL.zh-CN.md)、[计划模板](../templates/qa/experiment-plan.md)和[报告模板](../templates/qa/experiment-report.md)。
- 实验计划、结果与故障样本的 JSON Schema 和正反例。计划固定案例、规则、版本、时钟、权限、预算与审批；结果区分评估层、状态、分类和测量值。
- [18 个候选样本](../docs/evaluation/FAULT_INJECTION.zh-CN.md)及独立快照、可重载观察数据与离线 HTML 渲染。业务故障没有注入实际 Demo。
- [指标实现](../scripts/evaluation/calculate-metrics.mjs)和[指标口径](../docs/evaluation/METRICS.zh-CN.md)：按层计算分类、质量、成本与安全指标，保留缺值。
- [离线报告工具](../scripts/evaluation/report.py)验证 Run、版本、审批、证据哈希、Oracle 和预算，生成 JSON、Markdown、CSV。使用方法见[报告说明](experiments/README.zh-CN.md)。
- [P4 研究设计草案](../docs/evaluation/P4_STUDY_DESIGNS.zh-CN.md)列出六类研究问题、输入、指标、输出和缺口，均未作为正式实验执行。

## 验证

| 命令 | 退出码与结果 |
|---|---|
| `.venv/bin/python scripts/validate_project.py` | 0，静态校验通过 |
| `.venv/bin/python -m unittest discover -s tests -v` | 0，33 项通过 |
| `npm run typecheck` | 0 |
| `npm test` | 0，39 项 Node 单测和 36 项 Playwright 通过 |
| `node scripts/evaluation/export-ci-evidence.mjs --require-runs` | 0，校验本机累积的运行摘要 |
| `.venv/bin/python scripts/evaluation/report.py --plan contracts/examples/experiment-plan.example.json --results contracts/examples/experiment-result.example.json --samples fixtures/experiments/fault-cases.json --output test-results/experiments/protocol-example-verified` | 0，生成计划预演；3 个缺失轮次保持 NOT RUN |
| `git diff --check` | 0 |

TDD 曾复现样本跨案例、缺失证据、Oracle 关联到其他业务 Run、无 Run ID 的安全事件漏计及超预算未报告等问题，修复后定向与全量检查通过。完整 Node/Playwright 回归在本机获准的沙箱外执行，日志在 `.superpowers/sdd/2026-12-16-research-alignment/final-verified-npm-test.log`。工作树带未提交修改，Manifest 标记 `+dirty`。

## 限制与下一步

- 真实模型、Provider、P4 对照、远端 CI 和人工签核均未执行。历史 Midscene 等单次样本不计为新协议正式重复。
- 当前 Oracle 适配只覆盖 E1-R01、M1-R02、S1-R01；其他规则需增加独立适配和测试。视觉和 DOM 判断仍须人工复核实际证据。
- 正式试验前需人工批准候选样本、工具与版本、数据去向、权限、预算和次数。P5 继续在 MVP 完成后单独审批。
- 本轮仅自审。文章没有产生新的工具实测证据，现有草稿保持原状态。
