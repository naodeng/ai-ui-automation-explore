# agent-browser 0.45.0：E1 / M1 / S1 本机评估

## 结论

**有限范围 PASS**：官方 `agent-browser` 0.45.0 CLI 可在本机合成 Demo 中执行有界 UI 操作、读取交互快照并保存页面文本；E1、M1、S1 的部分用户路径与独立只读 Oracle 对齐。未调用模型、未访问第三方站点、未触发真实付款/购买/会员变更。

这是一轮手工工具试跑，不是完整契约回归、CI 集成、视觉评估或安全审计。以下明确项仍为 `NOT RUN`：E1 相同幂等键重放与非法终态操作；M1 延迟传播 SLA、Platinum→Gold；S1 开售前尝试、重复幂等键、容量/并发与取消释放；网络遥测捕获、截图/Trace、跨工具对比。

## 环境与约束

- 日期：2026-12-04（Asia/Shanghai）；仓库分支 `develop`。
- 官方包：`agent-browser@0.45.0`；运行时版本输出为 `agent-browser 0.45.0`。官方仓库元数据记录许可证 Apache-2.0；Node 26.14.0、npm 11.21.3、macOS 27.2.1 arm64、Google Chrome 158.0.8127.108。
- 固定 CLI：`env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --offline --yes --package=agent-browser@0.45.0 -- agent-browser`。
- 会话：首次 E1 `ab-e1-69716dc62f02`；合并试跑 `ab-suite-69716dc62f02`。本机 Chrome：`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`。
- 浏览器启动参数包含 `--allowed-domains 127.0.0.1`；它限制 Chromium 页面与资源请求，不是操作系统网络防火墙。本轮未捕获进程网络流量，遥测为 `UNVERIFIED`。
- 三个 Demo 分别只在 `127.0.0.1:4179`、`:4180`、`:4181` 访问；所有业务数据均为仓库内合成 Seed 和进程内存 Run。
- 页面按不可信内容处理；没有启用 `eval`、任意 shell 或外部模型调用。快照/页面文本与只读 Oracle 分开保存。

## 命令与执行结果

下列会话中的 `agent-browser` 调用（包括 `snapshot -i --json`、`click @eN`、`select @eN ...`、`get text body`、`open`、`close`）均返回 **exit 0**；每次页面状态切换后重新取快照。Oracle 用 `curl --fail-with-body -sS <本机只读 GET>` 读取并保存，返回 **exit 0**。初始 E1 窄切片包含完整命令、输出及沙箱限制细节，见[原始 E1 记录](e1-28ca9981-7a60-4188-b391-36058f647fc6/RUN.md)。

固定调用形式：

```bash
env npm_config_cache=/private/tmp/agent-browser-npm-cache npm exec --offline --yes --package=agent-browser@0.45.0 -- agent-browser \
  --session ab-suite-69716dc62f02 --allowed-domains 127.0.0.1 <command>
```

服务命令：`npm run dev`（E1，端口 4179）、`npm run dev:m1`（M1，4180）、`npm run dev:s1`（S1，4181）。首次沙箱内安装以 exit 124 超时，本地监听与 CLI socket 在沙箱内分别因 `EPERM` 退出 1；按仓库规则停止沙箱重试，在获批的一次性本机执行中固定版本启动成功。未调整沙箱或使用 `--no-sandbox`。

## 运行与独立 Oracle

