# 实验报告

每个实验单独保存已脱敏的 `summary.json`、`budget.json`、`study-scores.json`、`report.md` 和 `results.csv`。报告由计划、结果和样本定义生成；未执行、排除、失败和不可比的记录须保留。正式归档前由人工复核来源、证据和数据分类。

## 本地预演

以下命令仅生成 `NOT RUN` 示例，不访问浏览器或模型。输出目录须为新目录：

```sh
.venv/bin/python scripts/evaluation/report.py \
  --plan contracts/examples/experiment-plan.example.json \
  --results contracts/examples/experiment-result.example.json \
  --samples fixtures/experiments/fault-cases.json \
  --output test-results/experiments/protocol-example
```

正式记录可使用结果数组；所有引用均为相对项目根目录的本地文件。运行工具需要项目 Python 依赖和 Node.js。报告只写到 `reports/experiments/` 或 `test-results/experiments/` 下的新目录。

## 校验边界

- 验证计划、样本、结果、Run Manifest、测试结果与 Evidence Index 的 Schema；核对审批、轮次、Run ID、案例、Seed、版本、提交、工具、模型、浏览器与证据哈希。
- 对分类结果要求人工复核接受、索引中的 Oracle 与 `test-result.json`。工具核对业务 Run ID 与测试记录、案例、Seed 和样本真值。当前业务 Oracle 适配 E1-R01、M1-R02、S1-R01；其他规则须先增加独立适配和测试。视觉或 DOM 分类仍需人工审核实际证据。
- 预算汇总包含预检、失败和排除尝试；模型调用、动作、写入、执行秒数与费用按计划上限检查。已知值超过上限为 `blocked`，缺少测量为 `unverified`。
- 未记录的计划轮次显示为 `NOT RUN`。缺失成本为 `NOT MEASURED`；零分母为 `N/A`。审批或证据缺失时拒绝将结果分类。
- 当前 39 个样本是候选，其中 21 个为设计或诊断参照。业务故障未注入真实服务，正式实验需批准样本并采集实际 Oracle 和相应界面证据。

## 审批与正式记录

在计划仍为 pending 时计算摘要，审核人核对后填写 approval 的 reference、reviewer、approved_at 和 content_sha256，并在样本填写相同 approval_ref。

```sh
node scripts/evaluation/source-fingerprint.mjs
.venv/bin/python scripts/evaluation/report.py \
  --plan contracts/examples/experiment-plan.example.json \
  --samples fixtures/experiments/fault-cases.json \
  --print-approval-digest
```

示例中的版本、提交、浏览器和审批仍未填写。真实执行需先记录实际信息并获得批准。Manifest 的 `experiment_context` 保存实际样本、组、层、阶段、轮次、时钟、视口、允许路径和动作、提示引用及哈希、数据流。执行端应采集实际值。报告中的相同字段用于比对。

索引中的 `test-result.json` 遵循 [实验测试结果契约](../../contracts/experiment-test-result.schema.json)。其 prediction 记录实际判断，supporting_evidence 指向索引内文件。专项评分使用 score，关联经复核的行动日志。分类和评分需实际证据。独立复现、重试、排除的引用要求见[实验协议](../../docs/evaluation/EXPERIMENT_PROTOCOL.zh-CN.md)。
