# QE – Spécification d'implémentation (v1.2 du plan)

Date : 30 décembre 2026. Complète `PLAN-IMPLEMENTATION.md` (v1.1) et remplace ses décisions sur le QE (section 2 : « QE – modèle » et « QE – licence »).
Statut : brouillon. Les décisions marquées **[défaut]** sont posées faute de réponse et restent à valider.

## 1. Pourquoi cette révision

Les résultats du 30 décembre 2026 (37/37 en 8 min 34 s) et la relecture des items ont révélé trois défauts :

1. **Indice de forme** : la bonne réponse est la plus longue. Le test se réussit sans comprendre la situation.
2. **Clé « idéale »** : l'option retenue est la meilleure solution théorique, pas ce que l'on fait en pratique. Le test mesure la connaissance de la norme, pas la compétence en situation.
3. **Absence d'ambiguïté** : une seule réponse défendable. Pas de dilemme entre plusieurs bonnes réponses de niveaux différents.

Défaut complémentaire : en compréhension, la bonne réponse était en position 0 dans 10 items sur 19 (53 %, attendu : environ 25 %). L'ordre des options n'est probablement pas mélangé correctement.

Conséquence : effet plafond (100 %), aucune discrimination, aucune fidélité estimable.

## 2. Références normatives (accès libre)

| Référence | Usage dans le projet |
|---|---|
| Standards for Educational and Psychological Testing (AERA, APA, NCME, 2014, open access) | Cadre de validité, fidélité, équité, conception (chap. 4) et scores (chap. 5) |
| Haladyna & Downing (1989), Haladyna, Downing & Rodriguez (2002) | Règles de rédaction des options : longueur voisine, homogénéité, pas d'indice grammatical, pas d'absolus |
| ITC Guidelines for Translating and Adapting Tests (2e éd., 2017) | Processus de traduction, preuves d'équivalence, documentation |
| Littérature sur les tests de jugement situationnel (SJT) | Clés par consensus, crédit partiel par distance à la clé, formats d'évaluation |

Ces textes fixent des principes ; ils ne fournissent pas de barème prêt à l'emploi. Les choix de construction ci-dessous sont des décisions du projet, à documenter dans OKF.

## 3. Décisions de conception

