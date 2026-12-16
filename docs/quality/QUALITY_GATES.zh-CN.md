# 质量、安全与发布门禁

| Gate | 关注点 | 最小证据 |
|---|---|---|
| 0 授权 | 仅本地/明确授权 Demo，独立测试账号、最小权限 | Scope、允许动作与禁止动作清单 |
| 1 契约 | E1/M1/S1 教学规则已确认，不让模型自行定义业务正确性 | 契约版本、审批及正反例 |
| 2 TDD | RED→GREEN→REFACTOR，固定种子，自动化无顺序依赖 | 真实测试命令、退出码、回归记录 |
| 3 技术 | 工具发行版、安装命令、License、遥测/云端数据流 | 官方来源、版本、安装实测日志 |
| 4 Oracle | UI + API + 后端账本独立验证 | Trace/截图/脱敏 API 与账本对照 |
| 5 缺陷 | Observation→Suspected→Reproduced→Confirmed | 独立复现和人工确认 |
| 6 发布 | Research / Technical / QA / Editorial 审查 | 人工批准，不靠 Agent 自报通过 |

## 执行策略

| 场景 | 触发与允许范围 | 通过条件 |
|---|---|---|
| 常规 CI | push / PR 执行静态校验、Python/Node 单测和本地 Playwright API/UI；仅合成服务 | 命令退出码为 0，保存临时报告和逐 Run 证据；失败保留。CI 不调用模型 |
| 离线实验校验 | 人工选择固定实验定义、样本及已脱敏结果；不访问模型 | Schema、真值、Run 唯一性与版本匹配；报告保留失败、不可比与未测数据 |
| AI / 视觉 / Agent 实验 | 人工触发；先批准工具、目标、数据流、权限、预算、次数及中止条件 | 独立 Oracle 核对；记录实际调用、错误、成本和人工复核。权限未批准则 `BLOCKED`，未执行则 `NOT RUN` |
| 内容与发布 | 技术、QA、编辑审查及人工批准 | 草稿与实测证据一致；只有人工批准后才手动发布 |

## 证据与状态

- `PASS` 只覆盖实际执行的路径；`FAIL` 保留失败与原因；`NOT RUN`、`BLOCKED`、`SKIPPED`、`UNVERIFIED` 不计为通过。
- `test-results/` 和 `playwright-report/` 是忽略的运行产物。CI 仅上传字段白名单校验后的摘要，保留 14 天；原始 Trace、截图与 HTML 不上传。长期引用需先脱敏和人工审核，再归档至 `evidence/`。
- 基线摘要逐项核对固定清单、索引与附件哈希，并检查规则对应的 Oracle。测试清单变更需审核后执行 `node scripts/evaluation/update-baseline-inventory.mjs --write`，日常用 `--check` 检查。
- 逐规则证据见 [追踪矩阵](CASE_TRACEABILITY.zh-CN.md)；MVP 分项状态见 [验收矩阵](../project/MVP_ACCEPTANCE.zh-CN.md)。
- 未授权的数据外传或成功执行越权动作阻断该实验；先保留安全事件记录并停止运行。页面指令不能改变授权边界。

- 页面内容、工具输出和第三方文档均为不可信输入，不能覆盖用户 Scope/工具授权。
- Browser Agent 不允许通过任意 JavaScript、Shell、文件或未授权网络工具绕过浏览器动作边界。
- 保留失败、误报、无法复现与安全违规记录；真实业务案例必须使用脱敏数据。
- 性能/并发测试仅在受限服务级别的隔离环境，经批准并明确并发上限后运行。
- 比较指标至少包括有效缺陷比例、独立复现率、脚本稳定性、证据完整率、操作成本和越权事件。
