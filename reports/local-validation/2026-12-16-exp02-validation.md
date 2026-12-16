# 2026-12-16 EXP-01/02 本地验证

## 结果

| 命令 | 退出码与范围 |
|---|---|
| `PYTHONDONTWRITEBYTECODE=1 .venv/bin/python scripts/validate_project.py` | 0，静态通过 |
| `PYTHONDONTWRITEBYTECODE=1 .venv/bin/python -m unittest discover -s tests -q` | 0，76 项通过 |
| `node scripts/evaluation/update-baseline-inventory.mjs --check` | 0，36 项匹配 |
| `npm run typecheck` | 0 |
| `npm test` | 0，54 项 Node、36 项 Playwright 基线通过 |
| `npm run test:exp01:control` | 0，3 项确定性 Oracle 对照通过 |
| `npm run test:exp02:faults` | 0，5 项业务故障的基线与故障差异均符合预期 |
| `npm run test:exp02:ui` | 0，5 项 E1 UI 变体通过 |

环境为 Node 26.15.0、npm 11.21.3、Python 3.9.6、Playwright 1.65.1。工作树在 `014b2c7` 基础上有未提交修改。源码指纹 `facb51b4ae201431f1f0b45848e6d3d764ca2f36b15cf85a7598bf2dcd48fe45`。

- [基线摘要](2026-12-16-baseline-exp02-facb51b4.json)对应会话 `74b04091-7033-423e-afa3-90f43c004942`，SHA-256 `ee48f192febca7d36b4a9ba96201695cf3506d1775934b8a58ec0650494c7fb3`。
- [对照摘要](2026-12-16-exp02-controls.json)记录业务 Run、故障源文件哈希、Oracle 事实与附件哈希，SHA-256 `b64594aa857853f04a3d30622ff40cddc7606ca7ee21eeaee34bd1e47db7bd5b`。
- 原始输出位于本地 `test-results/exp-01-control/`、`test-results/exp-02-faults/` 和 `test-results/exp-02-ui/`。原始附件须复核后再分享。

## 修正记录

首次运行 UI 对照时五项失败。根因是 E1 页面入口误写为 `/cart`，服务返回 404。现已将任务包与 UI 对照改为 `/`，增加入口回归并重跑通过。首次失败的 Playwright 临时 Trace 已被重跑覆盖，以上失败依据当时的命令输出记录。

## 限制

测试证明固定故障与变体可复现。人工计时、模型生成、Healer 修复、正式候选的故障检出率及 CI 可用率仍为 `NOT RUN`。临时副本不提供宿主或网络隔离，正式实验须核对权限、数据去向和预算并取得批准。
