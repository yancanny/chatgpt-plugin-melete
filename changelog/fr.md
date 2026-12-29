# Journal des changements

## 0.6.14 — 2026.12.30

- Suppression de `memoryEdits`, des types retirés (`modeMeter / dotMatrix / pills`) et de l’ancienne compatibilité `blocks / profileCard / shareBlocks`, unification sur les cartes kaléidoscope `cards` et restauration du filtre `local-sc-` à l’export public.
- Mise à jour des 9 README, de `ui.html` et du manifeste vers la préversion `0.6.14`.

## 0.6.13 — 2026.12.29

- Synchronisation de `memory-space.js` avec échantillonnage par tranches temporelles, atténuation du bruit de tests et support `works`/`stages`.
- Dans `export.mjs`, les cartels d’autoportrait deviennent sans bordure à taille égale (`#f6f0e3` / `#252a33`).
- Mise à jour des anciennes références `0.6.5` vers `0.6.13` dans les 9 README et `ui.html`.

## 0.6.11 — 2026.12.27

- Suppression des doubles anneaux extérieurs de l’emblème, recadrage en `viewBox="104 158 1000 1000"`, rééquilibrage des tailles dans l’interface et les exports HTML hors ligne, et régénération de `icon-180.png`.
- Passage de la licence du code auteur de MITNC-1.0 à MITNC-1.1 (`LicenseRef-MITNC-1.1`). Les contributions Apache-2.0 et Lens CC BY 4.0 restent inchangées.

## 0.6.10 — 2026.12.25

- Fixed two rounded-corner left-border crescent artifacts (`.mel-kp-memo` and `.mel-kp-memo-moment`) in `ui.html`.

## 0.6.9 — 2026.12.25

- Ajout du schéma JSON ouvert `extraStats` avec badges `Local` / `AI Estimate`, infobulles de méthode au survol dans le plugin et rendu épuré dans les images partagées.

## 0.6.8 — 2026.12.24 · Mneme Pro

- L’emblème Melete sur la couverture de l’export HTML hors ligne passe de `28px` à `34px` pour mieux s’équilibrer avec le libellé `Melete`.

## 0.6.7 — 2026.12.24 · Mneme Pro

- L’emblème Melete a été affiné avec un master vectoriel propre (double anneau strictement concentrique, courbes de Bézier fluides et `currentColor` transparent adapté aux thèmes clair/sombre), mettant à jour `icon-180.png` et l’export HTML hors ligne, tout en éliminant les crénelages et en allégeant les SVG intégrés d’environ 20 Ko.

## 0.6.6 — 2026.12.24 · Mneme Pro

- Ajout du nouvel emblème Melete dans le HTML hors ligne (clair/sombre).
- Limites de l’Espace mémoire portées à 4 fils (8 étapes), 8 tiroirs, 10 fragments et 6 fils ouverts.
- Bordures uniformes de 1px sur les mémos et indication de style naturel pour la revue libre.

## 0.6.5 — 2026.12.23 · Mneme Pro

- Les neuf README expliquent l’installation de l’aperçu, le bilan local de Codex et le choix des éléments dans le chat.
- Le bilan de collaboration complète la grille à deux colonnes si le bilan contient assez de matière. L’analyse commence par le constat, l’autoportrait associe des cartels expressifs à une analyse pratique et le bilan libre garde le même ton sous des angles variés.
- Dans le HTML hors ligne, les cadeaux de la lettre de l’IA restent lisibles en mode clair et sombre, même si le dessin ne précise pas la couleur du trait.
- Synchronisation du flux chronologique réel pour Espace Mémoire et des cartels plus vifs pour Autoportrait (version inchangée).
- Utilitaires de la Lettre de l’IA synchronisés (reste en `0.6.5`) : contexte rythmé, assainissement SVG des cadeaux sans icônes prédéfinies (monochrome vers `currentColor`) et rendu HTML statique (sans `<iframe>`).
- Version et édition synchronisées sur `0.6.5 · Mneme Pro` (branche `develop`).
- Ajout des champs optionnels Espace mémoire (`memory` / `memoryEdits`), Lettre libre de l’IA (`aiLetter`) et cartels d’autoportrait (`portraitTraits`), avec normalisation serveur et export HTML hors ligne ; l’export public exclut strictement les humeurs, notes personnelles et fragments privés, et affiche un rappel médical en cas d’indice de santé.
- Plafond des pages d’export partagé porté à 9.
- Palette de la réflexion libre harmonisée ; le profil de goût, le portrait de l’IA, le mémo et le colophon s’affichent uniquement sous le filtre « Tout ».

## 0.6.0 — 2026.12.21 · Prisma Max

- Si le contenu suffit, la réflexion libre vise 6 à 9 cartes et s’ajuste selon la hauteur réelle.
- Ajout d’Autoportrait et Mémo indépendants (SVG statique sécurisé, mot à copier manuellement et contrôle de visibilité du modèle). Correction de la version affichée dans les paramètres.

## 0.5.1 — 2026.12.21 · Prisma Max

- Les quatre onglets principaux gardent leur position quand vous changez de page, même si la barre de défilement apparaît ou disparaît.

## 0.2.0 — 2026.12.20

- Ajout de la page « Réflexion libre » après l’observation de soi, générée en une seule passe par l’IA choisie avec texte libre et carte facultative fondée (activée par défaut, désactivable dans Plus → Avancé, sans page vide).
- Mise à jour des exports PNG et HTML hors ligne : titre « L’IA et moi… » avec date locale d’origine (préservée lors des réexports), Réflexion libre d’abord (4 images PNG max), puis cartes publiques et pied de page unique melete-skill en fin de série (avec lien GitHub en HTML).
- L’export inclut par défaut la réflexion libre intégrale. Une fois l’option désactivée, seules les observations publiques et une réflexion fondée sur les cartes publiques sont exportées. Le HTML inclut aussi Vous-même par défaut.
- Passage de la licence du code d’Apache-2.0 à MITNC-1.0 (licence personnalisée à code source disponible) ; la grille et la documentation restent sous CC BY 4.0 et les anciennes versions gardent Apache-2.0.

## 0.1.0 — 2026.12.20

- Première version locale (`0.1.0`) du plugin bureau Melete et MCP App pour ChatGPT Work et Codex.
- Interface fidèle à DSH : 8 civilisations, architecture en lignes, ciel étoilé, soleil/lune, cascade de Voix et suivi automatique en 9 langues.
- Débrief basé uniquement sur le matériau choisi via le modèle actuel de l’hôte (sans lecture sur disque) avec mise en page adaptative.
- Historique en quatre domaines, double titre dédoublonné, sources dépliables sur place, prochaine expérience et export local PNG multipage / HTML hors ligne des cartes publiques (`H / A / S`).
- Bibliothèque « Votre nouveau monde » (28 méthodes) et effacement confirmé des données du plugin.
