# Changelog

## 0.6.15 — 2026.12.31

### 中文

- 同步 `portrait-traits.js`、`free-review.mjs` 与 `ui.html` 平实文案：更新九语自画像槽位名与提示词（正向引导、无冗余签语标签）及自由复盘小标题（`整体印象` / `执笔 AI 自述` / `留给以后的话`）。

### English

- Synced plain-language updates across `portrait-traits.js`, `free-review.mjs`, and `ui.html`: refreshed 9-language self-portrait placard slots and positive-only prompt guidance, plus Free Review headings (`Overall impression`, `Writer AI note`, `Notes for later`).

## 0.6.14 — 2026.12.30

### 中文

- 同步三端减负与隐私修复：移除 `memoryEdits`、停用卡片（`modeMeter / dotMatrix / pills`）与旧 `blocks / profileCard / shareBlocks` 兼容逻辑，更新 `bridge.js` 九语提示与 `SKILL.md`、`export.mjs` 公开推导为万花筒 `cards`，并恢复 `local-sc-` 私有碎片公开导出过滤。
- 同步更新 9 语 README、`ui.html` 版本引用与插件清单至 `0.6.14` 预发布版本。

### English

- Synced cross-repo slimming and privacy fix: removed `memoryEdits`, retired card types (`modeMeter / dotMatrix / pills`), and old `blocks / profileCard / shareBlocks` compatibility logic; updated 9-language prompts in `bridge.js`, `SKILL.md`, and public derivation in `export.mjs` to kaleidoscope `cards`, and restored `local-sc-` private scrap filtering on public exports.
- Updated all 9 READMEs, `ui.html` changelog markers, and plugin metadata to pre-release `0.6.14`.

## 0.6.13 — 2026.12.29

### 中文

- 同步 `plugins/melete/memory-space.js`：支持按活跃时段分桶加权采样、一次性测试回执降权与 `headline` 主脉络提示，适配 `works` 与 `stages` 结构。
- 更新 `plugins/melete/export.mjs`：自画像展签改为等尺寸无边框双色分层（浅 `#f6f0e3` / 深 `#252a33`），移除 `slot · badge` 叠词。
- 清理 9 语 README 与 `plugins/melete/ui.html` 内残留的 `0.6.5` 旧版本引用，统一同步为 `0.6.13` 预发布版本。

### English

- Synced `plugins/melete/memory-space.js` with proportional time-bucket sampling, probe-noise downweighting, single-arc `headline` guidance, and `works`/`stages` support.
- Updated `plugins/melete/export.mjs` so Self Portrait plaques render as equal-size borderless dual-mode tiles (`#f6f0e3` / `#252a33`) without stacked `slot · badge` labels.
- Cleaned stale `0.6.5` references across all 9 READMEs and `plugins/melete/ui.html`, aligning everything to pre-release `0.6.13`.

## 0.6.12 — 2026.12.28

### 中文

- 同步最新 `plugins/melete/free-review.mjs`：允许带原话依据的状态/情绪/健康猜测并自动标注淡色「非医疗诊断」角标及免责声明。
- 更新 `plugins/melete/ui.html` 的自由复盘隐私提示与分享文案以保持三端口径一致。

### English

- Synced updated `plugins/melete/free-review.mjs`: allows evidence-backed mood/state/health guesses with automatic subtle "Not medical advice" badges and medical disclaimer.
- Updated Free Review privacy copy and share hints in `plugins/melete/ui.html` for parity across hosts.

## 0.6.11 — 2026.12.27

### 中文

- 移除徽标人像外圈双圆环，重设 `viewBox="104 158 1000 1000"` 并协调题头、封面、分享长图页脚与离线 HTML 各处尺寸；同步更新 `icon-180.png`。
- 作者自研代码许可证从 MITNC-1.0 升级为 MITNC-1.1（`LicenseRef-MITNC-1.1`），照见图谱与规范保持 CC BY 4.0。

### English

- Removed the outer double rings from the portrait emblem, re-framed to `viewBox="104 158 1000 1000"`, balanced sizes across hero, cover, share footer, and offline HTML headers, and regenerated `icon-180.png`.
- Upgraded author-owned code license from MITNC-1.0 to MITNC-1.1 (`LicenseRef-MITNC-1.1`). Lens and written specs remain CC BY 4.0.

