---
type: validation
title: Analyse a priori des échantillons QI (12 items) et QE v2 (10 items)
status: draft
version: 0.1.0
sources: [../sources/condon-revelle-2014.md, ../sources/maccann-roberts-2008.md]
limits: [../limites/non-normalise.md, ../limites/rendu-graphique.md, ../qe/limites.md]
updated: 2026-12-30
---
# Analyse a priori des échantillons QI et QE (préparation aux tests d'usage)

> **Avertissement méthodologique** : toutes les probabilités de réussite, crédits moyens et temps figurant dans ce document sont des **hypothèses a priori** fondées sur l'analyse structurelle des items. Aucun chiffre ne constitue une mesure empirique, un étalonnage, un QI, un percentile ou un diagnostic.

Échantillons analysés :
- QI (12 items) : `data/sample/qi-sample.json`
- QE v2 (10 items SJT à crédit partiel) : `data/sample/qe-sample.json`

---

## 1. Tableau de difficulté attendue (hypothèses a priori)

### 1.1. Échantillon QI (12 items)

| Item | Famille | Niveau visé | Probabilité de réussite estimée (hypothèse) | Temps attendu | Justification (1 phrase) |
|---|---|---|---|---|---|
| `smp-mat-01` | Matrices | Facile | 0,80 | 30 s | Règle unique de rotation constante (+45°) sur une seule forme sans surcharge visuelle. |
| `smp-mat-02` | Matrices | Moyen | 0,55 | 45 s | Combine deux règles simultanées (forme par ligne et progression numérique avec décalage). |
| `smp-mat-03` | Matrices | Difficile | 0,30 | 65 s | L'opérateur XOR binaire sur 6 segments génère une forte confusion avec l'union visuelle (OR). |
| `smp-ser-01` | Suites | Facile | 0,85 | 25 s | Suite arithmétique élémentaire à raison constante (+6) immédiatement repérable. |
| `smp-ser-02` | Suites | Moyen | 0,55 | 45 s | Exige un pas croissant (+3 à +7) combiné à un rebouclage alphabétique modulo 26. |
| `smp-ser-03` | Suites | Difficile | 0,30 | 65 s | Deux sous-suites entrelacées dont l'une suit une accélération négative non linéaire. |
| `smp-ver-01` | Verbal | Facile | 0,85 | 25 s | Analogie fonctionnelle courante (instrument → grandeur mesurée) à faible charge lexicale. |
| `smp-ver-02` | Verbal | Moyen | 0,60 | 45 s | Double déplacement temporel relatif (+2 puis −2) sujet aux erreurs d'ancrage d'un jour. |
| `smp-ver-03` | Verbal | Difficile | 0,35 | 70 s | Énigme d'exclusion logique nécessitant de croiser la contrainte de fausseté totale sur trois boîtes. |
| `smp-rot-01` | Rotation 3D | Facile | 0,70 | 40 s | Chaîne de 8 cubes à faible inclinaison (20°), où l'inversion verticale z → −z reste saillante. |
| `smp-rot-02` | Rotation 3D | Moyen | 0,50 | 55 s | Chaîne de 9 cubes à 60° introduisant des occlusions partielles et un piège de détail à 1 cube. |
| `smp-rot-03` | Rotation 3D | Difficile | 0,25 | 75 s | Chaîne de 10 cubes inclinée de 140° autour de l'axe horizontal avec fortes occlusions et raccourci 0,92. |

### 1.2. Échantillon QE v2 (10 items SJT, crédit sur 2)

