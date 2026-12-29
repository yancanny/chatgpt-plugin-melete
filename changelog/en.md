# Changelog

## 0.6.14 — 2026.12.30

- Synced cross-repo slimming and privacy fix: removed `memoryEdits`, retired card types (`modeMeter / dotMatrix / pills`), and old `blocks / profileCard / shareBlocks` compatibility logic; updated 9-language prompts in `bridge.js`, `SKILL.md`, and public derivation in `export.mjs` to kaleidoscope `cards`, and restored `local-sc-` private scrap filtering on public exports.
- Updated all 9 READMEs, `ui.html` changelog markers, and plugin metadata to pre-release `0.6.14`.

## 0.6.13 — 2026.12.29

- Synced `plugins/melete/memory-space.js` with proportional time-bucket sampling, probe-noise downweighting, single-arc `headline` guidance, and `works`/`stages` support.
- Updated `plugins/melete/export.mjs` so Self Portrait plaques render as equal-size borderless dual-mode tiles (`#f6f0e3` / `#252a33`) without stacked `slot · badge` labels.
- Cleaned stale `0.6.5` references across all 9 READMEs and `plugins/melete/ui.html`, aligning everything to pre-release `0.6.13`.

## 0.6.11 — 2026.12.27

- Removed the outer double rings from the portrait emblem, re-framed to `viewBox="104 158 1000 1000"`, balanced sizes across hero, cover, share footer, and offline HTML headers, and regenerated `icon-180.png`.
- Upgraded author-owned code license from MITNC-1.0 to MITNC-1.1 (`LicenseRef-MITNC-1.1`). Lens and written specs remain CC BY 4.0.

## 0.6.10 — 2026.12.25

- Fixed two rounded-corner left-border crescent artifacts (`.mel-kp-memo` and `.mel-kp-memo-moment`) in `ui.html`.

## 0.6.9 — 2026.12.25

- Added the open `extraStats` JSON schema and card rendering: the plugin displays `Local` / `AI Estimate` badges with hover `?` methodology tooltips, while share images omit definition notes; legacy reviews remain fully compatible.

## 0.6.8 — 2026.12.24 · Mneme Pro

- Adjusted the Melete emblem on the offline HTML export cover from `28px` to `34px` for better optical balance with the `Melete` label.

## 0.6.7 — 2026.12.24 · Mneme Pro

- Refined the Melete emblem with a clean hand-drawn vector master (strictly concentric double rings, smooth Bézier curves, transparent `currentColor` for light/dark adaptation), updating `icon-180.png` and offline HTML export while removing jagged edges and trimming ~20 KB from inline SVG assets.

## 0.6.6 — 2026.12.24 · Mneme Pro

- Added the new Melete emblem (inspired by *Female Figure with Crane and Squirrel*, CC0 1.0) to offline HTML export with automatic light/dark adaptation.
- Raised Memory Space caps to 4 main threads (8 beats), 8 side drawers, 10 scraps, and 6 open ends.
- Removed thick single-side border on memo cards in offline HTML for uniform 1px borders, and added a "write like a real person" cue for Free Review.

## 0.6.5 — 2026.12.23 · Mneme Pro

- The nine READMEs now explain preview installation, local Codex reviews, and material selection in chat.
- Collaboration fills an odd two-column slot when the existing review has enough material. Collaboration leads with judgments, Self-portrait pairs punchier placards with practical analysis, and Free Review gives each card a distinct angle in one consistent voice.
- Letter from AI gifts stay visible in light and dark offline HTML, even when the drawing omits a stroke color.
- Synced real chronological event-stream feeding for Memory Space (no repetitive summary/beats) and punchier fortune-slip placard prompts for Self-portrait (version unchanged).
- Synced updated Letter from AI helpers (staying on `0.6.5`): rhythm-aware context, strict SVG gift sanitization (no preset fallback icons; monochrome normalized to `currentColor` before sanitization), micro-game validator, and static HTML gift rendering (omits `<iframe>`).
- Synced version and release label to `0.6.5 · Mneme Pro` (`develop` branch).
- Added optional Memory Space (`memory` / `memoryEdits`), free-form AI Letter (`aiLetter`), and self-portrait placards (`portraitTraits`) schemas, server-side normalization, and offline HTML export rendering; public exports strictly strip mood entries, personal notes, and self-only scraps, and show a medical disclaimer when a health cue is present.
- Updated the share deck pagination cap to 9 pages.
- Harmonized Free Review card tones with the active theme palette and scoped Taste Profile, AI Sketch, Memo, and AI Colophon to appear only under the "All" filter tab.

## 0.6.0 — 2026.12.21 · Prisma Max

- With enough material, Free Review aims for 6–9 cards. Masonry uses measured card heights and reflows when you expand, filter, or resize.
- Added an independent Self-Portrait seat (separate from the ordinary card quota) with 2 drawn creative directions, sanitized static SVG vignette, manual copy note, and recorded model colophon; untrusted save_review calls are capped to platform-only identity basis.
- Added an independent Memo seat (optional 0–1 closing slip, separate from the card quota) with an expandable moment quote, synced to offline HTML and PNG export; public export and verified-sources toggles strictly gate model identity visibility.
- Fixed the stale changelog version label in Settings and synced the client info version.

## 0.5.1 — 2026.12.21 · Prisma Max

- The four main tabs stay in place as you switch pages, including when the scrollbar appears or disappears.

## 0.2.0 — 2026.12.20

- Added Free reflection as a sibling page after Self-observation, generated in the same single run by the AI you chose from selected redacted material with an optional grounded profile card; on by default and toggleable in More → Advanced, leaving no blank page when off or empty.
- Updated PNG and offline HTML exports: localized "Me and AI…" headline with original timezone date (preserved on re-export), Free reflection first (up to 4 PNG pages without padding or mid-word truncation) followed by public cards, and a single localized melete-skill footer at the bottom (linked to GitHub in HTML).
- Exports include the full Free reflection by default. Turn off the privacy option to export public observations and a Free reflection drawn from public cards. HTML also includes Self-observation by default.
- Switched code license from Apache-2.0 to MITNC-1.0 (custom source-available license); Lens and docs remain CC BY 4.0, and prior Apache-2.0 releases keep their original authorization.

## 0.1.0 — 2026.12.20

- GitHub preview (`0.1.0`) of the Melete desktop plugin & MCP App targeting ChatGPT Work and Codex.
- DSH-aligned UI with 8 ancient civilization themes, line-art architecture, starry sky & sun/moon, emblems, and clickable Voices waterfall, with 9-language host auto-follow.
- Starts debriefs on explicitly selected chat material via the current host model (no disk chat reading) with responsive narrow/wide layouts.
- Debrief records support 4-domain reading, deduplicated dual titles, in-place expandable sources, next experiment, and local multi-page PNG / offline HTML export of public (`H / A / S`) observations.
- Includes 28 methods in Your New World and confirmed clearing of plugin records in Settings.
