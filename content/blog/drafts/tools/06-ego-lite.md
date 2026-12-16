---
title: "ego-lite / ego-browser Skill 实战：从浏览器操作到可维护的 UI 自动化测试"
slug: "ego-lite"
series: "AI 驱动的 Web UI 自动化测试工具实战"
tool: "ego-lite / ego-browser Skill"
depth: "完整篇"
priority: "P0"
status: "draft"
reference_entry_checked_at: "2026-12-04"
source: "https://github.com/citrolabs/ego-lite"
primary_case: "M1"
tags: ["QA", "UI自动化", "AI测试", "工具实战"]
---

# ego-lite / ego-browser Skill 实战：从浏览器操作到可维护的 UI 自动化测试

ego-lite 是面向人和 AI Agent 的本地浏览器应用。Agent 通过 `ego-browser` Skill 在自己的 TaskSpace 中读取页面结构、导航和操作；人可以继续使用自己的浏览空间。对 QA 来说，它适合探索本地 Web 流程和观察交互状态，不能单独充当业务 Oracle，也不是 Playwright Test 这样的持续回归 Runner。

本文依据 2026-12-04 核对的官方资料与一次本机 M1-R02 合成场景编写。实测只覆盖一次 Gold→Silver 降级后的旧会话授权；没有调用模型、创建订单、访问真实站点、捕获网络遥测或运行测试套件。

## 安装与版本

核查时官方最新 Release 为 v2.2.1（2026-11-16），仓库许可证为 MIT。官方 README 列出 macOS 和 Windows；Linux 仍在 roadmap。官方提供两种入口：下载 Ego Lite 应用，或只安装 Skill：

```bash
npx skills add citrolabs/ego-lite
```

官方说明首次使用 Skill 执行浏览器任务时会引导安装 Ego Lite 应用；首次启动还会询问是否迁移 Chrome 数据。迁移会带入既有登录、Cookie、扩展和书签。QA 评估应避免导入个人浏览器数据，用合成账号和本地目标运行。

本机已有 `ego-browser`。运行 `ego-browser skill` 得到 `ego-browser usage guide v2.2.1 (macos)`；Ego Lite Host 能在 Full Access 下启动空白 TaskSpace。我们没有运行 `npx skills add`，也没有单独读取 App bundle build number，因此这轮验证的是现有 Skill/Host 可启动，不是全新安装流程。

官方 README 声称浏览数据和 Cookie 保存在本机，并将数据收集描述为较窄的产品信号（例如是否设为默认浏览器）。本轮没有抓包或系统级网络审计，遥测结论仍是 **UNVERIFIED**。不能把产品说明改写成我们已经证明“没有外发流量”。

## 运行方式与工具定位

ego-browser 通过 Node.js API 控制 Ego Lite Host。开始前先运行 `ego-browser skill`，再按当前指南使用 TaskSpace 和 Page API。页面 Snapshot 提供结构化文本；截图可保留视觉状态。Skill API 不是 Playwright，不能因为有相似的 `click`、`goto` 命名就直接套用 Playwright 的 locator、expect 或 context API。

本机 M1 实测的核心调用如下。示例里的 CSS 选择器是依据这份 Demo 的 Gold→Silver 场景卡片确定的，换到其他页面必须重新核实：

```js
const task = await taskSpace("M1-R02");
const page = task.page("p1");
await page.goto("http://127.0.0.1:4180/");
console.log(await page.snapshot());

const selector =
  ".scenario-list > article.scenario-row:nth-of-type(2) button.scenario-action";
await page.click(selector, { label: "Run Gold to Silver downgrade" });
console.log(await page.snapshot({ scope: "full_page" }));
```

真实运行分成多次 `ego-browser nodejs` 调用：先创建 TaskSpace、读取初始 Snapshot，再点击已确认的场景按钮，最后保存 Snapshot 和全页截图。工作结束后另开一条脚本调用 `task.finish({ keep: [] })` 关闭页面。完整运行和 Oracle 结果见[脱敏记录](../../../../evidence/tool-runs/ego-lite/m1-r02-20261204.json)；[截图](../../../../evidence/tool-runs/ego-lite/m1-r02-20261204.png)显示本地 UI 状态。

## M1-R02：降级后检查旧会话

### 契约和步骤

M1-R02 的合成规则是：Gold 降到 Silver 后，旧会话不能再发起新的 Gold-only 购买。它只允许变更本地测试 Fixture；不接触真实会员或支付数据。

1. 在本地 Demo 打开一个 Gold Fixture，确认旧会话标记为可用。动作前独立读取 `/api/state` 和 `/api/oracle`；等级为 Gold、事件版本 v5，旧会话授权尚未观测。
2. 在 ego-browser TaskSpace 中运行 Gold→Silver 场景。Demo 应用 `renewal_failed_at_period_end`，保留旧会话，并探测该会话发起 Gold-only 购买的授权结果。
3. 从浏览器之外读取 `/api/state`、`/api/oracle` 和 `/api/authorization?session_kind=old`，核实页面观察之外的服务端事实。

### 一次运行结果

