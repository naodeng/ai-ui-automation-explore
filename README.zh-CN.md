# AI UI Automation Explore：AI 驱动的 Web UI 自动化测试工具探索

[English](README.md) · **项目名称：** `ai-ui-automation-explore` · **建议归属：** `AI-Native-QA-Lab`

这是一个研究 **AI 如何帮助 QA 分析、编写、执行、验证、维护和诊断 Web UI 自动化**的独立 GitHub 项目。项目通过可复现的合成业务案例、确定性 Playwright 基线、独立业务 Oracle 和工具实验，评估质量、稳定性、人工投入、成本与安全边界。

项目保留逐工具研究，同时按 QA 工作生命周期组织实验，覆盖测试分析、代码生成、执行、断言、维护、失败诊断和受限探索。它不是新的通用 Browser Agent 平台，也不要求所有工具共享一个运行时。

## 三个贯穿全部研究的案例

- **E1 电商优惠券与下单**：满 100 减 20、99/100 金额边界、重复提交、订单状态与券账本一致性。
- **M1 会员升级与降级**：本轮实作银升金、金降银、旧会话授权、历史已领优惠券与事件重放；计费和其他权益不在范围内。
- **S1 商品秒杀**：服务端开售边界、单用户有效成功限购、幂等预约生命周期和库存账本；队列语义与生产级并发仍不在范围内。

## 仓库主要入口

- [项目启动](00_START_HERE.md)
- [MVP/迭代计划](docs/project/ROADMAP.zh-CN.md)
- [仓库与博客职责边界](docs/architecture/REPOSITORY_BOUNDARIES.zh-CN.md)
- [24 工具文章目录](content/blog/editorial/02-全工具目录.md)
- [15 篇工具提纲、9 篇工具实战草稿 + 4 篇长文草稿](content/blog/drafts/README.md)
- [Codex 阶段任务与逐工具 Prompt](prompts/)
- [三案例业务契约](contracts/cases/)
- [只读业务 Oracle 接口](contracts/oracles/README.zh-CN.md)
- [GitHub Actions 质量门禁](.github/workflows/static-checks.yml)：Python 检查和完整 E1/M1/S1 Playwright 回归。CI 仅上传校验后的运行元数据，保留 14 天；原始 Trace 和截图留在运行环境。
- 每条 E1/M1/S1 Playwright 用例都会在 `test-results/p3-evidence/` 生成符合 Schema 的独立 Run Manifest 和 SHA-256 Evidence Index，记录本地请求 ID、业务 Run ID、Oracle 响应、断言结果及可用的失败附件。
- [P0 就绪检查报告](docs/reviews/P0-readiness-report.md)
- [P1 契约与证据追踪评审](docs/reviews/P1-contract-review.md)（合成 Demo 规则已批准；未决行为仍在本轮范围外）
- [P2 E1 实现评审](docs/reviews/P2-E1-review.md)
- [P2 E1-R04 生命周期实现评审](docs/reviews/P2-E1-R04-review.zh-CN.md)
- [P2 M1 实现评审](docs/reviews/P2-M1-review.md)
- [S1 秒杀 Demo](demos/flash-sale/README.zh-CN.md)
- [P2 S1 实现评审](docs/reviews/P2-S1-review.md)
- [P3-A Playwright 基线评审](reports/P3_A_REVIEW.md)：案例覆盖、Run ID、证据与未完成项。
- [P3-B 工程评审](reports/P3_B_REVIEW.zh-CN.md)和[规则追踪](docs/quality/CASE_TRACEABILITY.zh-CN.md)。
- [实验协议](docs/evaluation/EXPERIMENT_PROTOCOL.zh-CN.md)、[指标口径](docs/evaluation/METRICS.zh-CN.md)、[离线报告](reports/experiments/README.zh-CN.md)和 [P4 研究设计](docs/evaluation/P4_STUDY_DESIGNS.zh-CN.md)。报告工具校验本地输入，生成指标、预算汇总、Markdown 和 CSV。
- [EXP-01 任务输入与确定性对照](experiments/exp-01-test-generation/README.zh-CN.md)准备测试生成研究。人工与模型组仍待批准和执行。
- [EXP-02 隔离维护对照](experiments/exp-02-test-maintenance/README.zh-CN.md)覆盖本地业务故障和 E1 UI 变体。正式修复实验尚未执行。
- [P4-B 视觉试验评审](reports/P4_B_REVIEW.md)：包含本地 Mock Oracle 复核门禁，以及有限的 Midscene E1 和 M1-R02 截图样本；尚无跨工具对比或准确率结论。
- [可选 OrbStack 宿主隔离实验](scripts/orbstack/README.zh-CN.md)：不是 URL 驱动浏览器测试的必需组件；Agent **NOT RUN**。
- [E1 电商结算 Demo](demos/ecommerce-checkout/README.zh-CN.md)
- [M1 会员生命周期 Demo](demos/membership-lifecycle/README.zh-CN.md)

**博客编辑稿先保存在本项目 `content/blog/drafts/`。** 只有完成官方资料查证、真实工具运行、QA Review 和人工批准后，才手动同步到 `naodeng/inaodeng.com`；网站与公众号复用一份定稿。

最初的 v1.0 文档包只包含项目文档与计划，不含可运行的业务 Demo；当前 E1、M1 和 S1 均已在此工作区实现本地合成版本。M1 历史优惠券按固定合成夹具时点到期，不代表真实业务政策。S1 的 101 请求回归只覆盖单个本地 Node 进程，不证明跨进程/数据库并发或负载能力。队列语义和一致性 SLA 仍未定义。Midscene 已有有限的 E1 与 M1-R02 截图样本，但不同工具之间的对比仍未运行，也没有准确率结论。三个 Demo 使用内存合成数据和 Playwright 本地测试，不连接生产服务。
