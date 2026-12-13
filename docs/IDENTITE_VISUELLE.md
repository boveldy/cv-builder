# Identité visuelle

Version 1 · 12 décembre 2026 · statut : **validé** (ambiance 1, « sobre et professionnelle »)

Référence visuelle : `experiences/maquettes/identite-visuelle.html` (basculer sur l'ambiance 1).

## Principe : les jetons de design

Les composants n'utilisent **jamais** une couleur, une taille ou un espacement écrit en dur. Ils utilisent des variables nommées par **rôle** (`--primary`, pas « bleu »). Changer d'ambiance ou ajouter un thème revient à changer la valeur des variables, sans toucher aux composants.

## Couleurs

| Jeton | Valeur | Rôle |
|---|---|---|
| `--primary` | `#1f4e79` | couleur principale, bouton principal, titres de marque |
| `--primary-hover` | `#173b5c` | bouton principal au survol |
| `--on-primary` | `#ffffff` | texte sur la couleur principale |
| `--accent` | `#1f4e79` | focus clavier, liens, détails |
| `--bg` | `#f4f6f9` | fond de page |
| `--surface` | `#ffffff` | cartes, champs, panneaux |
| `--text` | `#1d2733` | texte courant |
| `--muted` | `#5d6b7a` | texte secondaire, aides |
| `--border` | `#d5dbe3` | bordures |
| `--soft` | `#e8f0f8` | fonds doux, survol léger, alerte d'information |
| `--success` / `--success-bg` | `#2a7d4f` / `#e6f4ec` | réussite |
| `--warning` / `--warning-bg` | `#8a5a00` / `#fff4d6` | attention (ex. CV trop long) |
| `--danger` / `--danger-bg` | `#b3261e` / `#fdeceb` | erreur, suppression |
| `--overlay` | `rgb(15 25 40 / 55%)` | voile derrière une fenêtre modale |

**Important :** la couleur de l'interface est distincte de la couleur du CV. La couleur d'accent du CV est dans les données (`design.accent`), choisie par l'utilisateur.

## Typographie

- Police : `"Segoe UI", system-ui, sans-serif` (polices du système, rien à télécharger pour l'instant).
- Titres en gras (700). Trois niveaux de titre, un texte courant (15 px), un texte secondaire (13 à 14 px).
- Plus tard : polices web **hébergées avec le site**, pour ne rien envoyer à un service externe.

## Formes et ombres

| Jeton | Valeur |
|---|---|
| `--radius` | 6 px (boutons, champs, alertes) |
| `--radius-lg` | 10 px (cartes, panneaux, fenêtres) |
| `--shadow` | `0 1px 3px rgba(20,40,70,.12)` |

## Espacements

Échelle de multiples de 4 px : 4, 8, 12, 16, 24, 32, 48 (`--s1` à `--s7`). On n'utilise pas d'autre valeur.

## Règles des composants

- **Un seul bouton principal par écran.** Les actions secondaires utilisent le bouton à contour.
- **Le focus clavier est toujours visible** (contour de 3 px en `--accent`).
- **Une erreur dit ce qui ne va pas** et pas seulement « invalide ».
- **Les trois états d'un champ** : normal, sélectionné, en erreur.
- **Alertes** : information, réussite, attention, erreur, chacune avec sa couleur et une bordure à gauche. La couleur ne doit jamais être le seul signal (on ajoute un texte ou une icône).
- **Mobile** : zones à toucher d'au moins 44 px de haut.
- **Aucune couleur écrite en dur dans un composant.**

## Pour plus tard

Les ambiances 2 (chaleureuse) et 3 (éditoriale) de la maquette restent des thèmes possibles. Grâce aux jetons, en ajouter un ne demande que de nouvelles valeurs de variables.
