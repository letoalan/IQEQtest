---
type: item-type
title: Matrices à règles (SVG)
status: active
version: 0.1.0
sources: [../sources/condon-revelle-2014.md]
limits: [../limites/non-normalise.md]
updated: 2026-12-30
---
# Matrices à règles

Générateur déterministe (graine PRNG Mulberry32) produisant des grilles 3×3 dont la case inférieure droite est manquante :

- **Règle de rotation** : une forme orientée pivote d'un pas angulaire constant par ligne et/ou colonne.
- **Règle de progression** : le nombre d'éléments ou la forme varie de manière cyclique.
- **Règle XOR / superposition** : combinaison binaire de segments ou points entre les deux premières colonnes.

Les tracés utilisent `currentColor`, une épaisseur de 2 px et des formes géométriques distinguables sans recourir à la couleur seule.
