# Melete — десктоп-плагин для ChatGPT (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** помогает разобрать явно выбранный вами фрагмент диалога по четырём направлениям (**Вы → ИИ**, **ИИ → Вы**, **С миром**, **Вы сами**) и выбрать один небольшой проверяемый эксперимент на следующий раз.

> **Melete 2026.12.23 · Mneme Pro · 0.6.13 · Версия для предварительного просмотра**

## Целевые клиенты и статус проверки

Предназначено для **ChatGPT Desktop (Work)** и **Codex** через `.agents/plugins/marketplace.json` (`melete-desktop` → `./plugins/melete`).

- **Проверено локально:** MCP stdio-сервер на Node.js (без сторонних зависимостей), UI MCP App в Chrome iframe (9 языков, 8 цивилизаций, светлая/тёмная тема, 320–1280px).
- **Ожидает проверки в реальных клиентах:** живая установка, глобальный/тредовый вход и работа с моделью в десктопных ChatGPT Work и Codex.

## Требования и локальная установка

- **Node.js** (рекомендуется v22+; проверено на Node.js 24). Нулевые runtime-зависимости.

**Codex CLI · предварительная версия по тегу `v0.6.13`**

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete --ref v0.6.13
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.6.13.html`

## Первое использование, хранение и удаление

1. Запустите разбор из панели, чтобы проверить доступные на устройстве беседы Codex за последние 30 дней в отдельной задаче с доступом только для чтения. Melete скрывает чувствительные данные на устройстве и передаёт модели краткое изложение. Для разбора в чате выберите материал в текущей беседе. Этот способ использует активную модель среды и при наличии разрешения может обращаться к её встроенной истории или памяти.
2. Отчёты сохраняются в `~/.melete/chatgpt/reviews/`, экспорт PNG/HTML — в `~/.melete/chatgpt/exports/` (права `0600`). По умолчанию экспорт включает полный свободный разбор. При отключении остаются публичные наблюдения и разбор на основе публичных карточек. HTML по умолчанию также включает раздел «Вы сами». В файл не входят первоисточники, итог, следующий эксперимент и исходные беседы. Проверьте файл перед публикацией.
3. Очистка — через **Настройки → Очистить записи плагина** с подтверждением. Для полного удаления также удалите `~/.melete/chatgpt/` и отключите **Melete** в настройках плагинов.

## Лицензия

Код: с v0.2.0 переход с Apache-2.0 на MITNC-1.1 (пользовательская лицензия с доступным исходным кодом, `LicenseRef-MITNC-1.1`; прежние выпуски сохраняют Apache-2.0) · Документация и методика: CC-BY-4.0

## Выберите свой Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
