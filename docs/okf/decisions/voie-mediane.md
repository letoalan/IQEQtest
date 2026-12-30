---
type: decision
title: Voie médiane pour le rendu 3D des items de rotation
status: active
version: 0.1.0
limits: [../limites/rendu-graphique.md]
updated: 2026-12-30
---
# Décision – Voie médiane pour le rendu 3D

- **Contexte** : rendre des chaînes de cubes 3D en SVG lisibles en profondeur sans introduire d'indices chromatiques permettant de contourner la rotation ou la symétrie mentale.
- **Décision** : adopter un rendu « médian » fondé uniquement sur la luminance des 3 faces visibles (dessus ≈ 96 %, droite ≈ 71 %, gauche ≈ 47 %), une teinte neutre unique (`hue = 215°`, saturation `6 % ≤ 8 %`), des arêtes noires de 2 px (`stroke-linejoin: round`), une ombre portée douce et un léger raccourci de perspective (`0,92` par cube éloigné).
- **Accessibilité** : deux modes alternatifs (`standard` en niveaux de gris purs et `hc` à contraste renforcé, arêtes 3 px, sans ombre portée) partagent les mêmes luminances relatives.
