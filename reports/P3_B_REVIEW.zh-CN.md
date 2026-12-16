> 本文保留整改前的阶段记录。当前实现和最新验证见[整体整改评审](REVIEW_REMEDIATION_2026-12-16.zh-CN.md)。旧版导出命令的会话参数与当前实现不同。

# P3-B 工程收口评审

**状态：本地实现与验证通过，待人工验收。** 本轮在 `develop` 的未提交工作树上进行，运行 Manifest 的提交号带 `+dirty`。远端 CI 与本轮人工验收均未执行；本报告不代表 MVP 或发布批准。

## 范围与改动

| 项目 | 结果 |
|---|---|
| 静态校验 | 过滤依赖与生成目录，项目维护的 JSON 仍受检查；24 篇文章的 Catalog 状态与 Frontmatter 一致 |
| 目标与阶段 | 项目入口、章程、Roadmap 与工具说明对齐到 QA 生命周期；历史阶段编号保留 |
| 证据 | 普通测试写入 `test-results/`；已跟踪的 `evidence/` 不被覆盖。CI 只上传字段校验后的运行摘要 |
| 规则追踪 | [14 条规则](../docs/quality/CASE_TRACEABILITY.zh-CN.md)映射到测试、只读 Oracle 与历史评审，未覆盖的层与范围单独标记 |
| 验收 | [MVP 矩阵](../docs/project/MVP_ACCEPTANCE.zh-CN.md)区分实现、验证与人工签核；P3-C 和 P4 待继续执行 |

## 执行记录

| 命令 | 退出码与结果 |
|---|---|
| `.venv/bin/python scripts/validate_project.py` | 0，项目静态校验 PASS |
| `.venv/bin/python -m unittest discover -s tests -v` | 0，18 项 PASS |
| `npm run typecheck` | 0；新增 CI 导出类型声明前曾退出 2，补齐声明后通过 |
| `node --test tests/unit/ci-evidence-export.test.ts` | 0，2 项 PASS；模块实现前退出 1 |
| `npm test` | 前两轮各退出 0，30 项 Node 单测、36 项 Playwright；加入 CI 摘要测试后第三轮退出 0，32 项 Node 单测、36 项 Playwright |
| `node scripts/evaluation/export-ci-evidence.mjs --require-runs` | 0，对本机已有运行记录生成字段校验摘要 |
| `git diff --check` | 0 |

本机环境：Node v26.15.0、npm 11.21.3、Python 3.9.6、Playwright Test 1.65.1。Playwright 沙箱内监听本机端口失败（`EPERM`）；获一次性沙箱外执行授权后完成本地回归。前两轮运行前后 258 个已跟踪 Evidence 文件的 SHA-256 相同。运行产物在本机 `test-results/`，历史任务日志在本机 `.superpowers/sdd/2026-12-16-research-alignment/`。

## 边界与后续

- CI 工作流本轮 `NOT RUN`。CI 摘要保留经过校验的测试文件和行号，不包含原始错误、请求头、截图、Trace 和 HTML；需要排查时在获准环境复现，检查脱敏后再归档。未验证原始 Trace 可安全公开。
- 本轮未调用模型。真实 AI、视觉和跨工具对照仍需单独授权及可比较的样本；现有历史试跑不计为新协议下的重复实验。
- M1 UI 同步只测了本地即时路径，S1 有界请求只验证单进程内存服务。生产并发、延迟传播和未批准业务规则均未验证。
- 下一步为 P3-C 的协议、数据契约、指标、隔离样本和离线报告。MVP 的 Computer Use 必需范围仍待决策；P5 在 MVP 完成后另行批准。
