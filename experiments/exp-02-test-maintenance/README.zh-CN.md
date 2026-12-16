# EXP-02 隔离维护对照

[English](README.md)

五个固定业务故障在本地合成 Demo 的临时副本中运行。E1 的五种 UI 变体覆盖定位器、DOM、文案、时序和交互流程变化。对照使用独立 Oracle 核对结果。

```sh
npm run test:exp02:faults
npm run test:exp02:ui
```

临时副本位于 `test-results/exp-02-sandboxes/`，运行结束后清理。原始 Playwright 结果和故障观察保留在 `test-results/`。临时副本无法提供宿主或网络隔离。调用模型或 Healer 前需审批并审查生成代码。见 [研究报告](../../reports/experiments/EXP-02-test-maintenance.zh-CN.md)。

## 范围

- 业务变体包含 E1 报价边界、订单金额，M1 旧会话授权，以及 S1 开售前拒绝、取消后的库存释放。每项均从未修改的源码复制并仅替换一个匹配片段。
- UI 变体仅覆盖 E1。时序变体用浏览器 Fake Clock 验证延迟，流程变体使用确认对话框，取消和确认均核对订单 Oracle。
- 对照证明预设故障和变体可复现。人工、AI、Healer 修复和耗时比较仍需单独执行。
