# Journal de prompt – 2026-12-30 – Implémentation initiale

- **Date** : 2026-12-30
- **Objectif** : Implémenter l'ensemble des phases (0 à 6) décrites dans `PLAN-IMPLEMENTATION.md`.
- **Prompt** : « OK. Lance l'implémentation du projet. »
- **Sortie retenue** : Site statique complet en modules ES, documentation OKF validée, tests unitaires et workflow CI GitHub Pages.
- **Décisions** :
  - Items QI générés de façon déterministe par règles (graine PRNG) sans reprise d'items ICAR.
  - Banque QE de 37 scénarios francophones originaux (19 compréhension, 18 gestion) avec avertissement explicite de non-validation.
  - Alpha de Cronbach retournant `null` (« effectif insuffisant ») sur une session isolée, et calculé automatiquement lors de l'import comparatif de plusieurs passations.
