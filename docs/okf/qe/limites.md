---
type: limit
title: Limites spécifiques du QE v2 (clé sociale, plafond, écart exploratoire)
status: active
version: 0.2.0
updated: 2026-12-30
---
# Limites spécifiques du QE v2

1. **Norme sociale** : une clé construite par consensus de panel reflète une norme sociale située, pas une vérité objective universelle.
2. **Non étalonné et non clinique** : items rédigés en français, non étalonnés ; aucun « QE » standardisé ni diagnostic n'est produit.
3. **Effet plafond / plancher et qualité de passation** : le module `src/scoring/qe-flags.js` signale automatiquement les scores au plafond (≥ 95 %), au plancher (≤ 10 %), les réponses rapides (< 3 s) et les schémas répétitifs (> 8 positions identiques consécutives).
4. **Écart `devrait` / `feriez`** : affiché uniquement comme indicateur exploratoire, sans valeur de score ni conclusion sur la personnalité.
