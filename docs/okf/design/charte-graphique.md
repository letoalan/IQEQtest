---
type: design
title: Charte graphique – Laboratoire du futur (3 thèmes)
status: active
version: 0.1.0
updated: 2026-12-30
---
# Charte graphique

Trois thèmes commutables mémorisés dans `localStorage` (défaut selon `prefers-color-scheme`) :
- **Nuit** (`data-theme="nuit"`) : sombre, accent cyan `#4DE3FF` (QI) et violet `#B388FF` (QE).
- **Aube** (`data-theme="aube"`) : clair, accent bleu `#0050C8` (QI) et violet `#6A2FD6` (QE).
- **Néon** (`data-theme="neon"`) : coloré, accent jaune `#FFD84D` (QI) et menthe `#5CFFB0` (QE).
- **Sw80** (`data-theme="sw80"`) : pastel cyberpunk années 80, fond prune nuit `#1B1330`, accent rose pastel `#FF9CEE` (QI) et cyan pastel `#8BE9FD` (QE).

Accessibilité : contrastes vérifiés WCAG AA (> 6.6:1 sur tous les couples texte/fond), focus visible 3 px décalé de 2 px, respect de `prefers-reduced-motion`, graphiques avec hachures et étiquettes textuelles.