| Item | Domaine | Type / Consigne | Niveau visé (hypothèse) | Crédit moyen estimé / 2 (hypothèse) | Temps attendu | Justification (1 phrase) |
|---|---|---|---|---|---|---|
| `smp-qe-c1` | Compréhension | Dilemme (`devrait`) | Moyen | 1,25 | 40 s | Décodage d'une frustration masquée par politesse avec deux options plausibles à niveau 1. |
| `smp-qe-c1b` | Compréhension | Dilemme (`feriez`) | Moyen | 1,15 | 40 s | Variante comportementale appariée à `c1`, où l'option de réserve (`b`, clé 1) attire davantage en pratique. |
| `smp-qe-c2` | Compréhension | Dilemme (`devrait`) | Moyen | 1,30 | 40 s | Identification d'une ambivalence émotionnelle (enthousiasme/tristesse) face à une transition majeure. |
| `smp-qe-c3` | Compréhension | Standard (`devrait`) | Facile-Moyen | 1,40 | 35 s | Sentiment d'illégitimité derrière la minimisation d'un succès ; distracteur `d` (besoin d'air) plausible. |
| `smp-qe-c4` | Compréhension | Dilemme (`devrait`) | Facile-Moyen | 1,45 | 40 s | Deux options à clé 2 (`b` et `d`) traduisent deux postures émotionnellement ajustées face à l'envie/déception. |
| `smp-qe-g1` | Gestion | Dilemme (`devrait`) | Moyen | 1,35 | 45 s | Arbitrage travail/famille avec deux stratégies efficaces (`b` négociation, `d` entraide) et un compromis réaliste (`a`). |
| `smp-qe-g1b` | Gestion | Dilemme (`feriez`) | Moyen-Difficile | 1,15 | 45 s | Variante `feriez` appariée à `g1`, où l'accommodation coûteuse (`b`, clé 1) est souvent choisie en réel. |
| `smp-qe-g2` | Gestion | Dilemme (`devrait`) | Moyen | 1,35 | 45 s | Conflit entre qualité d'un rendu collectif et préservation du lien avec un camarade en difficulté. |
| `smp-qe-g3` | Gestion | Dilemme (`devrait`) | Moyen | 1,30 | 45 s | Gestion des limites familiales combinant maintien du lien et prévention de l'épuisement. |
| `smp-qe-g4` | Gestion | Standard (`devrait`) | Facile-Moyen | 1,45 | 40 s | Refus budgétaire délicat avec deux réponses constructives (clé 2) bien différenciées de l'évitement. |

---

## 2. Cohérence interne (analyse structurelle)

### 2.1. Alignement des construits et risques de contradiction
- **QI** : chaque famille mobilise une opération cognitive identifiable (induction de règle visuo-spatiale pour `matrices`, détection de régularité séquentielle pour `series`, inférence sémantique/logique pour `verbal`, transformation mentale 3D pour `rotation`). Aucune règle ne se contredit entre items.
- **QE** : les 5 items de `comprehension` portent tous sur le décodage d'émotions nuancées, ambivalentes ou masquées ; les 5 items de `gestion` portent tous sur l'arbitrage comportemental sous contrainte (temps, relation, budget, équité). Point de vigilance : sur `smp-qe-c4`, l'option `d` (*respecter son besoin de distance*) relève autant de la régulation relationnelle (`gestion`) que du décodage pur (`comprehension`), ce qui peut brouiller la frontière entre les deux sous-scores.

### 2.2. Redondance
- **QI** : aucune redondance entre les 12 items (12 mécanismes distincts).
- **QE** : les deux paires (`smp-qe-c1`/`c1b` et `smp-qe-g1`/`g1b`) sont volontairement parallèles (même structure psychologique, contexte professionnel voisin) pour mesurer l'écart `devrait` / `feriez`. Elles ne doivent pas être comptées comme deux items indépendants lors d'une estimation d'alpha sans tenir compte de leur dépendance locale. En dehors des paires, `smp-qe-g2` et `smp-qe-g3` sont bien différenciés par le contexte et la nature du conflit.

### 2.3. Progression de la difficulté par famille
- **QI** : progression monotone attendue (`easy` → `medium` → `hard`) dans les 4 familles, contrôlée par le nombre de règles simultanées (`matrices`, `series`), la profondeur d'inférence (`verbal`) et le nombre de cubes / l'angle d'occlusion (`rotation`).
- **QE** : l'échantillon se concentre dans la zone centrale (crédit moyen attendu `1,15` à `1,45 / 2`), volontairement loin du plafond observé en v1 (`37/37`), mais manque peut-être d'un item très difficile (crédit attendu `0,70–0,90`) pour discriminer le haut de distribution.

### 2.4. Cohérence entre consignes appariées (`devrait` / `feriez`)
- Les paires `smp-qe-c1`/`c1b` et `smp-qe-g1`/`g1b` conservent exactement les mêmes 4 stratégies sous-jacentes (`reappraisal`/`problem-solving`, `suppression`, `avoidance`, `rumination`/`social-support`) et la même répartition de clés (`[1,2,0,1]` et `[1,2,0,2]`). L'écart `devrait − feriez` attendu est légèrement positif (`+0,10` à `+0,20` point), conforme à la littérature SJT (la consigne « que feriez-vous ? » réduit la désirabilité sociale).

---

## 3. Cohérence entre les deux tests (QI et QE)

- **Construits distincts** : le QI évalue la résolution de problèmes abstraits à réponse unique objectivement démontrable (règles formelles, géométrie 3D) ; le QE v2 évalue le jugement social en situation incertaine avec barème par consensus de panel.
- **Risques de recouvrement (variance partagée)** :
  - **Charge de lecture et vocabulaire français** : les items `verbal` du QI (`smp-ver-02`, `smp-ver-03`) et l'ensemble des vignettes QE sollicitent la compréhension fine du français écrit. Un répondant peu à l'aise en lecture risque d'être pénalisé sur les deux tests pour une raison étrangère aux construits visés.
  - **Mémoire de travail** : comparer 4 options de ~13–15 mots dans le QE mobilise la mémoire de travail verbale, déjà sollicitée par `smp-ver-03` et `smp-ser-03`.
- **Effet de la longueur des textes** : dans le QE, les énoncés font 35 à 45 mots et les options 11 à 16 mots (~350 à 400 mots lus sur 10 items). L'homogénéisation stricte des longueurs entre options (≤ 15 % d'écart autour de la médiane) neutralise l'indice de longueur *intra-item*, mais la fatigue de lecture reste un facteur à surveiller en fin de passation (28 items ≈ 1 200 mots).

