# Schéma de données

Version du schéma : 1 · 12 décembre 2026 · statut : **validé le 12/12/2026**

Exemple complet : `exemples/cv-exemple.json` (données fictives).

## Principes

1. **Contenu et design sont séparés.** Le contenu dit *quoi*, le design dit *comment*. Changer de modèle ne modifie jamais le contenu.
2. **Les modèles s'adaptent aux données, pas l'inverse.** Les données contiennent tout ce qu'un CV peut avoir. Un modèle choisit ce qu'il affiche. Une section remplie mais non gérée par un modèle reste stockée, intacte, et réapparaît avec un modèle qui l'affiche.
3. **Peu de formes, beaucoup de contenus.** Toutes les sections appartiennent à l'un des cinq types ci-dessous. Ajouter un type de CV (académique, créatif…) ne doit jamais demander de changer le schéma.
4. **Chaque élément d'une liste a un `id` unique** et un champ `visible`.
5. **Masquer n'est pas supprimer.** `visible: false` cache sans effacer. Supprimer le contenu est une action distincte, avec confirmation.
6. **Les dates sont structurées** : `"2026-09"` (année-mois). Le modèle choisit l'affichage. `current: true` remplace une date de fin.
7. **Les profils référencent, ils ne copient pas.** Un profil liste les `id` à afficher. Corriger un texte le corrige dans tous les profils.
8. **On ne supprime jamais ce qu'on ne comprend pas.** À l'import, un champ inconnu est conservé et réécrit à l'export.
9. **Les textes de l'interface ne sont pas dans les données** (« Compétences », « Formation » vivent dans un fichier de traduction). Un champ `title` à `null` signifie « utiliser le titre par défaut de la langue ».

## Structure générale

| Clé | Rôle |
|---|---|
| `version` | numéro du schéma, pour migrer les anciens fichiers |
| `meta` | informations générales (langue du CV) |
| `person` | identité et contact |
| `sections` | tout le contenu, rangé par clé de section |
| `profiles` | versions du CV pour différentes offres |
| `design` | modèle, couleur, police, ordre et visibilité des sections, options propres à chaque modèle |

## `person`

Champs fixes : `name`, `title`, `email`, `phone`, `location`, `photo` (data URL JPEG carrée de 400 px au plus, produite par l'éditeur ; l'import n'accepte que `data:image/png|jpeg|webp;base64,` ; vide = pas de photo), `links[]` (`id`, `label`, `url`).

`details[]` : liste libre (`id`, `label`, `value`) pour les informations variables selon le pays ou le type de CV (permis, nationalité, date de naissance…).

## Les cinq types de sections

| Type | Contenu | Exemples |
|---|---|---|
| `text` | `content` : un paragraphe | résumé, objectif |
| `entries` | `items[]` d'entrées | expériences, formations, projets, certifications, publications, bénévolat |
| `groups` | `items[]` de `label` + `values[]` | compétences par catégorie |
| `levels` | `items[]` de `name` + `level` | langues, outils |
| `tags` | `items[]` de `value` | centres d'intérêt |

**Forme d'une entrée (`entries`)** : `id`, `visible`, `title`, `subtitle`, `place`, `start`, `end`, `current`, `text`, `bullets[]`, `tags[]`, `link`.

Chaque section a aussi `title` (`null` = titre par défaut).

### Sections créées par l'utilisateur

Une section libre est une clé `custom-…` avec l'un des cinq types et un `title` choisi. Exemple : « Publications » en type `entries`.

## `profiles`

```
"<nom>": {
  "label": "...",
  "overrides": { "title": "...", "summary": null },   // remplace le titre ou le résumé, null = inchangé
  "selection": { "<clé de section>": ["id1", "id2"] } // ids affichés, une section absente affiche tout ce qui est visible
}
```

## `design`

- `template`, `accent` (couleur `#rrggbb`, choisie dans une palette de 8 couleurs au contraste vérifié), `font` (nom de l'une des 6 polices du système proposées : `Arial`, `Verdana`, `Trebuchet MS`, `Georgia`, `Times New Roman`, `Courier New` ; une valeur inconnue est conservée telle quelle et affichée en Arial), `showPhoto` (afficher ou non la photo, sans l'effacer)
- `sections` : liste **ordonnée** de `{ key, visible }` (l'ordre est l'ordre d'affichage)
- `options` : réglages propres à chaque modèle, rangés par nom de modèle, pour être retrouvés si on revient à ce modèle

## Modèles

Chaque modèle fournit un **manifeste** : ce qu'il sait afficher et ses options.

- Il sait afficher les cinq types de sections, au minimum dans un style simple, donc aucune section n'est perdue.
- Il n'imprime jamais le titre d'une section vide.
- Sa feuille est un seul élément A4 (210 × 297 mm, `overflow: hidden`) portant la classe `.cv-feuille`. L'alerte de dépassement d'une page compare la hauteur du contenu à celle de cette feuille, sans connaître la mise en page du modèle : un nouveau modèle n'a qu'à poser cette classe. Vaut pour les modèles d'une page (contrainte de la V1).
- L'éditeur utilise le manifeste pour signaler « ce modèle n'affiche pas cette section ».

## Évolution du schéma

- **Ajouter un champ facultatif** avec une valeur par défaut : pas de changement de `version`, les anciens fichiers restent valides.
- **Changer ou supprimer un champ** : on augmente `version` et on écrit une migration qui convertit les anciens fichiers.
- **Import** : on valide la structure, on migre si besoin, on ne traite jamais le fichier comme du code.

## Points à valider

- [x] Dates au mois près
- [x] Photo dans le JSON, recadrée en carré et réduite à 400 px dès son choix dans l'éditeur (13/12)
- [x] Sections de la V1 : résumé, expériences, formations, projets, certifications, compétences, langues, centres d'intérêt
