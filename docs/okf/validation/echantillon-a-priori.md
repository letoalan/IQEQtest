---
type: validation
title: Analyse a priori des échantillons QI (12 items) et QE v2 (10 items)
status: draft
version: 0.2.0
sources: [../sources/condon-revelle-2014.md, ../sources/maccann-roberts-2008.md]
limits: [../limites/non-normalise.md, ../limites/rendu-graphique.md, ../qe/limites.md]
updated: 2026-12-30
---
# Analyse a priori des échantillons QI et QE (v0.2 — post-relecture)

> **Avertissement méthodologique** : toutes les probabilités de réussite, crédits moyens et temps figurant dans ce document sont des **hypothèses a priori** fondées sur l'analyse structurelle des items. Aucun chiffre ne constitue une mesure empirique, un étalonnage, un QI, un percentile ou un diagnostic. Les clés QE sont provisoirement marquées `author-draft` (`raters: 1`) en attendant la notation indépendante d'un panel de 5 relecteurs.

Échantillons analysés :
- QI (12 items) : `data/sample/qi-sample.json`
- QE v2 (10 items SJT à crédit partiel) : `data/sample/qe-sample.json`

---

## 1. Tableau de difficulté attendue (hypothèses a priori)

### 1.1. Échantillon QI (12 items — total attendu : 455 s, soit ~38 s/item)

| Item | Famille | Niveau visé | Probabilité de réussite estimée (hypothèse) | Temps attendu | Justification (1 phrase) |
|---|---|---|---|---|---|
| `smp-mat-01` | Matrices | Facile | 0,80 | 25 s | Règle unique de rotation constante (+45°) sur une seule forme sans surcharge visuelle. |
| `smp-mat-02` | Matrices | Moyen | 0,55 | 35 s | Règle explicite `(ligne + colonne + 1)` combinée à une forme fixe par ligne (sans ambiguïté de départ). |
| `smp-mat-03` | Matrices | Difficile | 0,30 | 55 s | L'opérateur XOR binaire sur 6 segments génère une forte confusion avec l'union visuelle (OR). |
| `smp-ser-01` | Suites | Facile | 0,85 | 20 s | Suite arithmétique élémentaire (+6) avec 4 options impaires où la réponse (37) n'est pas centrale. |
| `smp-ser-02` | Suites | Moyen | 0,55 | 35 s | Exige un pas croissant (+3 à +7) combiné à un rebouclage alphabétique modulo 26. |
| `smp-ser-03` | Suites | Difficile | 0,30 | 50 s | Deux sous-suites entrelacées dont l'une accélère négativement ; réponse (17) minimale parmi 4 impairs. |
| `smp-ver-01` | Verbal & logique | Facile | 0,85 | 15 s | Analogie fonctionnelle courante (instrument → grandeur mesurée) à faible charge lexicale. |
| `smp-ver-02` | Verbal & logique | Moyen | 0,60 | 25 s | Double déplacement temporel relatif (+2 puis −2) sujet aux erreurs d'ancrage d'un jour. |
| `smp-ver-03` | Verbal & logique | Difficile | 0,35 | 45 s | Exclusion logique sur 3 tiroirs de laboratoire (habillage non classique, 4 options de 33–36 car.). |
| `smp-rot-01` | Rotation 3D | Facile | 0,70 | 30 s | Chaîne chirale de 8 cubes à 3 coudes exacts (20°), déplacement terminal `(1,2,−2) → (2,2,−3)` sans collision. |
| `smp-rot-02` | Rotation 3D | Moyen | 0,50 | 45 s | Chaîne chirale de 9 cubes à 3 coudes exacts (60°), déplacement terminal `(2,2,−2) → (3,2,−3)` sans collision. |
| `smp-rot-03` | Rotation 3D | Difficile | 0,25 | 60 s | Chaîne chirale de 10 cubes à 3 coudes exacts inclinée à 120° horizontalement, déplacement `(1,2,−2) → (2,3,−2)`. |

### 1.2. Échantillon QE v2 (10 items SJT, crédit sur 2, niveau visé explicite)

