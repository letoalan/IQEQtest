---
type: decision
title: Construction de la clé QE v2 par consensus de panel
status: active
version: 0.2.0
limits: [./limites.md]
updated: 2026-12-30
---
# Clé par consensus de panel

- **Protocole** : panel d'au moins 5 relecteurs indépendants (profils variés : psychologues, enseignants, professionnels de l'accompagnement) notant chaque option de `0` à `2` à l'aveugle (`data/qe/keys/panel-2026-12-30.json`).
- **Accord inter-juges** : calcul de l'ICC ou du W de Kendall par item et global ; la clé retenue est la médiane des notes.
- **Validation empirique** : confrontation aux ratios d'endossement sur 20 à 30 participants hors équipe ; révision des items dont une option dépasse 60 % d'endossement.
