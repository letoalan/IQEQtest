---
type: limit
title: Influence du rendu graphique et des indices de profondeur
status: active
version: 0.1.0
updated: 2026-12-30
---
# Influence du rendu graphique sur la performance

Le rendu graphique et les indices de profondeur influencent la performance.

- Un contraste insuffisant entre les faces d'un cube dégrade la perception du volume et introduit un bruit visuel sans rapport avec la capacité de rotation mentale.
- À l'inverse, l'ajout de couleurs distinctes par cube, par branche ou par face crée des repères de surface qui permettent de résoudre l'item sans effectuer de transformation mentale 3D.
- Le passage entre les modes `standard`, `median` et `hc` conserve les mêmes luminances relatives afin de limiter l'écart de difficulté perçue.