## 0.6.10 — 2026.12.25

### 中文

- 修复 `ui.html` 中 `.mel-kp-memo` 与 `.mel-kp-memo-moment` 两处圆角单侧粗边的月牙瑕疵，并同步本机 Codex 缓存。

### English

- Fixed two rounded-corner left-border crescent artifacts (`.mel-kp-memo` and `.mel-kp-memo-moment`) in `ui.html`.

## 0.6.9 — 2026.12.25

### 中文

- `free-review.mjs` 新增开放 JSON `extraStats`（「延伸统计」）规范化支持，兼容旧复盘数据。

### English

- Added open JSON `extraStats` normalization support in `free-review.mjs` with full backward compatibility for legacy reviews.

## 0.6.8 — 2026.12.24 · Mneme Pro

### 中文

- 协调离线 HTML 导出封面的 Melete 徽章尺寸（由 `28px` 调整为 `34px`），与旁侧 `Melete` 字标比例更和谐。

### English

- Adjusted the Melete emblem on the offline HTML export cover from `28px` to `34px` for better optical balance with the `Melete` label.

## 0.6.7 — 2026.12.24 · Mneme Pro

### 中文

- 将 Melete 徽章升级为纯矢量精修母版（严格同心双环、平滑手工贝塞尔曲线，透明底 `currentColor` 自适应深浅色），并同步更新透明底 `icon-180.png` 与离线 HTML 导出，消除旧描边锯齿，内联图标精简约 20 KB。

### English

- Refined the Melete emblem with a clean hand-drawn vector master (strictly concentric double rings, smooth Bézier curves, transparent `currentColor` for light/dark adaptation), updating `icon-180.png` and offline HTML export while removing jagged edges and trimming ~20 KB from inline SVG assets.

## 0.6.6 — 2026.12.24 · Mneme Pro

### 中文

- 同步 Melete 新徽章（参照 CC0 雕塑《仕女与鹤、松鼠》头部沉思侧影）到离线 HTML 导出，深浅色自适应。
- 记忆空间上限放宽为主线 4 条（节点 8 个）、支线 8 条、碎片 10 条、未完线头 6 条。
- 离线 HTML 移除便笺卡片单边粗「月牙边」，统一等宽细描边；自由复盘提示词补充「语言像真人写的。」

### English

- Added the new Melete emblem (inspired by *Female Figure with Crane and Squirrel*, CC0 1.0) to offline HTML export with automatic light/dark adaptation.
- Raised Memory Space caps to 4 main threads (8 beats), 8 side drawers, 10 scraps, and 6 open ends.
- Removed thick single-side border on memo cards in offline HTML for uniform 1px borders, and added a "write like a real person" cue for Free Review.

## 0.6.5 — 2026.12.23 · Mneme Pro

### 中文

- 离线 HTML 可显示记忆空间、AI 的信和自画像展签。来自真实事件流的记忆空间聚焦关键转折，来信中的线稿礼物会随浅深主题显示。公开导出按分享选项过滤个人记录，分享长图每组最多九页。
- 协作复盘先给核心判断，双列有空位且材料足够时，从已有记录补上一张卡；自画像展签更像短签语，下方分析交代判断、机制、建议和边界。
- 自由复盘每张卡讲一个新切口，整页采用统一的搭档口吻和主题配色。底色、AI 小传、便笺和落款随「全部」筛选显示。
- 九语 README 更新了开发预览安装入口，并分别说明面板的本机 Codex 复盘和聊天中的选材方式。设置页同步本期九语更新摘要。

### English

- Offline HTML can show Memory Space, a Letter from AI, and Self-portrait placards. Memory Space draws key turns from a chronological event stream, and outline gifts in the letter follow the light or dark theme. Public exports honor privacy options, and each share-image set has up to nine pages.
- Collaboration leads with judgments and fills a two-column gap from existing review material when there is enough evidence. Self-portrait pairs short, fortune-slip-style placards with analysis that explains the judgment, mechanism, suggestion, and limits.
- Free Review gives each card a distinct angle in a consistent partner voice and theme palette. Taste Profile, AI Sketch, Memo, and the AI colophon appear in the All filter.
- The nine READMEs update preview installation and describe the local Codex panel review and the in-chat material selection separately. Settings shows a localized summary for this edition.

