# Änderungsprotokoll

## 0.6.14 — 2026.12.30

- `memoryEdits`, entfernte Kartentypen (`modeMeter / dotMatrix / pills`) und alte `blocks / profileCard / shareBlocks`-Kompatibilität entfernt, auf Kaleidoskop-`cards` vereinheitlicht und den `local-sc-`-Filter beim öffentlichen Export wiederhergestellt.
- Alle 9 READMEs, `ui.html` und das Plugin-Manifest auf Vorabversion `0.6.14` aktualisiert.

## 0.6.13 — 2026.12.29

- `memory-space.js` auf zeitliche Bucket-Stichproben, geringere Test-Rauschgewichtung und `works`/`stages` aktualisiert.
- Selbstporträt-Etiketten in `export.mjs` auf rahmenlose gleich große Karten (`#f6f0e3` / `#252a33`) umgestellt.
- Veraltete `0.6.5`-Angaben in allen 9 READMEs und `ui.html` auf `0.6.13` aktualisiert.

## 0.6.11 — 2026.12.27

- Die äußeren Doppelringe des Emblems wurden entfernt, der Ausschnitt auf `viewBox="104 158 1000 1000"` neu ausgerichtet, Größen im UI und HTML-Export harmonisiert und `icon-180.png` neu erzeugt.
- Die Lizenz für eigenen Code wurde von MITNC-1.0 auf MITNC-1.1 (`LicenseRef-MITNC-1.1`) aktualisiert. Bestehende Apache-2.0-Beiträge und CC BY 4.0 Lens bleiben unverändert.

## 0.6.10 — 2026.12.25

- Fixed two rounded-corner left-border crescent artifacts (`.mel-kp-memo` and `.mel-kp-memo-moment`) in `ui.html`.

## 0.6.9 — 2026.12.25

- Offenes JSON-Schema `extraStats` mit `Local` / `AI Estimate`-Badges, Hover-Erläuterung im Plugin und kompakter Darstellung in Teilen-Bildern ergänzt.

## 0.6.8 — 2026.12.24 · Mneme Pro

- Das Melete-Emblem auf dem Cover des Offline-HTML-Exports wurde von `28px` auf `34px` vergrößert, um besser zum `Melete`-Label zu passen.

## 0.6.7 — 2026.12.24 · Mneme Pro

- Das Melete-Emblem wurde durch eine präzise Vektor-Masterdatei ersetzt (exakt konzentrische Doppelringe, weiche Bézier-Kurven, transparentes `currentColor` für Hell/Dunkel-Anpassung). `icon-180.png` und Offline-HTML-Export wurden aktualisiert, Treppeneffekte entfernt und eingebettete SVGs um rund 20 KB verschlankt.

## 0.6.6 — 2026.12.24 · Mneme Pro

- Neues Melete-Emblem im Offline-HTML ergänzt (hell/dunkel).
- Obergrenzen im Erinnerungsraum auf 4 Hauptlinien (8 Stationen), 8 Nebenfächer, 10 Notizen und 6 offene Enden erhöht.
- Einheitliche 1px-Rahmen bei Notizkarten und kurzer Hinweis für natürlichen Ton in der freien Nachlese.

## 0.6.5 — 2026.12.23 · Mneme Pro