| Item | Domaine | Type / Consigne | Niveau visé (hypothèse) | Crédit moyen estimé / 2 (hypothèse) | Temps attendu | Justification (1 phrase) |
|---|---|---|---|---|---|---|
| `smp-qe-c1` | Compréhension | Dilemme (`devrait`) | Moyen | 1,10 | 40 s | Décodage pur d'une déception contenue sous la politesse face à deux hypothèses émotionnelles à clé 1. |
| `smp-qe-c1b` | Compréhension | Dilemme (`feriez`) | Moyen | 1,05 | 35 s | Même énoncé et mêmes options que `c1` pour isoler uniquement l'effet de consigne `devrait` / `feriez`. |
| `smp-qe-c2` | Compréhension | Dilemme (`devrait`) | Moyen | 1,15 | 40 s | Coexistence entre élan et peine de quitter ses repères, sans indice lexical exclusif à la clé 2. |
| `smp-qe-c3` | Compréhension | Standard (`devrait`) | Facile | 1,35 | 35 s | Gêne publique et doute de légitimité bien distincts de deux lectures erronées à clé 0. |
| `smp-qe-c4` | Compréhension | Dilemme (`devrait`) | Difficile | 0,95 | 40 s | Besoin de recul protecteur (`suppression`, clé 2) opposé à deux lectures plausibles mais incomplètes (clé 1). |
| `smp-qe-g1` | Gestion | Dilemme (`devrait`) | Moyen | 1,15 | 40 s | Priorisation négociée (clé 2 unique) hiérarchisée au-dessus du sacrifice personnel ou du report sur un pair (clé 1). |
| `smp-qe-g1b` | Gestion | Dilemme (`feriez`) | Moyen | 1,00 | 35 s | Même énoncé et mêmes options que `g1` ; l'accommodation tardive (`b`, clé 1) attire davantage en tendance réelle. |
| `smp-qe-g2` | Gestion | Dilemme (`devrait`) | Difficile | 0,95 | 40 s | Reprise ciblée à deux (clé 2) face à une correction solitaire discrète (clé 1) et deux sorties rigides (clé 0). |
| `smp-qe-g3` | Gestion | Dilemme (`devrait`) | Moyen | 1,05 | 40 s | Pause stratégique de désescalade (`avoidance`, clé 2) préférable à la confrontation à chaud (`problem-solving`, clé 0). |
| `smp-qe-g4` | Gestion | Standard (`devrait`) | Facile | 1,30 | 35 s | Refus chaleureux avec alternative (clé 2) distinct d'un refus sec (clé 1) et de l'évitement ou du découvert (clé 0). |

---

## 2. Cohérence interne (analyse structurelle)

- **Alignement et frontières de construits** :
  - Côté QI, la famille `verbal` regroupe une analogie sémantique (`ver-01`) et deux items de logique verbale (`ver-02`, `ver-03`) ; elle est désormais documentée comme **Raisonnement verbal et logique**.
  - Côté QE, la frontière entre `comprehension` (uniquement des hypothèses d'états/intentions internes) et `gestion` (uniquement des choix d'actions) est strictement respectée sur les 10 items.
- **Clé contextuelle (non réductible à une typologie fixe)** :
  - Chaque item ne porte qu'**une seule option à clé 2**, créant une vraie hiérarchie (`2 > 1 > 0`).
  - La stratégie ne dicte plus la clé : `avoidance` vaut `2` dans `smp-qe-g3` (pause de désescalade) et `1` dans `smp-qe-c4`, tandis que `problem-solving` vaut `0` dans `smp-qe-g3` (insister à chaud) et `1` dans `smp-qe-g4`.
- **Plancher hasard abaissé** : le score moyen au hasard passe de `57,5 %` à **`46,65 %`**, élargissant nettement la plage utile de discrimination.
- **Paires strictement équivalentes (`devrait` / `feriez`)** : `smp-qe-c1`/`c1b` et `smp-qe-g1`/`g1b` partagent un énoncé et des options strictement identiques afin d'isoler l'effet de consigne sans biais de contenu.

---

## 3. Cohérence entre les deux tests (QI et QE)

- **Construits distincts et recouvrements** : le QI repose sur des règles formelles à solution unique démontrable ; le QE repose sur un jugement contextuel calibré par consensus social. Le principal recouvrement reste la **compréhension en lecture du français** (environ 90–100 mots par item QE, partagée avec `verbal` du QI).
- **Calibrage de la durée** : les temps attendus ont été révisés à la baisse (455 s pour 12 items QI, 380 s pour 10 items QE) au regard des passations pilotes du 30 décembre (11 min 35 s et 8 min 34 s). L'échantillon de pré-test permettra d'ajuster le nombre d'items cibles pour approcher 20 minutes si souhaité.
- **Niveaux visés homogènes** : les deux échantillons portent désormais un `targetLevel` explicite (`easy`, `medium`, `hard`).

---

## 4. Risques de biais de forme et audit de longueur (QE)

- **Mots absolus** : **0 occurrence** (vérifié par `scripts/check-items.js`).
- **Position des clés `2`** : répartition neutre dans le fichier (`[3, 2, 3, 2]` pour QE, `[3, 3, 3, 3]` pour QI) et distribution uniforme par graine vérifiée en CI sur 10 000 tirages (`[25,26 %, 24,48 %, 24,60 %, 25,66 %]`, toutes dans `[20 %, 30 %]`).
- **Simulateur de tricheurs** (`scripts/simulate-cheaters.js`, 200 tirages) : hasard `46,65 %` ; plus longue `39,88 %` (écart `6,77 pts`) ; plus courte `50,00 %` (écart `3,35 pts`) ; position A `44,27 %` (écart `2,38 pts`). Tous les écarts sont ≤ 10 points.