## 0.6.0 — 2026.12.21 · Prisma Max

### 中文

- 自由复盘在材料充足时通常生成 6–9 张卡。瀑布流按实际卡高排列，展开、筛选或调整窗口时自动重排。
- 新增独立「自画像」席位（不占普通卡片配额）：每期随机抽取 2 个可选创作方向，支持白名单纯静态小像 SVG、可选手动复制留言与实测模型落款；聊天端 save_review 未经服务端核验的身份来源会自动降级为仅知平台。
- 新增独立「便笺」席位（可选 0–1 张，不占普通卡片配额）：页面末尾可展开「当时的瞬间」，离线 HTML 与导出长图同步支持；公开导出与「显示已验证来源」开关严格控制模型身份可见性。
- 修复设置页更新日志版本号显示并同步客户端标识。

### English

- With enough material, Free Review aims for 6–9 cards. Masonry uses measured card heights and reflows when you expand, filter, or resize.
- Added an independent Self-Portrait seat (separate from the ordinary card quota) with 2 drawn creative directions, sanitized static SVG vignette, manual copy note, and recorded model colophon; untrusted save_review calls are capped to platform-only identity basis.
- Added an independent Memo seat (optional 0–1 closing slip, separate from the card quota) with an expandable moment quote, synced to offline HTML and PNG export; public export and verified-sources toggles strictly gate model identity visibility.
- Fixed the stale changelog version label in Settings and synced the client info version.

## 0.5.2 — 2026.12.21 · Prisma Max

### 中文
- 万花筒器物卡片改为完全不透明表面，在文明背景下更加清晰可读，并新增轻微跟随鼠标的悬停光效（尊重系统减少动效偏好）。
- 修复流程图节点在浅色模式下的背景填充。

### English
- Made kaleidoscope artifact cards fully opaque over civilization backgrounds with a subtle mouse-following hover sheen (disabled when reduced motion is preferred).
- Fixed flow diagram node fill to follow the active light/dark theme surface.

## 0.5.1 — 2026.12.21 · Prisma Max

### 中文
- 切换四个主页面时，导航标签保持原位，包括滚动条出现或消失时。

### English
- The four main tabs stay in place as you switch pages, including when the scrollbar appears or disappears.

## 0.5.0 — 2026.12.21 · Prisma Max

### 中文
- **修复分享长图被拼接成少张超长图的问题**：点击「保存长图」时，现在按**每页分享页独立导出一张高清 PNG**（9 页就是 `-01.png` 到 `-09.png` 9 张），不再把多页纵向拼接成 2 张超长图导致清晰度被压缩；多页保存提示同步显示实际导出张数。
- **万花筒官方器物库新增 9 件新器物（独立纸本/墨本编辑气质）**：`ingredients`（协作配料表，定性主辅料 + 致敏原提示）、`cutout`（取舍切口 / 题外一孔）、`applause`（借来的掌声 / 词义对照，支持 SOLO 去附和与替它辩一句）、`credits`（片尾字幕）、`domino`（一句话的多米诺）、`volvelle`（同字异物私人词典）、`echo`（跨轮回响 / 认领联）、`erasurePoem`（删剩下的诗）、`weatherMap`（协作天气图，浅底气象传真图 + 站点互动 + `未见下文` 诚实虚尾）。全器物支持深浅双色、单朱红强调色、窄侧栏自适应与零 JS 离线 HTML 导出。
- **首页「更多」简化与创作模式档位**：点一次「更多」直接展开全部选项（移除嵌套的「高级」二级折叠），并新增「自由复盘创作模式」：默认**稳健**（鼓励约 25% 自创器物），可选**旗舰自由策展**（鼓励约 25–50% 自创器物，适合强模型）。
- **选材优先级、空轨诚实规则与 SVG 输出前体检**：自由复盘提示词优先挑选「反直觉 + 证据性强」的瞬间，记录未拍到后续时标注 `pending / 未见下文` 绝不脑补；新增 `validateCustomSvgQuality` 校验自创 SVG 画布、图形数量并将极端纯黑/纯白归一化为 `currentColor`，确保深浅模式都可读。

