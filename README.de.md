# Melete — ChatGPT-Desktop-Plugin (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** hilft dir, einen ausdrücklich gewählten Gesprächsausschnitt in vier Bereichen (**Mensch → KI**, **KI → Mensch**, **Mit der Welt**, **Du selbst**) auszuwerten und ein kleines, prüfbares Experiment für das nächste Mal festzuhalten.

> **Melete 2026.12.23 · Mneme Pro · 0.6.5 · Entwicklungsvorschau**

## Zielplattformen & Prüfstatus

Gedacht für **ChatGPT Desktop (Work)** und **Codex** über `.agents/plugins/marketplace.json` (`melete-desktop` → `./plugins/melete`).

- **Lokal geprüft:** Node.js MCP-Stdio-Server (keine Laufzeitabhängigkeiten), MCP-App-UI im Chrome-iframe (9 Sprachen, 8 Kulturen, Hell/Dunkel, 320–1280px).
- **Offen auf realen Clients:** Echte Installation, Global-/Thread-Einstieg und Live-Modellaufrufe in ChatGPT Work und Codex.

## Voraussetzungen & lokale Installation

- **Node.js** (v22+ empfohlen; getestet mit Node.js 24), keine externen Laufzeitpakete.

**Codex CLI · Vorschau vom Branch `develop`**

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete --ref develop
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.6.5.html`

## Nutzung, lokaler Speicher & Deinstallation

1. Starte im Panel die Nachlese, um die lokal verfügbaren Codex-Gespräche der letzten 30 Tage in einem separaten schreibgeschützten Vorgang auszuwerten. Melete bereinigt das Material lokal, bevor das Modell eine Zusammenfassung erhält. Wähle für eine Nachlese im Chat das Material im aktuellen Gespräch. Dabei wird das aktive Modell des Hosts verwendet. Mit Freigabe kann auch dessen integrierter Verlauf oder Speicher einfließen.
2. Berichte liegen in `~/.melete/chatgpt/reviews/`, exportierte PNG/HTML-Dateien in `~/.melete/chatgpt/exports/` (Rechte `0600`). Der Export enthält standardmäßig den vollständigen freien Rückblick. Ohne diese Option enthält er nur öffentliche Beobachtungen und einen Rückblick aus öffentlichen Karten. HTML enthält standardmäßig auch „Du selbst“. Der Export lässt Originalquellen, Zusammenfassung, nächstes Experiment und ursprüngliche Gespräche aus. Prüfe die Datei vor dem Teilen.
3. Zum Löschen **Einstellungen → Plugin-Aufzeichnungen löschen** bestätigen; für vollständige Entfernung zusätzlich `~/.melete/chatgpt/` löschen und **Melete** in den Plugin-Einstellungen entfernen.

## Lizenz

Code: ab v0.2.0 Wechsel von Apache-2.0 auf MITNC-1.0 (benutzerdefinierte Source-Available-Lizenz, `LicenseRef-MITNC-1.0`; frühere Versionen behalten Apache-2.0) · Dokumentation & Raster: CC-BY-4.0

## Wähle dein Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
