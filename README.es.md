# Melete — Plugin de escritorio para ChatGPT (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** te ayuda a revisar un fragmento de conversación elegido explícitamente por ti en cuatro ámbitos (**Tú → IA**, **IA → Tú**, **Con el mundo**, **Tú mismo**) y proponer un pequeño experimento verificable para la próxima vez.

> **GitHub · v0.1.0 · Vista previa**

## Plataformas objetivo y estado de verificación

Dirigido a **ChatGPT Desktop (Work)** y **Codex** mediante `.agents/plugins/marketplace.json` (`melete-desktop` → `./plugins/melete`).

- **Verificado localmente:** servidor MCP stdio en Node.js (cero dependencias), interfaz MCP App en Chrome iframe (9 idiomas, 8 civilizaciones, claro/oscuro, 320–1280px) y exportación local PNG / HTML sin conexión solo con tarjetas públicas (`H / A / S`).
- **Pendiente en cliente real:** instalación en vivo y comportamiento de entradas globales/hilo en las apps de escritorio ChatGPT Work y Codex.

## Requisitos e instalación local

- **Node.js** (v22+; probado en Node.js 24). Sin dependencias de ejecución.

**Codex CLI** (0.178.0-alpha.5)

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete@v0.1.0
codex plugin add melete@melete-desktop
```

`Open Melete` · `open_melete` · `ui://melete/review-0.1.0.html`

## Primer uso, guardado local y desinstalación

1. Abre **Melete** y elige explícitamente el material en la conversación actual. No lee historiales del disco ni cambia de modelo automáticamente; usa el modelo actual del host.
2. Los análisis se guardan en `~/.melete/chatgpt/reviews/` y las exportaciones PNG/HTML en `~/.melete/chatgpt/exports/` (modo `0600`). La exportación excluye `I` (Tú mismo), fuentes originales, resumen, experimento y chats brutos.
3. Para borrar registros usa **Ajustes → Borrar registros del plugin** (con confirmación). Para eliminar todo y desinstalar, borra `~/.melete/chatgpt/` y retira **Melete** en los ajustes del escritorio.

## Licencia

Código: Apache-2.0 · Documentación y marco: CC-BY-4.0

## Elige tu Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
