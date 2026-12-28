# Melete — ChatGPT 데스크톱 플러그인 (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete**는 현재 대화에서 직접 선택한 협업 구간을 「나 → AI」「AI → 나」「사회와 함께」「자기 자신」 네 영역으로 돌아보고, 다음에 시도할 작은 실험 한 가지를 정리해 주는 로컬 도구입니다.

> **Melete 2026.12.23 · Mneme Pro · 0.6.13 · 개발 미리 보기**

## 대상 환경 및 검증 상태

대상 데스크톱 환경은 **ChatGPT Work**와 **Codex**이며 `.agents/plugins/marketplace.json`(`melete-desktop` → `./plugins/melete`) 형식으로 패키징됩니다.

- **검증 완료:** Node.js 로컬 MCP stdio 서버(런타임 의존성 없음), 실제 MCP + Chrome iframe 기반 9개 언어·8문명·라이트/다크·320–1280px).
- **검증 예정:** 실제 ChatGPT Work / Codex 데스크톱 앱 설치, 전역/스레드 진입점 표시 및 실제 모델 호출.

## 요구 사항 및 로컬 설치

- **Node.js** (v22 이상 권장, Node.js 24 검증). 외부 런타임 패키지 불필요.

**Codex CLI · `v0.6.13` 태그 미리 보기**

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete --ref v0.6.13
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.6.13.html`

## 처음 사용하기와 자료 선택

1. 플러그인 패널에서 **Melete**를 엽니다. 「더 보기」에서 의도를 적을 수 있으며, 복기를 시작하면 이 기기에서 볼 수 있는 최근 30일의 Codex 대화를 별도의 읽기 전용 작업에서 검토합니다. Melete는 민감한 정보를 기기에서 가린 뒤 요약을 모델에 전달합니다.
2. 채팅에서 복기하려면 현재 대화에서 자료를 선택하세요. 이 경로는 호스트의 현재 모델을 사용하며, 호스트가 제공하고 접근을 허용한 내장 기록이나 메모리도 참고할 수 있습니다.
3. 저장한 뒤 기록에서 4개 영역과 출처를 확인할 수 있습니다. 새 보고서는 「기록 새로고침」으로 불러오세요.

## 로컬 저장, 내보내기, 삭제 및 제거

- **저장 위치:** 복기 기록은 `~/.melete/chatgpt/reviews/`, 내보낸 PNG/오프라인 HTML은 `~/.melete/chatgpt/exports/`(권한 `0600`).
- **내보내기 범위:** 기본으로 자유 회고 전문을 내보냅니다. 옵션을 끄면 공개 관찰과 공개 카드에 근거한 자유 회고만 내보냅니다. HTML은 기본적으로 자기 관찰도 포함합니다. 원문 출처, 총평, 다음 실험 및 원본 대화는 내보내기에서 제외됩니다. 공유 전에 확인하세요.
- **비우기/제거:** 「설정 → 플러그인 기록 비우기」에서 확인 후 기록을 삭제할 수 있습니다. 내보낸 파일까지 지우려면 `~/.melete/chatgpt/`를 삭제하고, 데스크톱 플러그인 설정에서 **Melete**를 제거하세요.

## 라이선스

코드: v0.2.0부터 Apache-2.0에서 MITNC-1.1(커스텀 소스 공개 라이선스, `LicenseRef-MITNC-1.1`)으로 전환 · 도표/문서: CC-BY-4.0(기존 Apache-2.0 배포본 권한 유지)

## 나에게 맞는 Melete 선택하기

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