---

## 4. Risques de biais de forme et audit de longueur (QE)

- **Mots absolus** : **0 occurrence** dans `data/sample/qe-sample.json` (vérifié par `scripts/check-items.js` sur la liste de 12 termes absolus).
- **Position des bonnes réponses (`key = 2`)** : répartie de façon neutre dans le fichier (`a`: 2, `b`: 4, `c`: 3, `d`: 6 sur l'ensemble des clés 2) et tirée uniformément à l'exécution (`[25,3 %, 24,5 %, 24,6 %, 25,7 %]` sur 10 000 graines).
- **Indices grammaticaux** : toutes les options débutent par un verbe d'action à l'infinitif suivi d'un objet et d'une conséquence ou condition courte (registre homogène).
- **Simulateur de tricheurs** (`scripts/simulate-cheaters.js`, 200 tirages) : hasard `58,75 %` ; toujours la plus longue `50,00 %` (écart `8,75 pts`) ; toujours la plus courte `66,70 %` (écart `7,95 pts`) ; toujours position A `56,30 %` (écart `2,45 pts`). Tous les écarts sont ≤ 10 points.

### Longueur en mots de chaque option QE (`data/sample/qe-sample.json`)

| Item | Opt. `a` (clé) | Opt. `b` (clé) | Opt. `c` (clé) | Opt. `d` (clé) | Option(s) la/les plus longue(s) (en mots) | Clé 2 la plus longue (mots) ? |
|---|---|---|---|---|---|---|
| `smp-qe-c1` | 15 mots (k1) | 13 mots (k2) | 13 mots (k0) | 11 mots (k1) | `a` (15 mots) | Non |
| `smp-qe-c1b` | 13 mots (k0) | 14 mots (k1) | 14 mots (k2) | 14 mots (k1) | `b`, `c`, `d` (14 mots) | Ex æquo |
| `smp-qe-c2` | 16 mots (k0) | 13 mots (k1) | 15 mots (k1) | 12 mots (k2) | `a` (16 mots) | Non |
| `smp-qe-c3` | 13 mots (k2) | 15 mots (k1) | 15 mots (k0) | 14 mots (k1) | `b`, `c` (15 mots) | Non |
| `smp-qe-c4` | 13 mots (k1) | 13 mots (k2) | 13 mots (k0) | 12 mots (k2) | `a`, `b`, `c` (13 mots) | Ex æquo |
| `smp-qe-g1` | 14 mots (k1) | 14 mots (k2) | 12 mots (k0) | 12 mots (k2) | `a`, `b` (14 mots) | Ex æquo |
| `smp-qe-g1b` | 13 mots (k0) | 14 mots (k1) | 14 mots (k2) | 13 mots (k2) | `b`, `c` (14 mots) | Ex æquo |
| `smp-qe-g2` | 14 mots (k0) | 15 mots (k1) | 14 mots (k2) | 13 mots (k2) | `b` (15 mots) | Non |
| `smp-qe-g3` | 13 mots (k2) | 14 mots (k1) | 13 mots (k0) | 14 mots (k2) | `b`, `d` (14 mots) | Ex æquo |
| `smp-qe-g4` | 14 mots (k1) | 14 mots (k0) | 11 mots (k2) | 14 mots (k2) | `a`, `b`, `d` (14 mots) | Ex æquo |

*Constat* : aucune option de clé 2 n'est **strictement** la plus longue en mots dans les 10 items (0/10 en mots stricts ; 2/10 en caractères, soit 20 % par domaine, sous le seuil de 35 %). En revanche, le tricheur « toujours la plus courte en caractères » obtient `+7,95 pts` au-dessus du hasard (sous le seuil de 10 pts, mais à surveiller lors de l'extension).

