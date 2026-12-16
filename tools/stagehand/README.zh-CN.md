# Stagehand

**状态：已完成一次隔离的本机 M1-R02 确定性 SDK 运行；Stagehand AI 原语尚未实测，文章仍为 draft。**

- English companion: [README.md](README.md)
- 主案例：M1
- 官方包：[`@browserbasehq/stagehand`](https://www.npmjs.com/package/@browserbasehq/stagehand)
- 官方资料研究：[Stagehand 4.5.0](../../evidence/tool-runs/stagehand/research-install-20261207.md)
- 本机运行记录：[M1-R02，2026-12-07](../../evidence/tool-runs/stagehand/m1-r02-20261207/run-record.md)
- 文章草稿：[10-stagehand.md](../../content/blog/drafts/tools/10-stagehand.md)

## 研究与本机运行

- npm 的稳定 `latest` 标签为 `4.5.0`（MIT）；`v3-latest` 仍为 `3.7.4`。v4 TypeScript 包要求 Node `>=22.18.0`；本次环境为 Node `v26.14.0`、npm `11.21.3`、Chrome `158.0.8127.108`。
- `@browserbasehq/stagehand@4.5.0` 安装在 `/private/tmp/stagehand-m1-20261207`，没有修改仓库依赖或锁文件。
- 使用本地 Stagehand 浏览器和确定性 `Page` 方法在合成 M1 Demo 执行一次 Gold → Silver 夹具转换。旧会话仍可用，但其 Gold-only 授权被拒绝；独立会员 Oracle 确认 M1-R02，Seed 时点的已领取优惠券仍有效。
- 当前进程没有模型 Provider 凭据，因此未运行 `observe`、`act`、`extract` 和 Agent 编排；没有调用外部模型、Browserbase Cloud 浏览器，也没有提出模型成本结论。
- 全页截图及转换前后快照只证明一次运行。其他 M1 规则、E1/S1、重复运行、M1 测试套件、CI 和 Provider 数据留存均未验证。

详见[运行记录](../../evidence/tool-runs/stagehand/m1-r02-20261207/run-record.md)、[运行 JSON](../../evidence/tool-runs/stagehand/m1-r02-20261207/m1-r02-stagehand.json)和[截图](../../evidence/tool-runs/stagehand/m1-r02-20261207/m1-r02-stagehand.png)。

## API 边界

当前 v4 SDK 提供 `observe`、`act` 和 `extract` 原语，已移除 `agent()`，编排需由调用方提供。本地浏览器不能使用 Browserbase Model Gateway 或其托管缓存；本地 AI 调用需要 Provider API Key 或调用方提供的模型回调。详见 [v3→v4 迁移指南](https://docs.stagehand.dev/v4/migrations/v3)、[模型配置](https://docs.stagehand.dev/v4/configuration/models)和[缓存指南](https://docs.stagehand.dev/v4/best-practices/caching)。
