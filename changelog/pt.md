# Registro de alterações

## 0.6.14 — 2026.12.30

- Removidos `memoryEdits`, tipos descontinuados (`modeMeter / dotMatrix / pills`) e a antiga compatibilidade `blocks / profileCard / shareBlocks`, unificando em cartões caleidoscópio `cards` e restaurando o filtro `local-sc-` na exportação pública.
- Todos os 9 READMEs, `ui.html` e o manifesto do plugin foram atualizados para a prévia `0.6.14`.

## 0.6.13 — 2026.12.29

- `memory-space.js` sincronizado com amostragem por janelas temporais, redução de ruído de testes e suporte a `works`/`stages`.
- Em `export.mjs`, as placas de autorretrato passam a cartões sem borda de mesmo tamanho (`#f6f0e3` / `#252a33`).
- Referências antigas `0.6.5` atualizadas para `0.6.13` nos 9 READMEs e em `ui.html`.

## 0.6.11 — 2026.12.27

- Removidos os anéis duplos externos do emblema, reajustado para `viewBox="104 158 1000 1000"`, tamanhos equilibrados na interface e HTML offline, e `icon-180.png` regenerado.
- Licença do código autoral atualizada de MITNC-1.0 para MITNC-1.1 (`LicenseRef-MITNC-1.1`). Contribuições Apache-2.0 e Lens CC BY 4.0 permanecem inalteradas.

## 0.6.10 — 2026.12.25

- Fixed two rounded-corner left-border crescent artifacts (`.mel-kp-memo` and `.mel-kp-memo-moment`) in `ui.html`.

## 0.6.9 — 2026.12.25

- Adicionado o esquema JSON aberto `extraStats` com selos `Local` / `AI Estimate`, dica de método ao passar o mouse no plugin e visualização limpa nas imagens compartilhadas.

## 0.6.8 — 2026.12.24 · Mneme Pro

- O emblema Melete na capa da exportação HTML offline passou de `28px` para `34px` para melhor equilíbrio visual com o rótulo `Melete`.

## 0.6.7 — 2026.12.24 · Mneme Pro

- O emblema da Melete foi refinado com um master vetorial limpo (anéis duplos estritamente concêntricos, curvas Bézier suaves e `currentColor` transparente com adaptação claro/escuro), atualizando `icon-180.png` e a exportação HTML offline, removendo serrilhados e reduzindo ~20 KB no SVG incorporado.

## 0.6.6 — 2026.12.24 · Mneme Pro

- Novo emblema Melete adicionado ao HTML offline (claro/escuro).
- Limites do Espaço de memória ampliados para 4 linhas (8 etapas), 8 gavetas, 10 fragmentos e 6 pendências.
- Bordas uniformes de 1px nos cartões de nota e orientação breve de tom natural na revisão livre.

## 0.6.5 — 2026.12.23 · Mneme Pro

- Os nove README explicam a instalação da prévia, a revisão local do Codex e a seleção de material no chat.
- A revisão da colaboração preenche o espaço livre na grade de duas colunas quando há material suficiente no relatório. A análise começa pelo julgamento, o autorretrato combina legendas expressivas com análise prática, e a revisão livre mantém um tom uniforme com uma perspectiva própria em cada cartão.
- Os presentes da carta da IA ficam visíveis no HTML offline nos modos claro e escuro, mesmo quando o desenho não define a cor do traço.
- Sincronizados o fluxo cronológico real para Memória e as etiquetas mais diretas para Autorretrato (versão mantida).
- Auxiliares da Carta da IA sincronizados (mantém `0.6.5`): contexto com ritmo, higienização SVG de presentes sem ícones prontos (preto/branco para `currentColor`) e HTML estático (sem `<iframe>`).
- Versão e edição sincronizadas para `0.6.5 · Mneme Pro` (branch `develop`).
- Adicionados esquemas opcionais para Espaço de Memória (`memory` / `memoryEdits`), Carta livre da IA (`aiLetter`) e etiquetas de autorretrato (`portraitTraits`), com normalização no servidor e exportação HTML offline; exportações públicas removem estritamente humor, notas pessoais e trechos próprios, exibindo aviso médico quando houver indício de saúde.
- Limite de páginas para imagens compartilháveis ajustado para 9.
- Paleta da reflexão livre harmonizada; perfil de gosto, retrato da IA, bilhete e créditos aparecem apenas no filtro «Todos».

## 0.6.0 — 2026.12.21 · Prisma Max

- Com material suficiente, a reflexão livre costuma ter 6–9 cartões e se ajusta à altura real.
- Adicionados Autorretrato e Bilhete independentes (SVG estático seguro, recado manual e controle de visibilidade do modelo). Corrigida a versão exibida nas Configurações.

## 0.5.1 — 2026.12.21 · Prisma Max

- As quatro abas principais mantêm a posição ao trocar de página, mesmo quando a barra de rolagem aparece ou desaparece.

## 0.2.0 — 2026.12.20

- Adicionada a página «Reflexão livre» após a auto-observação, gerada na mesma execução pela IA escolhida com texto livre e cartão opcional com base real (ativa por padrão, desativável em Mais → Avançado, sem página vazia).
- Atualizada a exportação PNG e HTML offline: título «Eu e a IA…» com a data local original (mantida ao reexportar), Reflexão livre primeiro (até 4 imagens PNG), seguida pelos cartões públicos e um único rodapé melete-skill ao final (com link para o GitHub no HTML).
- A exportação inclui a reflexão livre completa por padrão. Ao desativar a opção, ficam somente observações públicas e uma reflexão livre baseada em cartões públicos. O HTML também inclui Você mesmo por padrão.
- Licença do código alterada de Apache-2.0 para MITNC-1.0 (licença personalizada de código disponível); o guia e a documentação permanecem em CC BY 4.0 e versões anteriores mantêm Apache-2.0.

## 0.1.0 — 2026.12.20

- Versão local inicial (`0.1.0`) do plugin desktop Melete e MCP App para ChatGPT Work e Codex.
- Interface fiel ao DSH com 8 civilizações, arquitetura em linhas, céu estrelado, sol/lua, cascata de Vozes e 9 idiomas seguindo o host.
- Análises sobre material selecionado explicitamente com o modelo atual do host (sem leitura de disco) e layout responsivo.
- Registros em quatro domínios, título duplo sem duplicação, fontes expansíveis no local, próximo experimento e exportação local PNG multipágina / HTML offline apenas de `H / A / S`.
- Biblioteca «Seu novo mundo» (28 métodos) e limpeza confirmada dos registros do plugin.
