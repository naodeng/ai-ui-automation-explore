# 2026-12-16 整体复审与整改验证

## 结论

R1–R7 的本地工程整改和回归已完成。P3-B/P3-C 的工程验证有本轮证据，正式 P4 研究、远端 CI、人工验收和发布仍未完成。不能据此判定 MVP 已验收。

## 逐项复核

| 任务 | 修复与验证 | 边界 |
|---|---|---|
| R1 | Reporter 等待全部写入，写入失败使测试失败。原始附件标记为 `review_required / restricted`，截图和案例附加文件进入索引。单测复现写入失败与错误分类，本轮逐项核对 168 个索引文件的哈希。 | 原始文件保留本机，公开前需人工脱敏 |
| R2 | 规则使用显式注释。按会话索引核对预期测试、结果、位置、规则、源码指纹，拒绝历史记录混入、缺失和异常标识。36 个 Run 覆盖 14 条规则。 | 无业务规则的基础设施用例允许空规则列表 |
| R3 | 分类核对实际测试状态、规则、预测、Oracle 和业务 Run。视觉及 DOM 需要对应的索引证据。独立复现须关联不同 Run 的记录。 | 业务 Oracle 适配限于 E1-R01、M1-R02、S1-R01 |
| R4 | 冻结计划、样本、真值、契约、Seed、提示及源码。核对批准时间、运行时钟、视口、权限与数据流。正式结果要求同组同样本同层更早的成功预检。 | 记录权限不能代替宿主环境的实际隔离 |
| R5 | 重试必须符合计划且关联原失败证据。排除必须有计划允许的代码和复核引用。无 Run ID 的已开始尝试也计入预算与安全核对。 | 缺测保持未验证，安全事件阻断 |
| R6 | 视觉 F03 与业务 F06 分开评分。39 个候选包含 18 个观察样本、14 个规则设计参照、7 个诊断参照。生成、维护、执行、诊断和设计分别汇总评分。 | 参照尚未批准，诊断失败日志及正式研究未运行 |
| R7 | 文章状态校验支持 verified、approved、published，并核对对应证据、人工批准和发布记录。同步路线图、矩阵及草稿。 | 本轮文章保持 draft / unverified，未发布 |

详见[整改计划](../docs/superpowers/plans/2026-12-16-review-remediation.md)、[规则追踪](../docs/quality/CASE_TRACEABILITY.zh-CN.md)与[实验协议](../docs/evaluation/EXPERIMENT_PROTOCOL.zh-CN.md)。

## 执行记录

| 命令 | 退出码和结果 |
|---|---|
| `.venv/bin/python scripts/validate_project.py` | 0，静态校验 PASS |
| `.venv/bin/python -m unittest discover -s tests -q` | 0，51 项 PASS |
| `npm run typecheck` | 0 |
| `npm test` | 0，45 项 Node 单测、36 项 Playwright 测试 PASS，导出 36 个本次 Run |
| `node scripts/evaluation/source-fingerprint.mjs` | 0，源码指纹与全部 Run 一致 |
| `git diff --check` | 0 |

`npm test` 在沙箱内曾遇到本机监听 `EPERM`，另有旧标题推断测试失败。修复后按项目规则获准在沙箱外运行完整本地回归。运行环境为 Node 26.15.0、npm 11.21.3、Python 3.9.6、Playwright Test 1.65.1，UI 使用 Chromium 159.0.8154.6。

- [本次字段校验摘要](local-validation/2026-12-16-baseline-9ca4ffa1.json)记录会话 `9ca4ffa1-0b59-4a79-9559-2f6d907d3599`。E1 为 9 API / 5 UI，M1 为 7 API / 5 UI，S1 为 5 API / 5 UI。
- 源码 SHA-256 为 `ccfefb49a0805b3d4b59bf0f857238748c75650925ef13e782268d2aac9ba897`。工作树标记为 `+dirty`。摘要文件 SHA-256 为 `99c1c64d968d28e2e72d78864c01362d0e5be6b97a7a08e5edf4162646c6aa13`。
- 本机原始记录位于 `test-results/p3-evidence/`。逐条校验 Manifest、Evidence Schema 和文件哈希，共 36 个网络摘要、40 个测试结果类附件、32 张截图、60 个 Oracle 附件。原始文件均保持待脱敏审查。
- `git diff --name-only -- evidence` 仅列出本轮开始前已修改的 `evidence/README.md`，暂存区无 Evidence 差异。历史原始证据未被改写。
- 离线报告预演保留 3 个缺失轮次为 `NOT RUN`，输出在 `test-results/experiments/review-remediation-final-20261216/`。

## 仍需人工或后续执行

- 远端 CI、正式 P4 对照、模型调用和人工签核均为 `NOT RUN`。候选参照需人工审批，诊断失败需单独准备并盲评。
- 业务故障仍在隔离快照中，未注入业务 Demo。M1 延迟传播和 S1 生产并发均未验证。
- Computer Use 的 MVP 范围决策仍待确认。P5 须在 MVP 完整验收后单独批准。
- [Playwright Test 草稿](../content/blog/drafts/tools/01-playwright-test.md)和[方案 A 草稿](../content/blog/drafts/practices/02-方案A-确定性浏览器探索.md)补入本次本地证据，均保持 `draft / unverified`。未发布。
