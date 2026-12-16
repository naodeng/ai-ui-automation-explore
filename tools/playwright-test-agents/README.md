# Playwright Test Agents

**Status: one isolated E1 workflow smoke is complete; the tool and article remain in draft, not fully verified.**

- Chinese companion: [README.zh-CN.md](README.zh-CN.md)

- 文章级别：完整篇
- 主案例：E1
- 官方参考：https://playwright.dev/docs/test-agents
- 编辑草稿：[`content/blog/drafts/tools/08-playwright-test-agents.md`](../../content/blog/drafts/tools/08-playwright-test-agents.md)

## 任务

1. 查官方版本、许可证、遥测和本地安装条件。
2. 在可重置 E1/M1/S1 Demo 中执行并保存真实证据。
3. 判断其对持续 UI 自动化、探索、视觉、诊断或评估的价值。
4. 更新博客草稿，经 QA Review 与人工批准后发布。

## Research, installation, and one E1 run

- Official docs describe Planner → Generator → Healer and support `npx playwright init-agents --loop=codex`. Definitions are instructions plus MCP tools; the host supplies the AI model.
- The repository pins `@playwright/test@1.65.1`; the official npm registry currently lists `playwright@1.65.2`. No dependency change was made.
- A temporary project generated the Codex definitions with the local 1.65.1 CLI, then ran Planner → Generator and a single E1-R01 boundary test. Final `test_run` and `test_debug` both passed 1/1. Independent Oracle values were 99 → 0 discount / 99 payable and 100 → 20 discount / 80 payable; orders remained 0.
- A separate deliberate stale-heading test failed 1/1, then Healer changed only the heading locator and reran it successfully 1/1. This does not prove broad healing accuracy. The generated Healer definition can alter assertions and mark tests `fixme`; do not activate it in the repository without a restricted workspace and human diff review.
- Full repository tests, repeated E1 runs, M1/S1, CI integration, provider retention, and telemetry were not verified. The candidate remains evidence, not a maintained test.
- See the [research and run record](../../evidence/tool-runs/playwright-test-agents/research-install-20261204.md), [E1 run artifacts](../../evidence/tool-runs/playwright-test-agents/e1-r01-20261205/), and [article draft](../../content/blog/drafts/tools/08-playwright-test-agents.md).

## Next gate

Review the candidate and decide whether to promote it into the maintained test suite. Keep the current claims scoped to this one synthetic Run; do not infer full tool coverage or CI readiness.
