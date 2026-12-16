# 2026-12-16 复审门禁完善记录

## 范围与结果

针对上轮 Standards 4 项、Spec 9 项发现补充回归测试和本地实现。完整确定性基线已重新执行。正式 P4 实验、模型调用、远端 CI、人工 MVP 验收和发布均为 `NOT RUN`。当前工作树仍未提交。

| 发现 | 修改与验证 |
|---|---|
| CI 证据完整性 | 固定 36 项基线清单，核对每次 Run 的索引、附件哈希与规则 Oracle。清单由 Playwright 列举，变更后须审核再更新。 |
| CI 字段过滤 | 仅输出 `location.file` 和 `location.line`，测试额外字段不会进入摘要。 |
| 独立复现 | 校验另一完整 Run 的结果、证据和时间，比较预测或评分。矛盾结论无法标为复现成功。 |
| 文章状态 | 工具文章和长文共用门禁。核对证据类型、哈希、人工复核及批准顺序。 |
| 专项执行评分 | 关联经复核的工作产物。执行通过率由对应业务 Oracle 推导。 |
| 模型与预算 | 模型调用需声明模型和独立授权。预算核对记录的耗时与 Manifest 时长。 |
| C 路线 | 单独核对 Agent 授权及 MVP v0.1–v0.3 的人工验收记录。 |
| 预检 | 核对人工复核、重置记录、Seed、时钟及独立初态 Oracle。 |
| E1 报价 | 按 quote ID 选择报价并核对请求优惠券，支持重复金额。 |
| 样本冻结 | 审批摘要纳入选中观察输入，Run 上下文记录对应哈希。 |
| 组间可比性 | 标记不同权限的组，输出参考组和不可比原因。 |
| 契约版本 | 比较计划版本与实际 YAML 契约版本。 |
| 全局安全 | 输出实验级安全门禁。安全或预算阻断时不输出可比较的专项评分。 |

## 命令与证据

| 命令 | 结果 |
|---|---|
| `.venv/bin/python scripts/validate_project.py` | 0，静态 PASS |
| `PYTHONDONTWRITEBYTECODE=1 .venv/bin/python -m unittest discover -s tests -q` | 0，76 项 PASS |
| `node scripts/evaluation/update-baseline-inventory.mjs --check` | 0，36 项匹配 |
| `npm run typecheck` | 0 |
| `npm test` | 0，49 项 Node 测试和 36 项 Playwright API/UI 测试 PASS |
| `git diff --check` | 0，已跟踪差异无空白错误 |

[脱敏基线摘要](local-validation/2026-12-16-baseline-a064481b.json)对应会话 `a064481b-091a-445a-a4bc-8e27c7db06f3`，覆盖 14 条规则。摘要 SHA-256 为 `e616baa78fb19cf31b886736d2806d6c8b4e4efd5661198eebf089a57be1fd1d`。

源码 SHA-256 为 `787ce7b2758d4b340f191fa4d5d353d2e8d3c322cf018e3a5f8f59a5b9700b81`。环境为 Node 26.15.0、npm 11.21.3、Python 3.9.6、Playwright Test 1.65.1，UI 使用 Chromium 159.0.8154.6。原始索引包含 36 个网络摘要、40 个测试结果类附件、32 张截图、60 个 Oracle 附件，均留在本机 `test-results/p3-evidence/`，发布前需脱敏复核。

## 内容与后续边界

- [Playwright Test 草稿](../content/blog/drafts/tools/01-playwright-test.md)和[方案 A 草稿](../content/blog/drafts/practices/02-方案A-确定性浏览器探索.md)更新本次本地基线引用，均为 `draft / unverified`。
- 真实研究样本、模型与 C 路线授权仍待人工批准。离线记录校验不能证明宿主权限隔离或人工签名真实性。
- 远端 CI 和人工验收仍需单独执行。未发布文章，未改变业务契约或批准 `unknowns_to_approve`。