### English
- **Fixed share PNGs being stitched into fewer ultra-tall strips**: Saving share images now exports **one crisp PNG per visible share page** (e.g., 9 share pages export as `-01.png` through `-09.png`), preventing vertical stitching that caused compression and blurry text. The save toast now reports the exact exported image count.
- **9 new official Kaleidoscope artifacts with editorial light/dark styling**: Added `ingredients` (qualitative recipe label + allergen note), `cutout` (notch / punch-hole trade-offs), `applause` (SOLO echo muting + defence note), `credits` (end credits), `domino` (chain reaction tiles), `volvelle` (multi-sense personal lexicon), `echo` (cross-turn seam / claim slip), `erasurePoem` (found erasure poem), and `weatherMap` (meteorological fax chart with interactive station pins and honest `pending` dashed tails). All artifacts support Light/Dark paper-and-ink palettes, single restrained accent, narrow-sidebar responsiveness, and zero-JS offline HTML export.
- **Flattened Home "More" & creation mode toggle**: Clicking "More" once now reveals all options directly (no nested "Advanced" fold), including **Free reflection mode**: **Balanced** (default, encourages ~25% custom artifacts) or **Flagship curation** (encourages ~25–50% custom artifacts for stronger models).
- **Editorial priority, honest gaps & SVG quality check**: Prompts prioritize counterintuitive, strongly evidenced moments and mark unrecorded outcomes as `pending` instead of guessing. Added `validateCustomSvgQuality` to reject empty/tiny SVGs and normalize pure black/white fills to `currentColor` for safe Light/Dark contrast.

## 0.4.0 — 2026.12.20 · Prisma Max

> **破坏性变更 / Breaking Change**：由于本轮进行了结构瘦身、移除了早期旧格式兼容路径，对外期号由 `Prisma Pro` 升级为 **`Melete 2026.12.20 · Prisma Max`**。从本版起以 Prisma Pro 数据格式为起始基线，不再渲染早期旧版排版；历史文件不会被自动删除，打开时会温和提示重新生成或手动删除。**如需保留早期复盘的完整排版，请先将其导出为离线详细 HTML 或长图。**

### 中文
- **版本升级说明（Pro → Max）**：本版完成兼容包袱瘦身，以 Prisma Pro 为起始基线，对外期号由 `Pro` 升级为 **`Max`**（`Melete 2026.12.20 · Prisma Max`）。
- **版本与提示词同步**：`codex-runner.mjs`、插件清单与各语言 README 同步升级至 `v0.4.0` / `Prisma Max`，保持与 DSH、Antigravity、Magpie、Skill 一致。
- **更新日志九语同步**：插件内置更新日志同步更新至 `0.4.0` 并附破坏性变更提示。

### English
- **Edition upgrade (Pro → Max)**: This release slims down pre-Prisma legacy layout branches and sets Prisma Pro as the baseline, upgrading the edition from `Pro` to **`Max`** (`Melete 2026.12.20 · Prisma Max`).
- **Breaking change**: Earlier legacy review layouts are no longer rendered. Existing files are never auto-deleted—export any older review to offline HTML or PNG before upgrading if you want to keep its legacy layout.
- **Version & prompt sync**: Updated `codex-runner.mjs`, plugin manifest, and READMEs to `v0.4.0` / `Prisma Max` in parity with DSH, Antigravity, Magpie, and Skill.
- **In-app 9-language changelog**: Updated the embedded changelog to `0.4.0` with the breaking-change notice.

## 0.3.2 — 2026.12.20 · Prisma Pro

### 中文
- 常规复盘默认最多展示 4 张卡，其余收进底部「展开其余 N 条观察（完整档案）」折叠区。
- 优化 Codex 本机复盘提示词：标题取消单一「……者」模具，改为 4–16 字起伏节奏与四域差异口气（H 偶发直白点破代价、A 去术语查账、S 克制编辑、I 直白可靠伙伴）；自由复盘改为精选 4–6 张与新增自动居中排布的 `flow` 关系流转图解卡，修复 Bento 宽度溢出行。
- README 版本号同步更新至 `v0.3.2`。