### Longueur en mots et caractères de chaque option QE (`data/sample/qe-sample.json`)

| Item | Opt. `a` (clé) | Opt. `b` (clé) | Opt. `c` (clé) | Opt. `d` (clé) | Option(s) la/les plus longue(s) (mots) |
|---|---|---|---|---|---|
| `smp-qe-c1` | 15 mots / 85 c (k1) | 14 mots / 88 c (k2) | 16 mots / 92 c (k0) | 14 mots / 92 c (k1) | `c` (16 mots) |
| `smp-qe-c1b` | 15 mots / 85 c (k1) | 14 mots / 88 c (k2) | 16 mots / 92 c (k0) | 14 mots / 92 c (k1) | `c` (16 mots) |
| `smp-qe-c2` | 16 mots / 94 c (k0) | 13 mots / 90 c (k1) | 16 mots / 96 c (k2) | 12 mots / 91 c (k1) | `a`, `c` (16 mots) |
| `smp-qe-c3` | 13 mots / 79 c (k2) | 14 mots / 86 c (k1) | 14 mots / 85 c (k0) | 14 mots / 87 c (k0) | `b`, `c`, `d` (14 mots) |
| `smp-qe-c4` | 14 mots / 92 c (k1) | 14 mots / 89 c (k0) | 15 mots / 85 c (k1) | 14 mots / 88 c (k2) | `c` (15 mots) |
| `smp-qe-g1` | 15 mots / 90 c (k2) | 15 mots / 89 c (k1) | 16 mots / 91 c (k0) | 16 mots / 93 c (k1) | `c`, `d` (16 mots) |
| `smp-qe-g1b` | 15 mots / 90 c (k2) | 15 mots / 89 c (k1) | 16 mots / 91 c (k0) | 16 mots / 93 c (k1) | `c`, `d` (16 mots) |
| `smp-qe-g2` | 15 mots / 87 c (k0) | 15 mots / 90 c (k1) | 15 mots / 91 c (k2) | 12 mots / 87 c (k0) | `a`, `b`, `c` (15 mots) |
| `smp-qe-g3` | 17 mots / 89 c (k0) | 17 mots / 89 c (k0) | 15 mots / 87 c (k1) | 12 mots / 79 c (k2) | `a`, `b` (17 mots) |
| `smp-qe-g4` | 15 mots / 89 c (k0) | 14 mots / 84 c (k0) | 14 mots / 88 c (k2) | 14 mots / 88 c (k1) | `a` (15 mots) |

---

## 5. Actions prioritaires avant le recueil empirique

1. **Passage en panel (Phase Q2)** : faire noter à l'aveugle les 46 items `items-v2.json` et les 10 items `qe-sample.json` par au moins 5 relecteurs indépendants pour remplacer `keySource.method: "author-draft"` par `"panel-consensus"` avec `iccOrW` calculé.
2. **Appliquer la révision « 1 seule clé 2 + clé contextuelle » à `data/qe/items-v2.json`** : généraliser la baisse du plancher hasard (`~46 %`) des 10 items échantillons à l'ensemble des 46 items candidats.
3. **Vérifier l'effet de mémoire sur les paires identiques** : espacer `smp-qe-c1` et `smp-qe-c1b` (et `g1`/`g1b`) d'au moins 10 items lors d'une même passation pour limiter le rappel littéral de la première réponse.
4. **Contrôle visuel du rendu SVG 3D** : inspecter le rendu `median`, `standard` et `hc` des 3 figures `smp-rot-01..03` (angle 20°, 60°, 120°) pour vérifier que chaque cube déplacé reste visuellement distinct malgré les occlusions.
5. **Révision éventuelle des temps cibles** : ajuster la durée indicative après les 20–30 premières passations réelles.

---

## 6. Plan de recueil pour les tests d'usage

- **Effectif minimal** : **20 à 30 participants** hors équipe, profils variés, passation autonome avec export JSON volontaire (aucune collecte serveur).
- **Mesures relevées** : réponse choisie, crédit (QE) ou réussite (QI), temps de réponse (`rtMs`) et commentaires libres post-passation.
- **Statistiques calculées** : difficulté ($p$ QI, crédit moyen QE / 2), corrélation item-total corrigée ($r_{it}$), ratios d'endossement par option, alpha de Cronbach et SEM (publiés avec $N$ et mention *« non représentatif »*), taux de plafond (≥ 95 %) et écart moyen `devrait − feriez`.
- **Seuils d'acceptation** : crédit moyen QE ∈ `[0,5 ; 1,5]`, discrimination $r_{it} \ge 0,20$, aucune option > 60 % d'endossement, plafond global < 10 %.
