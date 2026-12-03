# Gabarit Kora appliqué à JARVIS

Le kit « Kora » (maquettes statiques, hors dépôt) fixe la **forme** de l'application : grille, cartes à ombre douce,
indicateurs, boutons et pastilles en gélule, tableaux denses, fenêtres, caisse tactile. JARVIS garde sa **palette** (or
et noir, fond crème) et ses polices ; seules les variables sont ramenées sur nos jetons.

## Correspondance des variables

| Kora                              | JARVIS (`tokens.css`)                               |
| --------------------------------- | --------------------------------------------------- |
| `--brand` (action, actif)         | `--marque` = `--jaune`, texte noir dessus           |
| `--brand-600` (survol)            | `--marque-600`                                      |
| `--brand-50` / `--brand-100`      | `--marque-50` / `--marque-100`                      |
| `--brand` utilisé comme texte     | `--marque-encre` (or foncé, 7:1)                    |
| `--accent`                        | `--braise` / `--jaune`                              |
| `--side-bg`, `--side-line`        | `--barre-fond`, `--barre-ligne` (noir)              |
| `--bg`, `--surface`, `--line`     | `--creme`, `--blanc`, `--ligne`                     |
| `--ok/-warn/-danger/-info` (+ 50) | `--ok-*`, `--attention-*`, `--danger-*`, `--info-*` |
| `--radius`, `--radius-sm`         | `--rayon-m` 14 px, `--rayon-s` 9 px                 |
| `--shadow`                        | `--ombre-carte`                                     |

## Ce qui change par rapport à la barre latérale du kit

Le kit place les rubriques dans une barre latérale. JARVIS garde une **barre horizontale** dessinée dans le même
langage : barre sombre de 64 px, icônes de trait (1,8 px), volet ouvert en or, survol teinté, et chaque volet déroule
ses rubriques dans une liste claire (carte à filet et ombre, rubrique ouverte teintée d'or) à la manière des rubriques
dépliables du kit. Sur téléphone, barre du bas (3 volets + « Plus ») et rubriques en puces.

## Étapes (une demande de fusion par étape vers `develop`)

1. **Jetons et coque** : variables, barre du haut, listes déroulantes, puces de rubrique.
2. **Composants** : cartes, boutons gélule, pastilles, tableaux, champs, fenêtres, états vides.
3. **Tableau de bord** : indicateurs (icône teintée, valeur, tendance), graphique, listes à lignes.
4. **Caisse tactile** : grille d'articles, panier latéral, modes de paiement, total.
5. **Connexion, articles, sessions de caisse** et écrans restants.

Les fonctions, le hors ligne, les textes FR/EN et les données ne changent pas. Pas de mode sombre pour l'instant.
