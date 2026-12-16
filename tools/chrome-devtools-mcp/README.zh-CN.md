# Chrome DevTools MCP

**状态：已完成一次隔离的本机 S1 诊断运行；工具评估和文章仍处于 draft。**

- English companion: [README.md](README.md)
- 主案例：S1
- 官方项目：[Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp)
- 研究与运行记录：[2026-12-05](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/run-record.md)
- 文章草稿：[09-chrome-devtools-mcp.md](../../content/blog/drafts/tools/09-chrome-devtools-mcp.md)

## 研究与运行

- 核对并固定 `chrome-devtools-mcp@1.15.0`（Apache-2.0）；只安装在临时目录，没有加入本仓库依赖。运行环境为 Node `v26.14.0`、npm `11.21.3` 和 Google Chrome `158.0.8127.108`。
- 使用官方 MCP 客户端直接连接服务端，采用 headless、隔离的 Chrome Profile，仅允许本机 URL；关闭使用统计、更新检查和 CrUX，禁用页面脚本求值与文件导航工具，并启用网络 Header 脱敏。没有连接模型或 Codex MCP Host。
- 完成一次 S1 开售前页面观察和 Performance Trace。页面显示可用库存 100、无订单和库存流水、预约按钮禁用。独立只读 Oracle 对 Run `s1-bbae1bb5-a0cf-4308-8372-22d185cfbed7` 得到一致结果。
- 捕获的 13 条浏览器请求全部指向 `127.0.0.1`；12 条返回 200，浏览器请求 `/favicon.ico` 返回 404。单次实验室 Trace 记录 LCP 77 ms、CLS 0.00。这些属于诊断观察，不是基准测试或完整 S1 测试。
- 未运行仓库测试、开售与预约流程、其他 S1 规则、E1/M1、重复稳定性、CI、Codex Host 配置或 HAR 导出；外部进程网络出口未核实。唯一观察到的问题是 favicon 404，尚未复现其更广泛影响。

详见[脱敏 MCP 会话结果](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/s1-mcp-session-results.json)、[截图](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/s1-pre-sale.png)和[压缩 Trace](../../evidence/tool-runs/chrome-devtools-mcp/s1-pre-sale-20261205/s1-pre-sale-trace.json.gz)。

## 下一道门槛

审阅文章草稿，再决定是否追加一条有界的 S1 路径。当前证据只覆盖一次开售前诊断 Run；不能据此推断业务规则覆盖、CI 就绪、性能稳定性或生产环境适用性。