### English
- Caps each domain view at 4 observation cards by default with a collapsible full-archive toggle below.
- Refined Codex review prompts: replaced the rigid noun-label title template with varied 4–16 CJK-char (or equivalent) pacing and four domain voices (H occasional candid cost notes, A plain-language auditing, S restrained editor, I caring-blunt partner); narrowed free reflection to 4–6 cards, added auto-laid-out `flow` diagrams with centered rows and edge-label pills, and fixed Bento row overflow.
- Updated README references to `v0.3.2`.

## 0.3.1 — 2026.12.20 · Prisma Pro

### 中文
- 侧边栏显示名更新为 **Melete Review**（因插件清单当前仅支持单一静态名称，暂不随界面语言自动切换）。
- 接入 Codex 官方 `app-server` v2 本机历史读取与独立临时只读任务：点击「开始复盘」后不再向当前聊天线程发送指令消息；自动覆盖当前账号下的活跃与归档会话（`currentAccountOnly: true`），采用与 DSH / AGY 一致的 `60,000` 字符智能预算（全量清点精确统计 + 头尾及关键转折片段精读），显示实时进度与「取消」按钮，并在报告中透明标注实际覆盖数；无内置 Codex CLI 时优雅降级。
- 提示词补齐云端历史/记忆软规则（对齐 `melete-skill`）：不做空开关，若宿主官方内置历史检索或记忆可用则一并只读参考，否则跳过并按实际来源如实说明。
- **Prisma Pro 界面完全拉齐**：插件内自由复盘页升级为完整互动万花筒（筛选胶囊、置顶底色主卡、盲盒 3 选 1 布局、真实 SVG 思维导图、状态仪表、审美前后对比缩略画布、翻转反差牌、光谱尺、点阵图、分工条、避雷清单、可展开时间轴、邮票原话、白名单静态 SVG 定制图解），扉页总评默认折叠，「启用 AI 自由复盘」迁入**设置页**并附 `i` 隐私提醒。

### English
- Renamed sidebar display label to **Melete Review** (plugin manifests currently accept a single static display name).
- Added direct local Codex history reading and independent ephemeral read-only review execution via official `codex app-server` v2 (`thread/list` with `currentAccountOnly: true` and archived threads, paginated `thread/turns/list`, `thread/start` with `ephemeral: true`). Starting a review no longer injects messages into the current chat thread. Matches DSH/AGY smart `60,000`-char budgeting with exact totals, live progress, cancel support, and transparent coverage notes; falls back gracefully when the bundled CLI is unavailable.
- Aligned cloud history/memory guidance with `melete-skill`: no empty toggle in Settings; prompts include official built-in history/memory read-only when available and skip cleanly otherwise.
- Brought the in-app **Prisma Pro** UI to full parity: interactive kaleidoscope cards (filters, pinned baseline card, 3-way blind-box layout, real SVG mindmap, state meters, before/after wireframe mock, flip card, spectrum ruler, dot matrix, split bar, checklist pills, expandable timeline, quote stamp, and sanitized static-SVG diagrams), collapsible cover overview, and **Enable AI free reflection** moved into **Settings** with an `i` privacy note.

## 0.3.0 — 2026.12.20 · Prisma Pro

### 中文
- 自由复盘升级为 **Prisma Pro 互动万花筒**：采用「直白搭档」口吻，置顶「品味、喜好和怎么拍板」底色主卡，每次复盘在画册分层 / 齐底 Bento / 真瀑布流中随机 3 选 1 落盘固定；支持思维导图、状态仪表、审美瞬间前后对照、3D 翻转反差牌、松紧光谱尺、关键落点点阵、分工天平、避雷清单、可展开时间轴、原话邮票、短评，以及白名单静态 SVG 定制图解卡（无脚本、无外链，异常自动退化）。
- 扉页瘦身并改为 10 种单重心非对仗结构（书名式、本人短原话、只留一问、单个意象等），详细总评收紧为 2–3 句并默认折叠在「查看详细总评 ↓」。
- 输入去肥留肉并采用单一版本：仅使用公共三域（H/A/S）事件与精选脱敏短原话，绝不包含「自我观察」；关闭「自我观察」导出时仍保留自由复盘并诚实提示可能含公开短原话。
- 「启用 AI 自由复盘」从首页高级折叠区移至**设置页**，旁附 `i` 隐私风险提示；离线详细 HTML 与分享 PNG 自动将互动卡渲染为静态展开态信息图（最多 4 张，按完整卡片排页）。旧报告 `blocks` 继续无损兼容。