本次合成 Run ID 为 `m1-6e346b0d-7435-46ab-a49b-e204fc0be33a`，Seed 为 `m1-gold-to-silver`。Ego Lite 页面显示当前等级 Silver、事件版本 v6、旧会话仍可用，Gold-only 授权拒绝。独立 Oracle 返回 `decision: denied`、`effective_tier: silver`、`event_version: 6`；会员事件账本记录 v6 从 Gold 到 Silver 的 `renewal_failed_at_period_end`。历史优惠券在 Seed 时点仍为 `valid_at_seed`。这轮没有推进模拟时钟，也没有提交购买。

**结论：本次单次运行对 M1-R02 为 PASS。** 旧会话仍然存在而授权被拒绝，说明本案例观察的是服务端有效等级下的授权判断，不是通过销毁旧会话令牌来制造拒绝。这个结果只适用于该合成 Run，不能推断生产系统表现。

测试前页面首次加载产生 Run `m1-f39e48f9-d4c2-4a3e-b6d7-5abd3b347380`；点击降级场景后 Demo 创建独立 Run `m1-6e346b0d-7435-46ab-a49b-e204fc0be33a`。动作后 URL 更新到了新 Run。截图与 JSON 记录均保存在本仓库 `evidence/tool-runs/ego-lite/`。

## 从探索走向回归

一次 Agent 操作可以帮助 QA 快速理解页面、发现需要验证的状态，并记录稳定步骤；持续回归仍应转成确定性测试：

- 固定 Seed、账号和模拟时钟，明确每个测试的前置状态。
- 使用稳定定位器与显式断言；对关键授权结论直接查询独立 Oracle。
- 让 Playwright Test 执行可重复流程，把浏览器探索产生的截图作为辅助证据，而不是业务正确性的唯一证明。
- 在稳定之前重复运行，记录 Run ID、工具版本、截图和失败原因；未经验证的步骤不要直接塞进 CI。

本轮没有把 ego-browser 操作自动转换成 Playwright 测试，也没有运行 Playwright 或项目测试套件。因此稳定性、CI 适配和失败重试行为均为 **NOT RUN**。

## 权限与证据边界

ego-lite 的产品设计强调人和 Agent 共用浏览器状态、各自在独立 Space 中工作。对测试工具而言，Space 有助于减少标签页和任务相互干扰；它不等于对真实登录态的安全隔离证明。官方文档也说明可以继承浏览器登录态，所以应把页面内容当作不可信输入，Agent 只能访问任务允许的域名和合成数据。

本次仅打开 `127.0.0.1:4180`，不迁移 Chrome 数据、不访问外网、不调用模型。浏览器 Snapshot 和截图证明 UI 所显示的状态；业务结论由 Demo 的只读 Oracle 独立核验。未测指标包括遥测、真实 Profile 隔离、工具速度、Token 成本、连续多次成功率和多案例覆盖。

## 常见问题

### ego-browser Skill 可以脱离 Ego Lite 应用运行吗？

官方提供只安装 Skill 的方式，但其 Quick Start 说明首次执行浏览任务时仍要安装 Ego Lite 应用。因此 Skill 是连接层，实际浏览器 Host 仍是运行条件。本机验证的是既有安装可启动，不是全新机器的安装路径。

### TaskSpace 是否保证 Agent 无法接触用户登录态？

不能据本轮结果这样承诺。TaskSpace 让不同 Agent 任务有各自空间，官方同时把复用登录浏览器状态作为产品能力。我们的实验没有导入或访问个人 Profile，也没有进行权限隔离审计。

### 截图能证明 M1-R02 通过吗？

不能单独证明。截图和 Snapshot 记录了 UI 呈现；本次通过依据是独立 Oracle 对旧会话授权返回拒绝、有效等级为 Silver。其他案例同样需要其对应的业务账本或服务端 Oracle。

### 如何把探索步骤放进 CI？

不要直接把自然语言操作当作回归测试。把验证过的稳定步骤改写成 Playwright Test，固定 Fixture、时间和定位器，并把独立授权 Oracle 纳入断言。本次没有完成转换或 CI 验证。

## 结论

当 QA 需要在本地或授权环境中和 Agent 并行探索页面，并且确实需要现有浏览器状态时，ego-lite 值得纳入评估。它能否减少任务步骤或提升成功率，需要按组织环境测量；本轮没有做速度、成本或对比基准。对本地 M1-R02，浏览器操作和独立 Oracle 在单次运行中一致。持续回归仍应由确定性 Runner、稳定测试数据和业务断言承担。

## 参考与复核材料

- [ego-lite 官方仓库与 README](https://github.com/citrolabs/ego-lite)
- [v2.2.1 官方 Release](https://github.com/citrolabs/ego-lite/releases/tag/v2.2.1)
- [ego-browser Skill](https://github.com/citrolabs/ego-lite/blob/main/skills/ego-browser/SKILL.md)
- 本地规则：[M1 合同](../../../../contracts/cases/M1.yaml)；[M1 Demo 说明](../../../../demos/membership-lifecycle/README.zh-CN.md)
- 运行证据：[M1-R02 JSON](../../../../evidence/tool-runs/ego-lite/m1-r02-20261204.json)、[全页截图](../../../../evidence/tool-runs/ego-lite/m1-r02-20261204.png)、[安装核验](../../../../evidence/tool-runs/ego-lite/research-install-20261204.md)
