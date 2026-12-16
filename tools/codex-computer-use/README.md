# Codex Computer Use / Browser Use

**状态：官方资料核查和精确大纲已完成；本机入口/权限与 Demo 实测为 `NOT RUN`，等待原生 Browser Use 入口和范围批准。**

- 文章级别：专题篇
- 主案例：M1
- 官方参考：https://help.openai.com/en/articles/20001510-manage-browser-and-computer-use-in-your-enterprise-workspace
- 编辑草稿：[`content/blog/drafts/tools/05-codex-computer-use.md`](../../content/blog/drafts/tools/05-codex-computer-use.md)
- 官方研究记录：[Research + Installation Verification](../../evidence/tool-runs/codex-computer-use/research-20261204.md)

## 任务

## 已核对

- Codex Browser Use 是宿主功能：内置 Browser 随桌面应用自动提供；`@Browser` 可指定本机网页操作。Computer Use 另受桌面应用设置、macOS Screen Recording/Accessibility 和工作区策略控制。
- 不能与 OpenAI API 的 Computer Use 混为一谈；API 由集成方实现驱动、审批、会话和清理。
- 独立 CLI 版本/许可证不适用；官方 Changelog 版本不代表本机安装版本。遥测、权限和安装状态未本机验证。
- 当前 agent tool registry 没有原生 Codex `@Browser` / `@Computer` 操作工具；只有独立 CUA 插件，不可据此声称已测试 Codex 功能。

## 下一步门禁

在原生 `@Browser` 入口可用且对一次本机 M1-R02 截图流程获得人工批准后，才操作 `127.0.0.1:4180`。不使用真实账号，不导入个人浏览器 profile，不启用 full CDP。目标观察和 Oracle 判据见[研究记录](../../evidence/tool-runs/codex-computer-use/research-20261204.md)。
