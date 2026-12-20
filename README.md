# Melete — ChatGPT Desktop Plugin (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** helps you look back at how you and AI worked together on a selected piece of conversation—separating what you steered, how the AI behaved, what reached the outside world, and what you noticed about yourself—and pick one concrete small experiment for next time.

> **GitHub · v0.4.0 · Preview**

## Target Surfaces & Verification Status

Target desktop surfaces: **ChatGPT Desktop (Work)** and **Codex**, packaged as a single-plugin marketplace repository (`.agents/plugins/marketplace.json` → `plugins/melete`).

| Area | Status | Notes |
| --- | --- | --- |
| Local MCP stdio server (`plugins/melete/server.mjs`) | **Verified** | Tested with Node.js, MCP SDK client, and `node --test test/*.mjs` (zero runtime dependencies). |
| MCP App UI (9 languages, 8 civilizations, light/dark, 320–1280px) | **Verified** | Tested in local Chrome iframe over real stdio MCP transport with synthetic data. |
| Local PNG & offline HTML export | **Verified in Chrome** | Tested public PNG, HTML with Self-observation on and off, escaping, and multi-page export with synthetic reports. |
| Live install & panel entrypoints in ChatGPT Work / Codex desktop apps | **Pending** | Real desktop Work & Codex host rendering, global/thread entrypoint behavior, and live model invocation remain to be verified on target apps. |

## Requirements

- **Node.js** (v22 or later recommended; verified on Node.js 24).

**Codex CLI** (0.178.0-alpha.5)

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete@v0.4.0
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.4.0.html`

## First Use & Material Selection

1. Open **Melete** from the desktop plugin panel (or invoke the `melete` skill / `open_melete` tool in chat).
2. **Select your material explicitly in the current conversation** (paste or point to the specific excerpt you want to review). A global panel may run in its own empty thread—if no material is specified, Melete asks for an excerpt first.
3. Optionally expand **More** to write a debrief intention, then click **Start debrief**.
4. Melete uses **your current host model**. It never reads other chats, disk history, or workspace files, and does not switch models automatically.
5. Once the host finishes saving the debrief, click **Refresh records** to read the four domains (**You → AI**, **AI → You**, **You & the world**, **Yourself**), expand original sources in place, and view your next experiment.

## Local Storage & Export Scope

- **Saved reports:** `~/.melete/chatgpt/reviews/melete-<uuid>.json` (file mode `0600`).
- **Exported files:** `~/.melete/chatgpt/exports/Melete-<uuid>.*`. Exports include the full Free reflection by default. Turn off the privacy option to export public observations and a Free reflection drawn from public cards. HTML also includes Self-observation by default. Exports omit original sources, the summary, the next experiment, and raw conversations. Review the file before sharing.
- No external network requests, telemetry, or cloud sync.

## Clearing Data & Uninstalling

- **Clear saved reports:** Open **Settings → Clear plugin records** and confirm. This removes only plugin-managed `melete-<uuid>.json` files under `~/.melete/chatgpt/reviews/` and does not affect your conversations or unrelated files.
- **Remove exported files & all local data:** Delete `~/.melete/chatgpt/` manually if you also want to remove exported PNG/HTML files.
- **Uninstall:** Disable or remove **Melete** in your desktop plugin settings, then delete the local repository folder if desired.

## License

- Code: starting from v0.2.0, license switched from Apache-2.0 to **MITNC-1.0** (custom source-available license, `LicenseRef-MITNC-1.0`; see `LICENSE`, `NOTICE`). Prior Apache-2.0 releases and copies retain their original Apache-2.0 authorization.
- Melete Lens & documentation: CC-BY-4.0

## Choose your Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
