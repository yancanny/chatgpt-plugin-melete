# Melete — ChatGPT 桌面插件（MCP App）

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** 帮你复盘一段你明确选定的 AI 协作记录——从「人用 AI」「AI 对你」「与社会」「自己」四个方向照见具体事实与判断，并留下一个可检验的小实验。

> **Melete 2026.12.30 · Mneme Pro · 0.6.14 · 开发预览**

## 目标平台与验证状态

目标桌面端为 **ChatGPT 桌面 Work** 与 **Codex**，以单插件市场仓结构打包（`.agents/plugins/marketplace.json` → `plugins/melete`）。

| 项目 | 状态 | 说明 |
| --- | --- | --- |
| 本机 MCP stdio 服务（`plugins/melete/server.mjs`） | **已实测** | 已用 Node.js、MCP SDK 客户端与 `node --test test/*.test.mjs` 验证，运行零第三方依赖。 |
| MCP App 界面（九语、八文明、浅深色、320–1280px） | **已实测** | 已在本机 Chrome iframe + 真实 stdio MCP 进程下用虚构数据验证与人工看图核对。 |
| 长图 (PNG) 与离线 HTML 导出 | **已在 Chrome 实测** | 用合成报告验证公开 PNG、HTML 自我观察开关、安全转义和多页导出。 |
| 真实 ChatGPT Work / Codex 桌面端安装与入口 | **待验证** | 真实桌面 Work 与 Codex 内的插件加载、全局/会话双入口表现及真实模型联调待宿主实机验证。 |

## 运行要求

- **Node.js**（建议 v22 及以上；已在 Node.js 24 实测）。

**Codex CLI · 从 `v0.6.14` 标签试用**

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete --ref v0.6.14
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.6.14.html`

## 首次使用与材料选择

1. 从桌面插件入口打开 **Melete**。可在「更多」中填写意图，再点击「开始复盘」，会在独立只读任务中回看本机可用的最近 30 天 Codex 对话。Melete 先在本机脱敏，再把摘要交给模型。
2. 在聊天中复盘时，请选定当前对话里的材料。该入口使用宿主当前模型，也可参考宿主提供且已获授权的内置历史或记忆。
3. 保存后可在「记录」按四域阅读和展开出处。用「刷新记录」加载新复盘。

## 本机保存与导出范围

- **复盘记录：** 保存在 `~/.melete/chatgpt/reviews/melete-<uuid>.json`（权限 `0600`）。
- **导出文件（PNG / 离线 HTML）：** 保存在 `~/.melete/chatgpt/exports/Melete-<uuid>.*`。默认导出完整的自由复盘。关闭隐私选项后，只导出公开观察和基于公开卡片的自由复盘。HTML 默认还包含自我观察。 导出不含原文出处、总评、下次实验和原始对话。公开分享前请核对内容。
- 插件在本机保存复盘和导出文件。模型请求遵循 Codex 或 ChatGPT 的宿主设置。

## 清理与卸载

- **清空复盘记录：** 打开「设置 → 清空本插件记录」并二次确认。仅删除 `~/.melete/chatgpt/reviews/` 下本插件生成的 `melete-<uuid>.json`，不影响原始对话与其他文件。
- **删除导出文件与全部本机数据：** 如需一并移除已导出的 PNG/HTML，可手动删除 `~/.melete/chatgpt/` 目录。
- **卸载：** 在桌面插件设置中停用或移除 **Melete**，并按需删除本地仓库目录。

## 许可

- 代码：自 v0.2.0 起许可证从 Apache-2.0 切换为 **MITNC-1.1**（自定义源码可用许可，`LicenseRef-MITNC-1.1`，见 `LICENSE`、`NOTICE`）；此前按 Apache-2.0 发布的旧版与副本仍保留原授权。
- 照见图谱与文档：CC-BY-4.0

## 选择适合你的 Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
