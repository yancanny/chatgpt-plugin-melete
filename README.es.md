# Melete — Plugin de escritorio para ChatGPT (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** te ayuda a revisar un fragmento de conversación elegido explícitamente por ti en cuatro ámbitos (**Tú → IA**, **IA → Tú**, **Con el mundo**, **Tú mismo**) y proponer un pequeño experimento verificable para la próxima vez.

> **Melete 2026.12.30 · Mneme Pro · 0.6.14 · Vista previa de desarrollo**

## Plataformas objetivo y estado de verificación

Dirigido a **ChatGPT Desktop (Work)** y **Codex** mediante `.agents/plugins/marketplace.json` (`melete-desktop` → `./plugins/melete`).

- **Verificado localmente:** servidor MCP stdio en Node.js (cero dependencias), interfaz MCP App en Chrome iframe (9 idiomas, 8 civilizaciones, claro/oscuro, 320–1280px).
- **Pendiente en cliente real:** instalación en vivo y comportamiento de entradas globales/hilo en las apps de escritorio ChatGPT Work y Codex.

## Requisitos e instalación local

- **Node.js** (v22+; probado en Node.js 24). Sin dependencias de ejecución.

**Codex CLI · vista previa desde la etiqueta `v0.6.14`**

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete --ref v0.6.14
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.6.14.html`

## Primer uso, guardado local y desinstalación

1. Inicia una revisión en el panel para analizar las conversaciones de Codex disponibles en el equipo durante los últimos 30 días mediante una tarea independiente de solo lectura. Melete oculta los datos sensibles antes de enviar un resumen al modelo. Para revisar desde el chat, selecciona el material en la conversación actual. Esta vía utiliza el modelo activo del entorno y puede consultar el historial o la memoria integrados cuando estén disponibles y autorizados.
2. Los análisis se guardan en `~/.melete/chatgpt/reviews/` y las exportaciones PNG/HTML en `~/.melete/chatgpt/exports/` (modo `0600`). La exportación incluye la reflexión libre completa por defecto. Al desactivar la opción, solo incluye observaciones públicas y una reflexión libre basada en tarjetas públicas. El HTML también incluye Tú mismo por defecto. La exportación omite las fuentes originales, el resumen, el próximo experimento y las conversaciones originales. Revisa el archivo antes de compartirlo.
3. Para borrar registros usa **Ajustes → Borrar registros del plugin** (con confirmación). Para eliminar todo y desinstalar, borra `~/.melete/chatgpt/` y retira **Melete** en los ajustes del escritorio.

## Licencia

Código: desde v0.2.0 pasó de Apache-2.0 a MITNC-1.1 (licencia personalizada de código disponible, `LicenseRef-MITNC-1.1`; versiones previas conservan Apache-2.0) · Documentación y marco: CC-BY-4.0

## Elige tu Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
