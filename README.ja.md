# Melete — ChatGPT デスクトッププラグイン（MCP App）

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** は、現在の会話で明示的に選んだやり取りを振り返り、「人からAIへ」「AIから人へ」「社会との関わり」「自分自身」の4視点から事実と判断を整理し、次回の小さな実験を1つ提案するローカルツールです。

> **GitHub · v0.4.0 · プレビュー版**

## 対象環境と検証状況

対象はデスクトップ版 **ChatGPT Work** および **Codex**（`.agents/plugins/marketplace.json` → `plugins/melete`）。

- **検証済み:** Node.js 上でのローカル MCP stdio サーバー（依存ゼロ）、Chrome iframe + 実 MCP での 9言語・8文明・ライト/ダーク・320–1280px).
- **未検証（実機待ち）:** 実際の ChatGPT Work / Codex デスクトップアプリ内でのインストール、グローバル/スレッド入口の挙動、実モデル連携。

## 動作要件とローカル導入

- **Node.js**（v22 以上推奨、Node.js 24 で検証済み）。ランタイム依存パッケージ不要。

**Codex CLI** (0.178.0-alpha.5)

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete@v0.4.0
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.4.0.html`

## 初回利用と材料の選択

1. プラグイン入口またはチャットから **Melete**（`open_melete`）を開きます。
2. 現在の会話内で振り返りたい材料を明示的に指定してください（ローカルの過去履歴や他ファイルは読み取りません）。
3. 必要に応じて「もっと見る」に意図を記入し、「感想戦を始める」を押します。ホストで現在選択中のモデルがそのまま使われます。
4. 完了後に「記録を更新」を押すと、4領域のカード、出典のその場展開、次の実験を確認できます。

## ローカル保存・書き出し・消去とアンインストール

- **保存先:** レポートは `~/.melete/chatgpt/reviews/`、書き出した PNG / オフライン HTML は `~/.melete/chatgpt/exports/`（権限 `0600`）。
- **書き出し範囲:** 既定では自由な振り返りの全文が含まれます。オフにすると公開の観察と公開カードに基づく振り返りだけが含まれます。HTML は既定で「自分自身」も含みます。 元の出典、総評、次の実験、元の会話は書き出しに含めません。共有前に内容をご確認ください。
- **消去:** 「設定 → プラグイン記録を消去」で確認後に `reviews/` の本プラグイン記録のみ削除します。書き出しファイルも消す場合は `~/.melete/chatgpt/` を手動削除してください。
- **アンインストール:** デスクトップのプラグイン設定から **Melete** を削除します。

## ライセンス

コード: v0.2.0 より Apache-2.0 から MITNC-1.0（独自のソース公開ライセンス、`LicenseRef-MITNC-1.0`）へ切替 ／ 図譜・ドキュメント: CC-BY-4.0（旧 Apache-2.0 版の許諾は維持）

## 自分に合う Melete を選ぶ

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
