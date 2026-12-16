# agent-browser E1 本机窄切片

## 结果

**PASS（有限范围）**：E1-R01 的 99/100 元优惠门槛、E1-R02 的订单金额与报价一致；独立 Oracle 还确认订单创建后 C20 为 `reserved`。未验证 E1-R03 幂等重复提交，也未完成全部 E1-R04 生命周期。

## 环境与固定数据

- 日期：2026-12-04（Asia/Shanghai）。
- macOS 27.2.1，arm64；Node.js 26.14.0；npm 11.21.3；Google Chrome 158.0.8127.108。
- 工具：官方 `agent-browser` npm 包 0.45.0；CLI 输出 `agent-browser 0.45.0`。
- 契约：`contracts/cases/E1.yaml`，contract `1.0-demo`；Fixture：`fixtures/seed-manifest.json`，Seed `e1-threshold`，用户 `user_e1`，fake clock `2026-11-23T10:00:00Z`。
- Run ID：`e1-28ca9981-7a60-4188-b391-36058f647fc6`。
- 浏览器会话：`ab-e1-69716dc62f02`，已关闭。浏览器请求限制为 `--allowed-domains 127.0.0.1`，Chrome 使用系统安装路径。
- 未调用 LLM/模型；本机 agent-browser 会话仅访问 E1 loopback Demo；未模拟付款或发货。

## 沙箱限制记录

- 首次下载命令 `timeout 45s env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --yes --package=agent-browser@0.45.0 -- agent-browser --version` 在沙箱内以 **exit 124** 超时；相同固定版本命令经一次性授权后 **exit 0**。
- `npm run dev` 在沙箱内 **exit 1 / EPERM**（`127.0.0.1:4179`）；agent-browser 首次打开命令在沙箱内 **exit 1 / Operation not permitted**（无法创建本地守护进程 socket）。按项目规则停止重试，授权后仅访问 127.0.0.1 成功。

## 关键命令与结果

1. 版本核验：
   `env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --yes --package=agent-browser@0.45.0 -- agent-browser --version` — **exit 0**，输出 `agent-browser 0.45.0`。
2. 工具自带指南：`env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --offline --yes --package=agent-browser@0.45.0 -- agent-browser skills get core` — **exit 0**。
3. Demo 在获批执行后输出 `E1 combined listener ready`；以 Ctrl-C 停止时会话结束码为 1（SIGINT），停止后控制令牌文件不存在。
4. 会话命令 `env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --offline --yes --package=agent-browser@0.45.0 -- agent-browser session id --scope worktree --prefix ab-e1` — **exit 0**，返回 `ab-e1-69716dc62f02`。
5. 打开本地目标：
   `env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --offline --yes --package=agent-browser@0.45.0 -- agent-browser --session ab-e1-69716dc62f02 --allowed-domains 127.0.0.1 --executable-path "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" open http://127.0.0.1:4179/` — **exit 0**，返回 Run ID `e1-28ca9981-7a60-4188-b391-36058f647fc6`。
6. 后续 CLI 命令都使用前缀 `env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --offline --yes --package=agent-browser@0.45.0 -- agent-browser --session ab-e1-69716dc62f02 --allowed-domains 127.0.0.1`：
   - `snapshot -i --json` — **exit 0**。
   - `select @e9 "低于优惠门槛 · ¥99.00"` — **exit 0**；页面小计 ¥99.00、折扣 ¥0.00、应付 ¥99.00。
   - `select @e9 "达到优惠门槛 · ¥100.00"` 后执行 `get text body` — **exit 0**；页面小计 ¥100.00、折扣 ¥20.00、应付 ¥80.00。
   - `click @e8` 后执行 `snapshot -i --json` — **exit 0**，页面进入“沙盒订单待支付”；随后执行 `get text body` — **exit 0**，页面显示待模拟支付、优惠券已锁定。
   - `close` — **exit 0**，输出 `Browser closed`。
7. 独立 Oracle：
   `curl --fail-with-body -sS "http://127.0.0.1:4179/__test/oracle/checkout?run_id=e1-28ca9981-7a60-4188-b391-36058f647fc6&seed_id=e1-threshold&user_id=user_e1" > evidence/tool-runs/agent-browser/e1-28ca9981-7a60-4188-b391-36058f647fc6/oracle-after-order.json` — **exit 0**。返回 99 元报价（9900/0/9900 分）、100 元报价（10000/2000/8000 分）、订单 `sandbox_created`（8000 分）和优惠券 `reserved`。

99 元页面文本捕获使用 `... get text body > evidence/tool-runs/agent-browser/e1-28ca9981-7a60-4188-b391-36058f647fc6/ui-quote-99.txt; status=$?; ...`；文件已写入，但 zsh 外层包装因 `status` 是只读特殊变量而返回 **exit 1**。文件随后读取成功。包装错误不作为产品行为失败或通过的依据。

## 证据文件

- `ui-quote-99.txt`：99 元边界页面文本。
- `ui-quote-100.txt`：100 元边界页面文本。
- `ui-order-result.json`、`ui-order-result.txt`：创建订单后的 UI 快照与可见状态。
- `oracle-after-order.json`：独立只读账本响应，包含三个报价及订单/优惠券记录。

未运行测试套件。无截图、Trace、M1/S1、幂等重复提交、支付/取消、遥测网络捕获或 CI 验证。
