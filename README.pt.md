# Melete — Plugin Desktop para ChatGPT (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

O **Melete** ajuda você a revisar um trecho de conversa selecionado explicitamente sob quatro domínios (**Você → IA**, **IA → Você**, **Com o mundo**, **Você mesmo**) e escolher um pequeno experimento testável para a próxima vez.

> **Melete 2026.12.23 · Mneme Pro · 0.6.5 · Prévia de desenvolvimento**

## Superfícies-alvo e status de verificação

Voltado para **ChatGPT Desktop (Work)** e **Codex** via `.agents/plugins/marketplace.json` (`melete-desktop` → `./plugins/melete`).

- **Verificado localmente:** servidor MCP stdio em Node.js (zero dependências), interface MCP App no Chrome iframe (9 idiomas, 8 civilizações, claro/escuro, 320–1280px).
- **Pendente em clientes reais:** instalação ao vivo, entradas global/thread e execução com modelos reais no ChatGPT Work e Codex desktop.

## Requisitos e instalação local

- **Node.js** (v22+ recomendado; testado no Node.js 24), sem dependências externas.

**Codex CLI · prévia da branch `develop`**

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete --ref develop
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.6.5.html`

## Primeiro uso, armazenamento local e desinstalação

1. Inicie uma revisão pelo painel para analisar as conversas do Codex dos últimos 30 dias disponíveis no dispositivo, em uma tarefa separada e somente leitura. O Melete oculta os dados sensíveis antes de entregar um resumo ao modelo. Para revisar pelo chat, selecione o material na conversa atual. Esse modo usa o modelo ativo do ambiente e pode consultar o histórico ou a memória integrados quando houver autorização.
2. Os registros ficam em `~/.melete/chatgpt/reviews/` e os arquivos PNG/HTML exportados em `~/.melete/chatgpt/exports/` (permissão `0600`). A exportação inclui a reflexão livre completa por padrão. Ao desativar a opção, ficam somente observações públicas e uma reflexão livre baseada em cartões públicos. O HTML também inclui Você mesmo por padrão. A exportação omite fontes originais, resumo, experimento seguinte e conversas originais. Revise o arquivo antes de compartilhá-lo.
3. Use **Configurações → Limpar registros do plugin** (com confirmação) para limpar os registros. Para remover tudo, apague `~/.melete/chatgpt/` e remova o **Melete** nas configurações de plugins.

## Licença

Código: a partir da v0.2.0, mudança de Apache-2.0 para MITNC-1.0 (licença personalizada de código disponível, `LicenseRef-MITNC-1.0`; versões anteriores mantêm Apache-2.0) · Documentação e lentes: CC-BY-4.0

## Escolha o seu Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
