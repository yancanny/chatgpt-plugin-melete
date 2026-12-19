# Melete — Plugin Desktop para ChatGPT (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

O **Melete** ajuda você a revisar um trecho de conversa selecionado explicitamente sob quatro domínios (**Você → IA**, **IA → Você**, **Com o mundo**, **Você mesmo**) e escolher um pequeno experimento testável para a próxima vez.

> **GitHub · v0.1.0 · Prévia**

## Superfícies-alvo e status de verificação

Voltado para **ChatGPT Desktop (Work)** e **Codex** via `.agents/plugins/marketplace.json` (`melete-desktop` → `./plugins/melete`).

- **Verificado localmente:** servidor MCP stdio em Node.js (zero dependências), interface MCP App no Chrome iframe (9 idiomas, 8 civilizações, claro/escuro, 320–1280px) e exportação local em PNG / HTML offline somente com cards públicos (`H / A / S`).
- **Pendente em clientes reais:** instalação ao vivo, entradas global/thread e execução com modelos reais no ChatGPT Work e Codex desktop.

## Requisitos e instalação local

- **Node.js** (v22+ recomendado; testado no Node.js 24), sem dependências externas.

**Codex CLI** (0.178.0-alpha.5)

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete@v0.1.0
codex plugin add melete@melete-desktop
```

`Open Melete` · `open_melete` · `ui://melete/review-0.1.0.html`

## Primeiro uso, armazenamento local e desinstalação

1. Abra o **Melete** e indique explicitamente o material nesta conversa. Não lê chats do disco local nem troca de modelo automaticamente; usa o modelo atual do host.
2. Os registros ficam em `~/.melete/chatgpt/reviews/` e os arquivos PNG/HTML exportados em `~/.melete/chatgpt/exports/` (permissão `0600`). A exportação exclui `I` (Você mesmo), fontes originais, resumo, experimento e conversas brutas.
3. Use **Configurações → Limpar registros do plugin** (com confirmação) para limpar os registros. Para remover tudo, apague `~/.melete/chatgpt/` e remova o **Melete** nas configurações de plugins.

## Licença

Código: Apache-2.0 · Documentação e lentes: CC-BY-4.0

## Escolha o seu Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
