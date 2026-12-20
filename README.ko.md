# Melete — ChatGPT 데스크톱 플러그인 (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete**는 현재 대화에서 직접 선택한 협업 구간을 「나 → AI」「AI → 나」「사회와 함께」「자기 자신」 네 영역으로 돌아보고, 다음에 시도할 작은 실험 한 가지를 정리해 주는 로컬 도구입니다.

> **GitHub · v0.3.1 · 미리 보기**

## 대상 환경 및 검증 상태

대상 데스크톱 환경은 **ChatGPT Work**와 **Codex**이며 `.agents/plugins/marketplace.json`(`melete-desktop` → `./plugins/melete`) 형식으로 패키징됩니다.

- **검증 완료:** Node.js 로컬 MCP stdio 서버(런타임 의존성 없음), 실제 MCP + Chrome iframe 기반 9개 언어·8문명·라이트/다크·320–1280px).
- **검증 예정:** 실제 ChatGPT Work / Codex 데스크톱 앱 설치, 전역/스레드 진입점 표시 및 실제 모델 호출.

## 요구 사항 및 로컬 설치

- **Node.js** (v22 이상 권장, Node.js 24 검증). 외부 런타임 패키지 불필요.

**Codex CLI** (0.178.0-alpha.5)

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete@v0.3.1
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.3.1.html`

## 처음 사용하기와 자료 선택

1. 플러그인 패널 또는 대화에서 **Melete**(`open_melete`)를 엽니다.
2. 현재 대화에서 복기할 자료를 명시적으로 선택하거나 붙여 넣으세요. 디스크 채팅 기록이나 다른 파일은 읽지 않습니다.
3. 필요하면 「더 보기」에 복기 의도를 적고 「복기 시작」을 누릅니다. 현재 호스트 모델이 그대로 사용됩니다.
4. 저장이 끝나면 「기록 새로고침」을 눌러 4개 영역 카드, 원문 출처 펼치기, 다음 실험을 확인하세요.

## 로컬 저장, 내보내기, 삭제 및 제거

- **저장 위치:** 복기 기록은 `~/.melete/chatgpt/reviews/`, 내보낸 PNG/오프라인 HTML은 `~/.melete/chatgpt/exports/`(권한 `0600`).
- **내보내기 범위:** 기본으로 자유 회고 전문을 내보냅니다. 옵션을 끄면 공개 관찰과 공개 카드에 근거한 자유 회고만 내보냅니다. HTML은 기본적으로 자기 관찰도 포함합니다. 원문 출처, 총평, 다음 실험 및 원본 대화는 내보내기에서 제외됩니다. 공유 전에 확인하세요.
- **비우기/제거:** 「설정 → 플러그인 기록 비우기」에서 확인 후 기록을 삭제할 수 있습니다. 내보낸 파일까지 지우려면 `~/.melete/chatgpt/`를 삭제하고, 데스크톱 플러그인 설정에서 **Melete**를 제거하세요.

## 라이선스

코드: v0.2.0부터 Apache-2.0에서 MITNC-1.0(커스텀 소스 공개 라이선스, `LicenseRef-MITNC-1.0`)으로 전환 · 도표/문서: CC-BY-4.0(기존 Apache-2.0 배포본 권한 유지)

## 나에게 맞는 Melete 선택하기

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