| # | Décision | Statut |
|---|---|---|
| D1 | Format SJT à crédit partiel : chaque option reçoit un niveau d'efficacité dans la clé (2 = très efficace, 1 = acceptable, 0 = inefficace). Le répondant choisit une option, son crédit est le niveau de la clé. | [défaut] |
| D2 | Au moins 40 % des items sont des **dilemmes** : deux options ou plus à niveau 2 ou 1, avec compromis explicite (coût émotionnel, relationnel ou temporel). | [défaut] |
| D3 | Deux consignes sur un sous-ensemble d'items appariés : « Que devrait-on faire ? » (connaissance) et « Que feriez-vous ? » (comportement). L'écart est affiché comme indicateur exploratoire, pas comme score. | [défaut] |
| D4 | Clé construite par **consensus d'un panel** (au moins 5 relecteurs), puis confrontée aux choix observés pendant les tests d'usage. Pas de clé écrite par un seul auteur. | [défaut] |
| D5 | **Items originaux**, inspirés des construits (compréhension et gestion des émotions) mais sans reprise des vignettes STEU ou STEM. Cela supprime la dépendance de licence pour une monétisation future et évite une traduction non validée. | [défaut] – change le plan v1.1 |
| D6 | Durée visée : 20 minutes, soit environ 28 items à 40 s (les dilemmes se lisent plus lentement). | [défaut] |
| D7 | Score = % du crédit maximal (somme des niveaux obtenus / 2 × nombre d'items), par domaine et au total. Aucun « QE » standardisé. | validé (principe du plan) |
| D8 | Contrôles de qualité automatisés en CI, bloquants (section 6). | validé |

## 4. Schéma d'un item (v2)

```json
{
  "schemaVersion": "2.0.0",
  "id": "qe-c-014",
  "domain": "comprehension",
  "context": "travail",
  "type": "dilemme",
  "stem": "Texte de la situation (3 à 5 phrases, première personne ou observateur).",
  "instruction": "devrait",
  "pairedWith": "qe-c-014b",
  "options": [
    { "id": "a", "text": "…", "strategy": "reappraisal",   "key": 2 },
    { "id": "b", "text": "…", "strategy": "suppression",   "key": 1 },
    { "id": "c", "text": "…", "strategy": "avoidance",     "key": 0 },
    { "id": "d", "text": "…", "strategy": "rumination",    "key": 1 }
  ],
  "keySource": { "method": "panel-consensus", "raters": 5, "iccOrW": null, "version": "0.1" },
  "stats": { "n": 0, "meanCredit": null, "discrimination": null, "endorsement": {} },
  "review": { "status": "draft", "lengthCheck": null, "positionCheck": null }
}
```

Règles :
- 4 options par item (3 acceptables pour les items simples).
- La position des options est tirée au sort avec la graine, jamais fixée dans le fichier.
- `strategy` sert à l'analyse, jamais à l'affichage.

## 5. Gabarit de rédaction des options

Chaque option suit une structure comparable : **verbe d'action + objet + conséquence courte**, sans modalité absolue.

Règles (inspirées de Haladyna et al.) :
- Longueur voisine : écart maximal de 15 % entre l'option la plus longue et la médiane.
- Même registre, même structure grammaticale, pas de formules absolues (« toujours », « jamais », « complètement »).
- Pas d'option « la plus détaillée » : le niveau 2 n'est pas plus riche que les autres.
- Chaque option mélange un coût et un bénéfice, pour qu'aucune ne soit parfaite.
- Distracteurs plausibles, issus de stratégies réelles : réévaluation, soutien social, résolution de problème, suppression, évitement, rumination, dramatisation.
- Niveaux de clé répartis : au moins un item sur deux a deux options à niveau ≥ 1.
- Situations contextualisées (travail, études, famille, vie sociale), neutres culturellement autant que possible.

## 6. Contrôles automatisés (`scripts/check-items.js`)

Tous bloquants en CI.

| Contrôle | Seuil |
|---|---|
| Écart de longueur entre options | ≤ 15 % autour de la médiane |
| La bonne réponse (key = 2 la plus longue) est la plus longue | ≤ 35 % des items du domaine |
| Répartition de la position des options de niveau 2 sur 10 000 graines | chaque position entre 20 % et 30 % |
| Mots absolus dans les options | 0 occurrence (liste maintenue) |
| Items dilemmes | ≥ 40 % |
| Niveau de clé | au moins une option par niveau 0, 1 et 2 dans 70 % des items |
| Champs obligatoires et schéma | 100 % valides |
| Doublons de formulation | similarité de Jaccard < 0,6 entre options d'un item |

Test spécifique : un « tricheur » simulé (toujours l'option la plus longue, toujours l'option A, toujours la plus courte) doit obtenir un score moyen proche de celui du hasard (écart ≤ 10 points).

## 7. Notation (`src/scoring/qe-*.js`)

- `qe-credit.js` : crédit par item = niveau de clé de l'option choisie (0, 1 ou 2).
- `qe-profile.js` : pourcentage du crédit maximal par domaine, indice de dispersion.
- `qe-gap.js` : écart « devrait » moins « feriez » sur les paires, avec avertissement d'interprétation.
- `qe-flags.js` : signale effet plafond (≥ 95 % du crédit), effet plancher, réponses trop rapides (< 3 s par item), schéma de réponses répétitif (même position plus de 8 fois de suite).
- `reliability.js` : alpha et SEM calculés seulement si l'effectif de la session ou d'un lot importé est suffisant ; sinon `null` avec la mention « effectif insuffisant ».

Le score est un score de performance. Il ne porte aucun statut diagnostique.

## 8. Construction de la clé (panel)

1. Constituer un panel d'au moins 5 relecteurs (enseignants, psychologues, professionnels de l'accompagnement), recrutés hors équipe de rédaction.
2. Chaque relecteur note l'efficacité de chaque option sur 0 à 2, sans voir la clé de l'auteur.
3. Calculer l'accord (ICC ou W de Kendall par item et global). Les items à faible accord sont réécrits ou retirés.
4. La clé retenue est la médiane des notes. En cas d'égalité, on tranche par discussion et on journalise la décision.
5. Après les tests d'usage, comparer la clé experte aux fréquences de choix (ratios d'endossement). Les items où un seul choix concentre plus de 60 % des réponses sont revus.