### English
- Upgraded Free reflection into **Prisma Pro interactive kaleidoscope**: candid partner voice, pinned baseline card (taste, preferences, how you decide), blind-box 3-way layout persisted per review (Editorial / Bento / Masonry), plus interactive mindmap, state meters, before/after layout mock, 3D flip card, spectrum ruler, dot matrix, split bar, checklist pills, expandable timeline, quote stamp, notes, and sanitized static-SVG custom diagrams (no scripts, no external URLs, graceful fallback).
- Slimmed the review cover to 10 single-focus non-antithetical structures (book title, user quote, open question, single image, etc.), with the concise 2–3 sentence overview tucked inside a collapsible toggle.
- Switched to a single-version, quote-rich public input: uses only redacted events and curated short quotes from the three public domains (H/A/S), never Self-Observation. Public exports still keep Free reflection with a transparent reminder that short public quotes may appear.
- Moved **Enable AI free reflection** from Home → More → Advanced into **Settings** with an `i` privacy note; offline HTML and share PNGs render interactive cards as static expanded infographics (up to 4 full-card pages). Legacy `blocks` reviews remain fully compatible.

## 0.2.0 — 2026.12.20

### English
- Added **Free reflection** (`F`) as a scrollable sibling tab right after Self-observation (`I`), generated in the same single `save_review` pass from user-selected redacted chat material (strictly keeping private `I` items, secrets, and full account history out). Supports composable safe blocks (`prose`, `heading`, `quote`, `callout`, `list`, `pair`, `timeline`, `divider`), plain-prose fallback on unsupported layouts without code execution, an optional grounded `profileCard`, and "Generated by the AI you chose" attribution. On by default and toggleable in **More → Advanced**; card-only or empty outputs are dropped cleanly without leaving an empty tab or blocking the standard report.
- Updated PNG and offline HTML exports: localized "Me and AI…" cover headline (including CJK day labels) and timezone-fixed date (legacy reports without timezone deterministically use UTC); Free reflection keeps full text within 4 pages, otherwise uses `shareBlocks` or whole-block `priority` selection preserving reading order without truncation or dropped tails; optional `freeReview` values that are `null`, invalid, oversized, heading-only, or card-only are safely dropped without blocking regular report persistence. Offline HTML now defaults to `includeSelf: true` (retaining authorized `I` observations and full `freeReview`, never raw sources/summary/experiment); turning off the privacy option in either format keeps public `H/A/S` observations and a Free reflection drawn from their card analyses. PNG always excludes standalone `I` cards and includes the full Free reflection when the option is on.
- A single localized `melete-skill` footer appears at the end of the PNG set and links to GitHub in offline HTML.
- Updated Settings changelog view to display `0.2.0` across 9 languages, license migration notice, and a link to the full GitHub changelog.
- Switched code license from Apache-2.0 to **MITNC-1.0** (custom source-available license, `LicenseRef-MITNC-1.0`, from `the-shop/mitnc@c60939f`; `plugin.json` updated to `LicenseRef-MITNC-1.0 AND CC-BY-4.0`). Lens, method library, and docs remain CC BY 4.0; prior `0.1.0` Apache-2.0 releases and copies retain their original Apache-2.0 authorization.
- Note: live ChatGPT Work / Codex desktop rendering and real model calls remain unverified in this local build; same-conversation host context is shared by the model, so public-mode boundaries are enforced strictly at export time.

