# 架构与仓库边界

## 基本原则

1. Local-first：Demo、Runner 与主要证据默认本地。第三方模型与 Cloud Browser 需要独立审批。
2. 工具职责清楚：Test Runner / CLI / MCP / SDK / Agent / Computer Use / 诊断 / 基准环境不等同。
3. Playwright Test 是**确定性基线**，后续工具按角色比较增益，不把所有工具强制编成一套新的执行框架。
4. 业务 Oracle 与模型/视觉判断独立：E1 报价/订单/券账；M1 授权/会员事件/权益；S1 库存/订单/时钟。
5. 原历史包保存在 `archive/`（只读）；现行内容在 `contracts/`、`docs/`、`prompts/`、`tools/` 与 `content/blog/drafts/`。
6. 实验定义、样本、指标和结果使用可追溯的 Run 与 Oracle；各工具保留自身接入方式。统一的是研究记录格式和评价方法。

```text
ai-ui-automation-explore/
├── contracts/               # E1/M1/S1 + Finding/Evidence Schema
├── demos/                   # 已实现的三业务合成 Demo
├── fixtures/                # Seed、Fake Clock、重置约定与隔离实验样本
├── tools/                   # 24 个工具各有研究入口
├── tests/                   # 契约、单测、Playwright API/UI 与研究工具测试
├── experiments/             # 按研究问题分开的实验与本地干跑
├── evidence/                # 经脱敏审查后长期引用的证据
├── test-results/            # Git 忽略的每次运行产物与逐 Run 记录
├── playwright-report/       # Git 忽略的 Playwright 报告
├── docs/                    # 章程、Roadmap、架构、TDD、文章流程
├── prompts/lab/             # Codex P0–P7 实施任务
├── prompts/blog/            # 逐工具写作与审核任务
├── content/blog/drafts/     # 24 篇工具文章 + 4 篇长文草稿
├── content/blog/editorial/  # 内容计划和发布门禁
└── archive/                 # 原始两个历史包完整快照
```

## 开发与发文工作流

`批准规则 → TDD Demo → 基线 E2E → 实验协议与隔离样本 → 获批的研究实验 → 独立评估 → 更新对应博客草稿 → 技术/QA Review → 人工定稿 → 手动同步博客网站`。

常规测试写入 `test-results/`。CI 只上传校验过的运行元数据摘要；原始 Trace、截图和 HTML 留在运行环境。人工脱敏复核后才把需要长期引用的文件归档到 `evidence/`；测试不得覆盖历史证据。规则与测试的映射见 [追踪矩阵](../quality/CASE_TRACEABILITY.zh-CN.md)，阶段与验收见 [Roadmap](../project/ROADMAP.zh-CN.md)。

禁止开发脚本修改 `inaodeng.com`，也不允许为通过测试擅自改变规则或后端账本。不能用浏览器高频点击证明库存不会超卖。
