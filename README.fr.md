# Melete — Plugin bureau pour ChatGPT (MCP App)

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

**Melete** vous aide à faire le point sur un extrait de conversation explicitement choisi selon quatre domaines (**Vous → IA**, **IA → Vous**, **Avec le monde**, **Vous-même**), puis à retenir une petite expérience vérifiable.

> **Melete 2026.12.23 · Mneme Pro · 0.6.5 · Aperçu de développement**

## Cibles et état des vérifications

Cible **ChatGPT Desktop (Work)** et **Codex** via `.agents/plugins/marketplace.json` (`melete-desktop` → `./plugins/melete`).

- **Vérifié localement :** serveur MCP stdio sous Node.js (zéro dépendance), UI MCP App dans Chrome iframe (9 langues, 8 civilisations, clair/sombre, 320–1280px).
- **À vérifier sur clients réels :** installation réelle et affichage global/fil dans les applications bureau ChatGPT Work et Codex.

## Prérequis et installation locale

- **Node.js** (v22+ recommandé ; vérifié sur Node.js 24). Zéro dépendance d’exécution.

**Codex CLI · aperçu depuis la branche `develop`**

```sh
codex plugin marketplace add yancanny/chatgpt-plugin-melete --ref develop
codex plugin add melete@melete-desktop
```

`Open Melete Review` · `open_melete` · `ui://melete/review-0.6.5.html`

## Utilisation, stockage local et désinstallation

1. Lancez un bilan depuis le panneau pour relire les conversations Codex disponibles localement sur les 30 derniers jours dans une tâche distincte en lecture seule. Melete masque les données sensibles avant de transmettre un résumé au modèle. Pour un bilan dans le chat, choisissez le contenu dans la conversation en cours. Ce mode utilise le modèle actif de l’hôte et peut consulter son historique ou sa mémoire intégrés si l’accès est autorisé.
2. Les bilans sont stockés dans `~/.melete/chatgpt/reviews/` et les exports PNG/HTML dans `~/.melete/chatgpt/exports/` (`0600`). L’export inclut par défaut la réflexion libre intégrale. Une fois l’option désactivée, seules les observations publiques et une réflexion fondée sur les cartes publiques sont exportées. Le HTML inclut aussi Vous-même par défaut. L’export omet les sources originales, le bilan, la prochaine expérience et les échanges bruts. Relisez le fichier avant de le partager.
3. Utilisez **Paramètres → Effacer les données du plugin** (avec confirmation) pour nettoyer les bilans, supprimez `~/.melete/chatgpt/` si besoin, et retirez **Melete** des paramètres bureau.

## Licence

Code : dès v0.2.0 passage d’Apache-2.0 à MITNC-1.0 (licence personnalisée à code source disponible, `LicenseRef-MITNC-1.0` ; les versions antérieures gardent Apache-2.0) · Documentation et grille : CC-BY-4.0

## Choisissez votre Melete

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)