### 中文
- 新增「自由复盘」（`F`）页：放在「给自己的信」（`I`）之后并与四个维度同级，在同一次 `save_review` 调用中仅基于当前对话里用户选定的脱敏材料生成（不读取账号历史，不纳入 `I` 域与敏感信息）。支持安全组合式排版、未知版式自动退化为基础正文且不执行代码、有依据的可选固定展示模块与「由你选用的 AI 生成」标注。默认开启，可在「更多 → 高级」关闭；关闭、无内容或仅做卡片时自动省略，不留空页、不阻断常规报告。
- 更新 PNG 长图与离线 HTML 导出：采用「我和 AI 的……」多语言标题（兼容中文「最近 30 天」）与按生成时区固定的实际日期（缺时区旧报告确定性按 UTC 解释）；自由复盘能放下用全篇，超出 4 张优先 `shareBlocks` 或按 `priority` 选取完整段落并保持阅读顺序，不硬截句、不丢尾页；可选 `freeReview` 为 `null`、类型无效、超长、仅标题或仅卡片时安全丢弃，不阻断常规报告保存。离线 HTML 默认 `includeSelf: true`（保留已授权 `I` 域观察与完整 `freeReview`，仍不导出原文出处/总评/实验）；关闭隐私开关后，两个格式均只包含公开 `H/A/S` 观察及基于其卡片分析的自由复盘。PNG 默认保留自由复盘全文，常规卡片始终排除 `I` 域。
- 整组 PNG 仅在最后一张底部出现一次本地化的 `melete-skill` 页脚，离线 HTML 附一个 GitHub 链接。
- 设置页更新日志现展示 `0.2.0` 九语变更说明、许可证切换说明与 GitHub 完整日志链接。
- 代码许可证从 Apache-2.0 切换为 **MITNC-1.0**（自定义源码可用许可，`LicenseRef-MITNC-1.0`，取自 `the-shop/mitnc@c60939f`；`plugin.json` 更新为 `LicenseRef-MITNC-1.0 AND CC-BY-4.0`）。照见图谱、方法库与文档保持 CC BY 4.0，此前按 Apache-2.0 发布的 `0.1.0` 及副本仍保留原授权。
- 说明：ChatGPT Work / Codex 真实桌面端渲染与真实模型调用本轮暂未实测；因同一对话上下文由模型共享，公开模式边界在导出写入层强制执行。

## 0.1.0 — 2026.12.20

### English
- Verified installation, tool discovery and page retrieval with Codex CLI. Desktop rendering in Work and Codex and live model calls still need verification.
- GitHub preview (`0.1.0`) of the Melete desktop plugin & MCP App targeting ChatGPT Work and Codex.
- DSH-aligned UI with 8 ancient civilization themes, architectural line-art backdrops, starry sky & sun/moon, emblems, and clickable Voices waterfall in 9 languages (`zh/en/ja/ko/es/fr/de/ru/pt`) with host locale auto-follow.
- Starts debriefs on explicitly selected chat material using the current host model (no disk chat reading, optional intention), with responsive narrow/wide layouts and equal-width Start & More panels.
- Debrief records with 4-domain reading, deduplicated judgment & event titles, in-place expandable original sources, next experiment, and long-card persistence.
- Added local PNG (multi-page) and offline HTML export for public observations (`H / A / S` only; excludes domain `I`, sources, summary, and experiment) with clear scope notices and retry handling.
- Added Your New World method library (28 methods in 9 languages) and Settings (language, 8 civilizations, confirmed record clear, changelog).

### 中文
- 已验证 Codex CLI 安装、工具发现与页面读取。Work 和 Codex 桌面内的页面显示及真实模型调用仍待验证。
- 新增 Melete 面向 ChatGPT 桌面 Work 与 Codex 的GitHub 预览版插件与 MCP App（`0.1.0`）。
- 沿用 DSH 视觉与交互：八大古文明主题、线描建筑背景、星空日月、印章徽章与可点击读全文的众声瀑布流，支持九语（`zh/en/ja/ko/es/fr/de/ru/pt`）自动跟随宿主与手动切换。
- 仅复盘当前对话中明确选定的材料并使用宿主当前模型（不读磁盘聊天、可选复盘意图），适配窄/宽窗口且开始复盘与「更多」等宽对齐。
- 复盘记录支持四域阅读、判断与事件双标题去重显示、原地展开原文出处、下次实验以及长卡片保存重读。
- 新增公开观察卡（仅 `H / A / S`；排除「自己」、出处、总评与实验）的本机多页长图 (PNG) 与离线 HTML 导出，含范围说明、防重与失败重试。
- 内置「你的新世界」28 条九语方法库与设置页（语言、八文明切换、二次确认清空本插件记录、更新日志）。
