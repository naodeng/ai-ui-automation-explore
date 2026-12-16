# 业务规则与测试追踪矩阵

## 范围与状态

本矩阵对应 `contracts/cases/` 中 14 条 `approved_for_demo` 规则。2026-12-16 的本地确定性回归通过。最新范围见[本轮验证](../../reports/REVIEW_HARDENING_2026-12-16.zh-CN.md)。表中的 `PASS` 仅表示列出的合成路径通过；每条路径的历史证据和限制见对应 P2 评审。运行时的逐用例 Manifest、Oracle 响应与索引生成在 `test-results/p3-evidence/`，该目录会被 Git 忽略。

`—` 表示没有专门的该层用例。`NOT RUN` 表示未执行，`BLOCKED` 表示被依赖或权限阻断，`SKIPPED` 表示明确跳过，`UNVERIFIED` 表示证据不足。失败记录使用 `FAIL` 并保留原因。业务结论以只读 Oracle 为准。

## E1 电商结算

契约 [E1.yaml](../../contracts/cases/E1.yaml) · 评审 [P2 E1](../reviews/P2-E1-review.md) / [E1-R04](../reviews/P2-E1-R04-review.zh-CN.md)

| 规则 | Unit | API | UI | Oracle | 证据与状态 |
|---|---|---|---|---|---|
| E1-R01 | [100/99 边界](../../tests/unit/e1-checkout.test.ts#L5) | [报价边界](../../tests/e1/checkout.api.spec.ts#L10) | [100](../../tests/e1/checkout.ui.spec.ts#L192)、[99](../../tests/e1/checkout.ui.spec.ts#L285) | `checkout_quote` | [P2 E1](../reviews/P2-E1-review.md) · PASS |
| E1-R02 | — | [订单与报价一致](../../tests/e1/checkout.api.spec.ts#L42) | — | `order_ledger` | [P2 E1](../reviews/P2-E1-review.md) · PASS |
| E1-R03 | — | [相同幂等键](../../tests/e1/checkout.api.spec.ts#L42) | — | `order_ledger` | [P2 E1](../reviews/P2-E1-review.md) · PASS |
| E1-R04 | [不可用优惠券](../../tests/unit/e1-checkout.test.ts#L27) | [支付](../../tests/e1/checkout.api.spec.ts#L81)、[取消](../../tests/e1/checkout.api.spec.ts#L132)、[旧报价](../../tests/e1/checkout.api.spec.ts#L183) | [支付](../../tests/e1/checkout.ui.spec.ts#L192)、[取消](../../tests/e1/checkout.ui.spec.ts#L247) | `coupon_ledger` | [生命周期评审](../reviews/P2-E1-R04-review.zh-CN.md) · PASS |

运费与税费是否计入真实门槛仍待批准。E1-R02/R03 的幂等与账本断言位于 API 层。

## M1 会员生命周期

契约 [M1.yaml](../../contracts/cases/M1.yaml) · 评审 [P2 M1](../reviews/P2-M1-review.md)

| 规则 | Unit | API | UI | Oracle | 证据与状态 |
|---|---|---|---|---|---|
| M1-R01 | — | [银升金](../../tests/m1/membership.api.spec.ts#L41) | [升级状态](../../tests/m1/membership.ui.spec.ts#L5) | `membership_authorization` | [P2 M1](../reviews/P2-M1-review.md) · PASS |
| M1-R02 | — | [降级旧会话](../../tests/m1/membership.api.spec.ts#L81) | [降级状态](../../tests/m1/membership.ui.spec.ts#L5) | `membership_authorization` | [P2 M1](../reviews/P2-M1-review.md) · PASS |
| M1-R03 | — | [精确到期边界](../../tests/m1/membership.api.spec.ts#L174) | [到期文案](../../tests/m1/membership.ui.spec.ts#L79) | `entitlement_ledger` | [P2 M1](../reviews/P2-M1-review.md) · PASS |
| M1-R04 | — | [重复与旧事件](../../tests/m1/membership.api.spec.ts#L137) | [重放状态](../../tests/m1/membership.ui.spec.ts#L5) | `membership_events` | [P2 M1](../reviews/P2-M1-review.md) · PASS |
| M1-R05 | — | — | [即时同步](../../tests/m1/membership.ui.spec.ts#L5) | `membership_state_and_fake_clock` | [P2 M1](../reviews/P2-M1-review.md) · PASS（即时路径）；延迟传播场景 `NOT RUN` |

M1-R03 的时间属于固定合成夹具。M1-R05 当前观测为 0 个模拟秒，不能据此推断真实网络或延迟传播表现。

## S1 商品秒杀

契约 [S1.yaml](../../contracts/cases/S1.yaml) · 评审 [P2 S1](../reviews/P2-S1-review.md)

| 规则 | Unit | API | UI | Oracle | 证据与状态 |
|---|---|---|---|---|---|
| S1-R01 | [开售前](../../tests/unit/s1-flash-sale.test.ts#L31) | [开售前拒绝](../../tests/s1/flash-sale.api.spec.ts#L26) | [开售前](../../tests/s1/flash-sale.ui.spec.ts#L5)、[开售边界](../../tests/s1/flash-sale.ui.spec.ts#L34) | `campaign_clock_and_order_ledger` | [P2 S1](../reviews/P2-S1-review.md) · PASS |
| S1-R02 | [库存桶](../../tests/unit/s1-flash-sale.test.ts#L45) | [101 请求有界并发](../../tests/s1/flash-sale.api.spec.ts#L227) | [串行售罄](../../tests/s1/flash-sale.ui.spec.ts#L121) | `flashsale_ledger` | [P2 S1](../reviews/P2-S1-review.md) · PASS（单进程） |
| S1-R03 | [用户限购](../../tests/unit/s1-flash-sale.test.ts#L71) | [成功后限购](../../tests/s1/flash-sale.api.spec.ts#L26) | — | `user_order_ledger` | [P2 S1](../reviews/P2-S1-review.md) · PASS |
| S1-R04 | [幂等重放](../../tests/unit/s1-flash-sale.test.ts#L88) | [相同键重放](../../tests/s1/flash-sale.api.spec.ts#L26) | — | `order_ledger` | [P2 S1](../reviews/P2-S1-review.md) · PASS |
| S1-R05 | [取消](../../tests/unit/s1-flash-sale.test.ts#L104)、[到期](../../tests/unit/s1-flash-sale.test.ts#L130) | [取消](../../tests/s1/flash-sale.api.spec.ts#L137)、[到期](../../tests/s1/flash-sale.api.spec.ts#L196) | [取消与超时](../../tests/s1/flash-sale.ui.spec.ts#L63) | `flashsale_ledger` | [P2 S1](../reviews/P2-S1-review.md) · PASS |

101 请求测试只覆盖一个本地内存 Node 进程。跨进程、数据库并发、负载与队列语义为 `NOT RUN` 或尚未定义，需按独立审批范围处理。

## 证据索引

- [P3-A 历史评审](../../reports/P3_A_REVIEW.md)与[基线汇总](../../evidence/tool-runs/playwright-mcp/p3-baseline-after-p4-20261203.json)记录历史提交的执行范围。
- 本轮 `npm test` 退出 0，49 项 Node 单测、36 项 Playwright 测试通过。14 条规则由显式注释汇总。见[本次基线摘要](../../reports/local-validation/2026-12-16-baseline-a064481b.json)和[门禁完善验证](../../reports/REVIEW_HARDENING_2026-12-16.zh-CN.md)。工作树为 `+dirty`，Manifest 同时记录源码指纹。
- 普通回归输出位于 `test-results/`，可按 Manifest 的业务 Run ID、Seed 和 Oracle 响应追踪。归档到 `evidence/` 前需要检查脱敏与人工复核。
