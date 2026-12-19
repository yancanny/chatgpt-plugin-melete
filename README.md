# Melete — ChatGPT Desktop Plugin (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** helps you look back at how you and AI worked together on a selected piece of conversation—separating what you steered, how the AI behaved, what reached the outside world, and what you noticed about yourself—and pick one concrete small experiment for next time.

> **GitHub · v0.1.0 · Preview**

## Target Surfaces & Verification Status

Target desktop surfaces: **ChatGPT Desktop (Work)** and **Codex**, packaged as a single-plugin marketplace repository (`.agents/plugins/marketplace.json` → `plugins/melete`).

| Area | Status | Notes |
| --- | --- | --- |
| Local MCP stdio server (`plugins/melete/server.mjs`) | **Verified** | Tested with Node.js, MCP SDK client, and `node --test test/*.mjs` (zero runtime dependencies). |
| MCP App UI (9 languages, 8 civilizations, light/dark, 320–1280px) | **Verified** | Tested in local Chrome iframe over real stdio MCP transport with synthetic data. |
| Local PNG & offline HTML export + privacy boundary | **Verified** | Verified H/A/S-only export, escaping, multi-page PNG rendering, and exclusion of domain `I`, sources, summary, and experiment. |
| Live install & panel entrypoints in ChatGPT Work / Codex desktop apps | **Pending** | Real desktop Work & Codex host rendering, global/thread entrypoint behavior, and live model invocation remain to be verified on target apps. |

## Requirements

- **Node.js** (v22 or later recommended; verified on Node.js 24).

**Codex CLI** (0.178.0-alpha.5)

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete@v0.1.0
codex plugin add melete@melete-desktop
```

`Open Melete` · `open_melete` · `ui://melete/review-0.1.0.html`

## First Use & Material Selection

1. Open **Melete** from the desktop plugin panel (or invoke the `melete` skill / `open_melete` tool in chat).
2. **Select your material explicitly in the current conversation** (paste or point to the specific excerpt you want to review). A global panel may run in its own empty thread—if no material is specified, Melete asks for an excerpt first.
3. Optionally expand **More** to write a debrief intention, then click **Start debrief**.
4. Melete uses **your current host model**. It never reads other chats, disk history, or workspace files, and does not switch models automatically.
5. Once the host finishes saving the debrief, click **Refresh records** to read the four domains (**You → AI**, **AI → You**, **You & the world**, **Yourself**), expand original sources in place, and view your next experiment.

## Local Storage & Export Scope

- **Saved reports:** `~/.melete/chatgpt/reviews/melete-<uuid>.json` (file mode `0600`).
- **Exported files (PNG / offline HTML):** `~/.melete/chatgpt/exports/Melete-<uuid>.*`, containing **only public observation cards (`H`, `A`, `S`)**. Domain `I` (Yourself), original sources, summary, next experiment, and raw chat logs are excluded. Review exported files before sharing publicly.
- No external network requests, telemetry, or cloud sync.

## Clearing Data & Uninstalling

- **Clear saved reports:** Open **Settings → Clear plugin records** and confirm. This removes only plugin-managed `melete-<uuid>.json` files under `~/.melete/chatgpt/reviews/` and does not affect your conversations or unrelated files.
- **Remove exported files & all local data:** Delete `~/.melete/chatgpt/` manually if you also want to remove exported PNG/HTML files.
- **Uninstall:** Disable or remove **Melete** in your desktop plugin settings, then delete the local repository folder if desired.

## License

- Code: Apache-2.0 (`LICENSE`, `NOTICE`)
- Melete Lens & documentation: CC-BY-4.0

## Choose your Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