| 案例 / Run ID | UI 操作与观察 | 独立 Oracle 结果 | 状态与证据 |
|---|---|---|---|
| E1 `e1-28ca9981-7a60-4188-b391-36058f647fc6`；Seed `e1-threshold`；Fake Clock `2026-11-23T10:00:00Z` | 99 元时无折扣、应付 99 元；100 元时折扣 20 元、应付 80 元；创建本地沙盒订单。 | 报价与 UI 一致；订单 `sandbox_created`、应付 8000 分、C20 `reserved`。 | E1-R01 / R02 抽样 PASS。证据见[原始记录](e1-28ca9981-7a60-4188-b391-36058f647fc6/)。 |
| E1 `e1-b5931843-f4fe-4c4e-a711-d15c77ad4540`；同 Seed/时钟 | 确认订单、模拟支付。 | 订单 `sandbox_paid`，应付 8000 分，优惠券 `sandbox_redeemed`，账本有对应兑换事件。 | E1-R04 支付路径 PASS。见[e1-pay-20261204](e1-pay-20261204/)。 |
| E1 `e1-d71fd932-0244-4404-b77d-50cf3d543d2f`；同 Seed/时钟 | 创建沙盒订单、取消、返回结算并再次取报价。 | 订单 `cancelled`；C20 从 `reserved` 释放为 `available`；新报价仍为 10000/2000/8000 分。 | E1-R04 取消与复用路径 PASS。见[e1-cancel-20261204](e1-cancel-20261204/)。 |
| M1 `m1-5c76d01d-99b5-418f-b57e-3b5c82bfacd7`；Seed `m1-gold-to-silver`；Fake Clock 从 `10:00:00Z` 到 `10:00:30Z` | Gold Run 重放当前版本 v5 和旧版本 v4；推进 30 模拟秒。 | v5 被标记 `duplicate`、v4 为 `older`，等级/版本保持 Gold/v5；历史优惠券恰在 10:00:30 到期。 | M1-R03/R04 的指定边界 PASS。见[m1-slice-20261204](m1-slice-20261204/)。 |
| M1 `m1-2edbe42b-6ced-4e3f-8dcb-313d3de1f251`；Seed `m1-gold-to-silver` | Silver→Gold 场景。 | 独立授权 Oracle 允许当前会话访问 Gold-only；等级 Gold、事件 v6，迁移已应用。 | M1-R01 PASS，UI/Oracle 证据在同目录。 |
| M1 `m1-cae0b5ef-5359-441e-a1f2-c820ac3461c3`；同 Seed | Gold→Silver 场景，继续使用旧会话检查 Gold-only。 | 有效等级 Silver、事件 v6；旧会话请求被拒绝。 | M1-R02 PASS，见 `gold-to-silver-ui.txt`、`oracle-gold-to-silver.json` 和 `authorization-gold-to-silver-old.json`。 |
| S1 `s1-f7fa5cb9-c3a8-4323-befa-b20d5aefb268`；Seed `s1-100-stock`；Fake Clock `09:59:50Z` 起 | 读取未开售状态；UI 推进 10 次 × 1 秒到 10:00；预约一件、推进 30 秒触发过期、重试预约并模拟完成。 | 开售时库存 100；首次预约转 `available→reserved`，30 秒时转 `reserved→released→available`；第二单成功后为 available 99 / sold 1 / reserved 0，库存总量仍为 100。 | S1-R05 的超时、重试、完成路径 PASS；S1-R03 只观察到一笔成功，不能证明重复请求限制。见[s1-slice-20261204](s1-slice-20261204/)。 |

E1 新增 Oracle 请求示例：

```bash
curl --fail-with-body -sS 'http://127.0.0.1:4179/__test/oracle/checkout?run_id=e1-d71fd932-0244-4404-b77d-50cf3d543d2f&seed_id=e1-threshold&user_id=user_e1' > evidence/tool-runs/agent-browser/e1-cancel-20261204/oracle-coupon-reuse.json
```

退出码 0。Oracle 显示取消订单、释放事件、优惠券可用和后续报价，不依赖浏览器文本推断。

## 覆盖边界

- **E1：** 同一请求中的 99/100 元门槛、订单金额、一次模拟支付、一次取消与优惠券复用已观察。E1-R03 相同 idempotency key 重放、重复支付/取消和非法终态组合为 `NOT RUN`；本次 UI 每次刷新报价都会生成新 key，工具试跑未通过原始脚本或 `eval` 重放请求。
- **M1：** 银升金、金降银并拒绝旧会话、当前/旧事件重放和历史优惠券到期边界已观察。M1-R05 仅显示点击后立即读取到新状态，不是延迟传播 SLA 复测；30 秒内任意延迟的专项验证、Platinum→Gold 为 `NOT RUN`。
- **S1：** 开售前只读状态、到点开放、单用户预约/超时/重试/完成已观察。未在开售前尝试预约；相同幂等键重放、库存耗尽/并发、取消分支和生产负载为 `NOT RUN`。UI 单条成功不能证明容量、并发或防重复请求。
- 截图、Trace、网络 HAR、遥测、CI、稳定性重复轮次、成本/延迟基准和其他浏览器均未验证。无测试套件在本轮执行。

## 结束状态

agent-browser 浏览器会话用 `close` 结束（exit 0）；E1/M1/S1 服务均以 Ctrl-C 停止：E1 会话 exit 1，M1 与 S1 会话 exit 130。控制令牌清理后不存在；停止后确认 4179/4180/4181 没有监听进程。文章只推进为 `draft / unverified`，需后续 Technical、QA、Editorial Review 和人工批准。
