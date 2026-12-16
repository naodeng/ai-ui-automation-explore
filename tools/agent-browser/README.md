# Vercel agent-browser

**状态：E1/M1/S1 有限范围本机 UI 试跑完成；未覆盖路径仍标为 NOT RUN，工具文章为 draft / unverified。**

- 官方仓库：[vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser)
- 研究草稿：[content/blog/drafts/tools/04-agent-browser.md](../../content/blog/drafts/tools/04-agent-browser.md)
- 汇总运行证据：[agent-browser 2026-12-04](../../evidence/tool-runs/agent-browser/agent-browser-run-20261204.md)

## 已核实与已运行

- 2026-12-04 核对官方仓库：版本 0.45.0、Apache-2.0；npm 包声明 Node.js `>=22.0.0`，README 列出 macOS ARM64 支持。
- 本机：macOS 27.2.1 / arm64、Node 26.14.0、npm 11.21.3、Google Chrome 158.0.8127.108。固定版本 CLI 已实际启动；没有调用模型。
- E1：读取 99 元和 100 元报价、创建沙盒订单、模拟支付、取消订单，并验证优惠券释放后可再次报价；独立 Oracle 核对账本。相同幂等键重放及非法终态组合仍为 `NOT RUN`。
- M1：运行 Silver→Gold、Gold→Silver 和旧会话鉴权，重放重复/过期事件，并推进至历史优惠券到期边界；独立授权和会员 Oracle 核对。延迟传播 SLA 与 Platinum→Gold 为 `NOT RUN`。
- S1：读取开售前状态、到开售时刻、完成预约、推进 30 秒释放、重试并模拟成功；独立 Oracle 核对库存桶、订单和流水。开售前尝试、容量、并发、相同 key 重放和取消分支为 `NOT RUN`。
- 本轮没有调用模型，也没有执行测试套件、截图/Trace、网络遥测捕获或 CI。
- 官方[安全文档](https://agent-browser.dev/security)说明限制功能需显式启用。本次把浏览器域名限制为 `127.0.0.1`；此选项不是操作系统网络防火墙。

## 未验证范围

- 遥测与其他进程外发流量：UNVERIFIED。本轮未做网络捕获，不能证明不存在外发。
- 官方推荐的全局安装和 `agent-browser install` 未在本轮执行；本轮使用固定版本离线 `npm exec` 和本机 Chrome。
- 主机网络隔离与任意页面上的安全性均未评估。

文章目前是 `draft / unverified`，尚未经过 Technical、QA、Editorial Review 或人工批准。