---

## 5. Items à réécrire en priorité (5 maximum)

1. **`smp-qe-g1` et `smp-qe-g1b` (QE – gestion)** : les deux options à clé 2 (`b` et `d` / `c` et `d`) sont sensiblement plus courtes en caractères (72–79 car.) que les options de clé 0/1 (86–89 car.), ce qui explique l'avantage résiduel (`+7,95 pts`) du tricheur « plus courte ». **Proposition** : étoffer de 8 à 10 caractères les options de clé 2 (en précisant le compromis) pour centrer leur longueur sur la médiane (~86 car.).
2. **`smp-qe-c4` (QE – compréhension)** : l'option `d` (*Respecter son besoin temporaire de distance…*) décrit une action de régulation (`gestion`) plutôt qu'un décodage émotionnel pur. **Proposition** : reformuler `d` en hypothèse d'état interne (*« Estimer qu'elle a besoin d'un bref recul pour dépasser sa déception sans rompre le lien »*).
3. **`smp-qe-g4` (QE – gestion)** : l'item est classé `standard` mais comporte deux options à clé 2 (`c` et `d`) très proches en bénéfice, ce qui risque d'élever son crédit moyen au-delà de `1,50`. **Proposition** : abaisser l'une des deux options en clé `1` en y introduisant un coût relationnel plus marqué (ex. réponse exclusivement écrite sans proposition de retrouvailles).
4. **`smp-ver-03` (QI – verbal)** : l'énigme des trois boîtes est un classique connu d'une partie du public instruit (risque de familiarité / effet mémoire plutôt que raisonnement fluide pur). **Proposition** : remplacer le contexte « pommes/poires/mixte » par un scénario d'étiquetage moins familier (ex. trois tiroirs de câbles ou trois dossiers de laboratoire) conservant la même structure logique.
5. **`smp-rot-03` (QI – rotation 3D)** : l'inclinaison à 140° autour de l'axe horizontal combinée à 10 cubes peut produire des occlusions masquant totalement un cube déplacé. **Proposition** : vérifier visuellement le rendu SVG des 4 options et, si un cube déplacé est masqué, limiter l'inclinaison à `120°` ou déplacer un cube périphérique visible.

---

## 6. Plan de recueil pour les tests d'usage

- **Effectif minimal** : **20 à 30 participants** recrutés hors équipe de rédaction, aux profils variés (âge, niveau d'études, secteur), en conditions réelles non supervisées (avec export JSON volontaire transmis à l'équipe, sans collecte automatique sur le site).
- **Mesures relevées par item** :
  - option choisie (et crédit 0/1/2 pour le QE, réussite 0/1 pour le QI, ou abstention `-1`),
  - temps de réponse (`rtMs`),
  - commentaires libres post-passation (ambiguïtés de consigne, lisibilité 3D, longueur perçue).
- **Statistiques calculées** (hors ligne sur le lot d'exports JSON) :
  - **Difficulté** : proportion de réussite $p$ (QI) et crédit moyen sur 2 (QE),
  - **Discrimination** : corrélation item-total corrigée ($r_{it}$),
  - **Endossement** : fréquence de choix de chaque option (`a`, `b`, `c`, `d`),
  - **Fidélité** : alpha de Cronbach et SEM par test (publiés avec l'effectif $N$ et la mention *« échantillon d'essai non représentatif »*),
  - **Effet plafond** : pourcentage de participants atteignant ≥ 95 % du score/crédit maximal,
  - **Écart apparié** : moyenne et dispersion de `devrait − feriez` sur les paires QE.
- **Seuils d'acceptation d'un item** :
  - QE : crédit moyen compris entre **0,5 et 1,5** (sur 2),
  - QI : proportion de réussite cohérente avec le niveau visé (`easy`: 0,70–0,90 ; `medium`: 0,40–0,70 ; `hard`: 0,15–0,45),
  - **Discrimination ≥ 0,20** (corrélation item-total corrigée),
  - **Aucune option à plus de 60 % d'endossement**,
  - **Effet plafond global < 10 %** de l'échantillon.
