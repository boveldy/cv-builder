# Schéma de données

Version du schéma : 2 · 14 décembre 2026 · statut : version 1 validée le 12/12/2026, version 2 (profils) faite le 14/12/2026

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
| `meta` | informations générales : langue du CV, profil actif (`meta.activeProfile`, la clé d'un profil de `profiles`) |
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

- **Clé (14/12)** : tirée du titre au moment de la création (« Bénévolat » donne `custom-benevolat`, puis `custom-benevolat-2`... si elle existe, `custom-section` si le titre ne donne rien) ; elle ne change plus ensuite, même si on renomme la section.
- **Création** : section vide du type choisi (`content` pour `text`, `items` pour les autres), ajoutée à la fin de `design.sections` avec `visible: true`.
- **Suppression** : retire la section de `sections`, de `design.sections` et de la `selection` de chaque profil. Seules les sections `custom-…` peuvent être supprimées ; les sections standard restent toujours (on peut seulement les masquer).
- **Titre** : un `title` vide ou fait d'espaces compte comme `null` ; pour une section libre, le titre affiché est alors « Section sans titre ».

## `profiles`

Plusieurs versions d'un même CV, pour différentes offres. **Il y en a toujours au moins une** : le profil actif (`meta.activeProfile`) dit laquelle est affichée. Un CV qui n'en a aucune reçoit un profil « Principal », qui ne retire rien.

```
"<identifiant>": {
  "label": "...",
  "overrides": { "title": "...", "summary": null },   // remplace le titre ou le résumé, null = inchangé
  "selection": { "<clé de section>": ["id1", "id2"] } // ids affichés, une section absente affiche tout ce qui est visible
}
```

Règles :

- **Le contenu n'est jamais copié dans un profil.** Il reste dans `person` et `sections` ; le profil dit seulement quoi en montrer.
- **La sélection restreint, elle ne force rien** : un élément masqué (`visible: false`) le reste, un `id` qui n'existe plus est ignoré, une section absente de `selection` garde tous ses éléments, une liste vide la vide (elle n'est alors pas imprimée).
- **Seuls l'aperçu et le PDF appliquent le profil** (`cvDuProfil`, `src/cv/profils.js`). Le formulaire travaille toujours sur le contenu complet.
- **Interface (14/12)** : le bloc « Version du CV » change `meta.activeProfile` ; la case « Dans la version … » d'un projet ou d'un groupe de compétences modifie `selection` du profil actif. Décocher crée la liste de tous les autres `id` de la section ; quand tous les éléments sont de nouveau cochés, la clé de la section est retirée de `selection` (retour à « tout montrer »). Les `id` disparus sont perdus à la première modification de la liste.
- **Gestion des versions (14/12)** : la clé d'un profil est un identifiant interne, fixé à la création (tiré du nom : « Stage data » donne `stage-data`, puis `stage-data-2`... si elle existe, jamais `__proto__`, `constructor` ni `prototype`) ; renommer ne change que `label`. Dupliquer copie `overrides` et `selection` (copies indépendantes) sous un nouveau `label`, à la fin de `profiles`, et le double devient `meta.activeProfile`. Supprimer retire le profil de `profiles` sans toucher `person` ni `sections` ; on ne supprime jamais le dernier profil ; si le profil supprimé était actif, son voisin (le précédent, sinon le suivant) le devient.
- **Titre et résumé propres (14/12)** : cocher « Titre propre » ou « Résumé propre » met dans `overrides.title` ou `overrides.summary` du profil actif le texte actuel du CV ; décocher remet `null` (le texte propre est oublié). Le champ du profil se modifie dans le bloc « Version du CV » ; `person.title` et la section `summary` ne changent jamais. Un texte vide est un texte propre valide (le CV n'affiche alors rien).
- **Import** : on vérifie la forme (identifiant non vide, ni `__proto__`, `constructor` ni `prototype` ; `label` en texte ; `overrides.title` et `overrides.summary` en texte ou `null` ; `selection` = listes de textes), pas les références. Un profil actif introuvable est remplacé par le premier profil.

## `design`

- `template`, `accent` (couleur `#rrggbb`, choisie dans une palette de 8 couleurs au contraste vérifié), `font` (nom de l'une des 6 polices du système proposées : `Arial`, `Verdana`, `Trebuchet MS`, `Georgia`, `Times New Roman`, `Courier New` ; une valeur inconnue est conservée telle quelle et affichée en Arial), `showPhoto` (afficher ou non la photo, sans l'effacer)
- `sections` : liste **ordonnée** de `{ key, visible }` (l'ordre est l'ordre d'affichage)
- `options` : réglages propres à chaque modèle, rangés par nom de modèle, pour être retrouvés si on revient à ce modèle

## Modèles

Chaque modèle fournit un **manifeste** (`src/templates/<modèle>/manifeste.js`, voir `CREER_UN_MODELE.md`) : `famille` (`sobre`, `colonnes` ou `creatif`), `photo` (affiche la photo ou non) et `ats` (pensé pour les logiciels de tri). Le nom et la description affichés sont dans `fr.modeles`.

- Il sait afficher les cinq types de sections, au minimum dans un style simple, donc aucune section n'est perdue (cela ne se déclare pas : c'est obligatoire).
- Il n'imprime jamais le titre d'une section vide.
- Sa feuille est un seul élément A4 (210 × 297 mm, `overflow: hidden`) portant la classe `.cv-feuille`. L'alerte de dépassement d'une page compare la hauteur du contenu à celle de cette feuille, sans connaître la mise en page du modèle : un nouveau modèle n'a qu'à poser cette classe. Vaut pour les modèles d'une page (contrainte de la V1).
- Les règles communes (éléments vides, liens sûrs, contact, police, couleur) sont dans `src/templates/briques.js` et `src/templates/Contact.jsx`, pas dans chaque modèle.
- L'éditeur utilise le manifeste pour savoir si le modèle affiche la photo (`modeleAffichePhoto`, `src/templates/photo.js`).

## Évolution du schéma

Historique des versions :

- **1** (12/12/2026) : première version.
- **2** (14/12/2026) : un CV a toujours un profil actif. Migration 1 → 2 : un profil « Principal » (clé `principal`, ou `principal-2`... si elle est prise) est ajouté en tête des profils existants, qui sont gardés tels quels, et devient `meta.activeProfile` : le CV s'affiche exactement comme avant. Le fichier d'exemple `exemples/cv-exemple.json` est encore en version 1 : il est migré à chaque lecture.

Règles :

- **Ajouter un champ facultatif** avec une valeur par défaut : pas de changement de `version`, les anciens fichiers restent valides.
- **Changer ou supprimer un champ** : on augmente `version` et on écrit une migration qui convertit les anciens fichiers.
- **Import** : on valide la structure, on migre si besoin, on ne traite jamais le fichier comme du code.

## Points à valider

- [x] Dates au mois près
- [x] Photo dans le JSON, recadrée en carré et réduite à 400 px dès son choix dans l'éditeur (13/12)
- [x] Sections de la V1 : résumé, expériences, formations, projets, certifications, compétences, langues, centres d'intérêt
