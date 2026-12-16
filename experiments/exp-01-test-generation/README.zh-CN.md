# EXP-01 测试代码生成准备

[English](README.md)

本目录提供 E1-R01、M1-R02、S1-R01 的三份候选任务输入和确定性 Playwright 对照。对照核对本地合成服务的独立 Oracle，只用于确认任务和真值可用，不代表人工计时或模型结果。

## 本地命令

```sh
node experiments/exp-01-test-generation/task-pack.mjs E1
node experiments/exp-01-test-generation/task-pack.mjs M1
node experiments/exp-01-test-generation/task-pack.mjs S1
npm run test:exp01:control
```

对照启动三个本地 Demo，结果写入 Git 忽略的 `test-results/exp-01-control/`。每次运行创建独立业务 Run。给参与者提供对应任务包，不提供对照代码、现有测试或评分材料。导出命令本身不提供文件和网络隔离。

## 任务与评分

- E1-R01：验证 99/100 元 C20 边界，核对对应报价。
- M1-R02：验证金级降为银级后的旧会话授权，核对会员事件与授权 Oracle。
- S1-R01：验证服务端开售前拒绝，核对库存和订单 Oracle。
- 评分、拟议分组和审批边界见 [EXP-01 报告](../../reports/experiments/EXP-01-test-generation.zh-CN.md)。模型、数据流、预算和权限须单独批准。现有对照不计入人工或模型组。