Limite à afficher sur la landing : une clé par consensus reflète une norme sociale, pas une vérité objective.

## 9. Validation empirique

- **Tests d'usage** : 20 à 30 personnes, hors équipe, passation en conditions réelles.
- **Analyse d'items** : crédit moyen, discrimination (corrélation item-total corrigée), ratios d'endossement, temps de réponse.
- **Critères d'acceptation d'un item** : crédit moyen entre 0,5 et 1,5 (sur 2), discrimination ≥ 0,2, aucune option à plus de 60 %.
- **Plafond** : moins de 10 % de scores parfaits sur l'échantillon.
- **Fidélité** : alpha calculé sur l'échantillon d'essai, publié avec son effectif et la mention « non représentatif ».
- Résultats consignés dans `docs/okf/validation/qe-<date>.md` et dans le journal de refactorisation.

## 10. Traduction et adaptation (ITC)

- Les items sont rédigés en français comme langue de développement : pas de traduction, donc pas de validation de traduction à revendiquer.
- Si une version en une autre langue est créée plus tard, appliquer les directives ITC : choix d'experts, traduction avec relecture indépendante, preuves de sens équivalent, documentation.
- Mention sur la landing : « Items rédigés en français, non étalonnés ».

## 11. Architecture (modules ≤ 200 lignes)

```
src/items/qe/
├─ bank.js          chargement et validation du schéma
├─ shuffle.js       mélange des options par graine
├─ pairing.js       appariement devrait/feriez
src/scoring/
├─ qe-credit.js, qe-profile.js, qe-gap.js, qe-flags.js
scripts/
├─ check-items.js   contrôles de la section 6
├─ simulate-cheaters.js
data/qe/
├─ items-v2.json, keys/panel-<date>.json, schema/item-v2.json
docs/okf/qe/
├─ construits.md, format-sjt.md, cle-consensus.md, limites.md
```

## 12. Interprétation (module LM Studio)

Ajouter au schéma d'entrée : `flags` (plafond, plancher, réponses rapides, répétition) et `gap` (écart devrait/feriez).
Règles de garde :
- Si `flags.plafond` : ne jamais formuler « compétence élevée », mais « score au plafond, test peu discriminant à ce niveau ».
- Si `gap` : le présenter comme exploratoire, sans conclusion sur la personnalité.
- Aucune comparaison QI/QE.

## 13. Phases et calendrier

| Phase | Contenu | Durée |
|---|---|---|
| Q0 | Schéma item v2, `check-items.js`, simulateur de tricheurs, correction du mélange des options | 1,5 j |
| Q1 | Rédaction de 40 items candidats (gabarit section 5), fiches OKF | 3 j |
| Q2 | Panel : recueil des notes, calcul d'accord, clé v0.1 | 2 j (+ délai de recueil) |
| Q3 | Moteur SJT (crédit partiel, appariement), page de résultats QE, flags | 2 j |
| Q4 | Tests d'usage (20 à 30 personnes), analyse d'items, retraits et réécritures | 3 j |
| Q5 | Clé v1.0, rapport de validation, mise à jour de la landing et de la page « limites » | 1,5 j |

Total estimé : environ 13 jours, hors délai de recrutement du panel et des participants.

## 14. Risques

| Risque | Parade |
|---|---|
| Panel trop petit ou homogène | Minimum 5 relecteurs, profils variés, accord mesuré |
| Clé = norme sociale | Mention explicite sur la landing, pas de lecture clinique |
| Items encore trop faciles | Dilemmes, analyse d'endossement, retrait des items à >60 % |
| Écart devrait/feriez sur-interprété | Libellé « exploratoire », pas de score dérivé |
| Biais de position réapparaissant | Test de répartition sur 10 000 graines en CI |
| Consignes comprises différemment | Pré-test de la formulation lors des tests d'usage |

## 15. Questions ouvertes

1. Valider D1 (crédit à 3 niveaux) ou préférer le classement complet des options.
2. Valider D3 (deux consignes) ou n'en garder qu'une.
3. Valider D5 (items originaux, abandon des vignettes STEU/STEM).
4. Qui compose le panel ? Combien de relecteurs sont réalistes ?
5. Quels contextes de situations privilégier pour un tout public ?