- Die neun READMEs erklären die Installation der Vorschau, den lokalen Codex-Rückblick und die Materialauswahl im Chat.
- Die Nachlese zur Zusammenarbeit füllt eine freie Stelle im zweispaltigen Raster, wenn der Bericht genug Material bietet. Die Analyse beginnt mit dem Urteil, das Selbstporträt verbindet prägnante Schilder mit einer praktischen Analyse, und die freie Nachlese bietet pro Karte eine eigene Sicht in einheitlichem Ton.
- Geschenke im KI-Brief bleiben im Offline-HTML in hellen und dunklen Designs sichtbar, auch wenn die Zeichnung keine Linienfarbe angibt.
- Chronologischer Ereignisstrom für den Erinnerungsraum und prägnantere Schilder-Prompts für das Selbstporträt synchronisiert (Version unverändert).
- Hilfsfunktionen für den Brief der KI synchronisiert (bleibt bei `0.6.5`): Rhythmus-Kontext, SVG-Bereinigung ohne Vorgabe-Icons (Schwarz/Weiß zu `currentColor`) und statischer HTML-Export (ohne `<iframe>`).
- Version und Ausgabename auf `0.6.5 · Mneme Pro` synchronisiert (`develop`-Zweig).
- Optionale Datenfelder für Erinnerungsraum (`memory` / `memoryEdits`), freien KI-Brief (`aiLetter`) und Selbstporträt-Schilder (`portraitTraits`) samt Server-Normalisierung und Offline-HTML-Export ergänzt; öffentliche Exporte filtern Stimmung, persönliche Notizen und eigene Fragmente strikt heraus und blenden bei Gesundheitshinweisen einen Arztvermerk ein.
- Seitenlimit für geteilte Bildexporte auf 9 angepasst.
- Farbpalette des freien Rückblicks harmonisiert; Geschmacksprofil, KI-Skizze, Notiz und KI-Angaben erscheinen nur im Filter „Alle“.

## 0.6.0 — 2026.12.21 · Prisma Max

- Bei genügend Material umfasst der freie Rückblick 6–9 Karten und ordnet sich nach realer Höhe neu an.
- Unabhängiges Selbstporträt und Notiz ergänzt (sicheres statisches SVG, manuell kopierbare Notiz und Sichtbarkeitssteuerung für Modellangaben). Versionsanzeige in den Einstellungen korrigiert.

## 0.5.1 — 2026.12.21 · Prisma Max

- Beim Seitenwechsel bleiben die vier Hauptregister an ihrer Position, auch wenn die Bildlaufleiste ein- oder ausgeblendet wird.

## 0.2.0 — 2026.12.20

- Seite „Freier Rückblick“ nach der Selbstbeobachtung hinzugefügt: wird im selben Durchlauf von der gewählten KI samt optionaler fundierter Karte erzeugt (standardmäßig aktiv, unter Mehr → Erweitert abschaltbar, ohne Leerseite).
- PNG- und Offline-HTML-Export aktualisiert: „KI und ich…“-Titel mit ursprünglichem lokalem Datum (bleibt beim Re-Export erhalten), Freier Rückblick zuerst (max. 4 PNG-Seiten), danach öffentliche Karten und einmalige melete-skill-Fußzeile am Ende (mit GitHub-Link im HTML).
- Der Export enthält standardmäßig den vollständigen freien Rückblick. Ohne diese Option enthält er nur öffentliche Beobachtungen und einen Rückblick aus öffentlichen Karten. HTML enthält standardmäßig auch „Du selbst“.
- Code-Lizenz von Apache-2.0 auf MITNC-1.0 (benutzerdefinierte Source-Available-Lizenz) umgestellt; Lens und Doku bleiben CC BY 4.0, frühere Apache-2.0-Versionen behalten ihre ursprüngliche Lizenz.

## 0.1.0 — 2026.12.20

- Erste lokale Entwicklungsversion (`0.1.0`) des Melete Desktop-Plugins & MCP App für ChatGPT Work und Codex.
- DSH-nahe Oberfläche mit 8 antiken Kulturen, Linien-Architektur, Sternenhimmel, Sonne/Mond, Stimmen-Stream und 9-Sprachen-Synchronisierung.
- Startet Nachlesen für explizit gewähltes Material über das aktuelle Host-Modell (kein Lesen lokaler Chats) im responsiven Layout.
- Vier-Bereiche-Ansicht, bereinigte Doppel-Titel, direkt aufklappbare Quellen, nächstes Experiment sowie lokaler Mehrseiten-PNG- und Offline-HTML-Export öffentlicher Karten (`H / A / S`).
- Methodenbibliothek „Deine neue Welt“ (28 Einträge) und bestätigtes Löschen der Plugin-Aufzeichnungen.
