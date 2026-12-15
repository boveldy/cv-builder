# Créer un modèle

Un modèle est une fonction « données → page ». Il reçoit le CV (l'objet JSON du schéma, voir `SCHEMA_DONNEES.md`) et dessine une feuille A4. Les règles communes sont déjà écrites : un modèle ne fait que le dessin.

## Les 6 étapes

Exemple pour un modèle `nordique` :

1. **Créer le dossier** `src/templates/nordique/` avec trois fichiers :
   - `Nordique.jsx` : le composant (`function Nordique({ cv })`)
   - `Nordique.css` : le style (classes préfixées, par exemple `cn-`, pour ne rien mélanger avec les autres modèles)
   - `manifeste.js` : ce que le modèle est (voir plus bas)
2. **Inscrire le manifeste** dans `src/templates/manifestes.js` (import + une ligne dans `MANIFESTES`).
3. **Inscrire le composant** dans `src/templates/index.js` (import + une ligne dans `MODELES`). Si l'une des deux inscriptions manque, l'application s'arrête avec un message qui nomme le modèle.
4. **Ajouter le nom et la description** dans `fr.modeles` (`src/textes/fr.js`) : `nordique: { nom: '…', description: '…' }`.
5. **Vérifier** : `npm test` (le manifeste et les textes sont testés), `npm run lint`, puis ouvrir l'accueil : la miniature apparaît toute seule.
6. **Test PDF** (Edge sans interface) : 1 page A4, texte sélectionnable, ordre de lecture correct, avec les 6 polices et un CV long.

## Le composant

Règles à respecter :

- **Élément racine** : `<article className="cv-feuille cv-nordique" style={styleFeuille(cv.design)}>`. La classe `cv-feuille` (A4, `overflow: hidden`, définie dans `src/impression.css`) est indispensable : l'alerte « dépasse 1 page » et le PDF en dépendent.
- **Couleur et police** : le style ci-dessus pose `--cv-accent` et `--cv-font`. Le CSS les utilise (`var(--cv-accent)`, `font-family: var(--cv-font)`), jamais une couleur ou une police écrite en dur pour ce que l'utilisateur peut changer.
- **Sections** : parcourir `sectionsAffichees(cv)` (ordre choisi, sections masquées ou vides déjà écartées) et afficher chacune **selon son type** (`text`, `entries`, `groups`, `levels`, `tags`), jamais selon son nom : les sections créées par l'utilisateur doivent trouver leur place. Les cinq types doivent être gérés, au moins simplement. Pour répartir en deux colonnes : `repartirSections(sections, typesDuCote)`.
- **Titres** : `titreSection(cle, section)`. Ne jamais imprimer le titre d'une section vide.
- **Éléments** : `elementsVisibles(section)`.
- **Entrées** : `detailsEntree(element)` donne le lieu, la période, la ligne de détail, les puces et les technologies déjà nettoyés.
- **Contact** : `lignesContact(person)` puis le composant `Contact` (`src/templates/Contact.jsx`) ; mettre le titre « Contact » autour seulement s'il y a des lignes.
- **Liens** : le composant `Lien` (`src/templates/Lien.jsx`). Jamais de `<a href>` écrit à la main : seuls les liens http(s) sont cliquables.
- **Niveaux et groupes** : `texteNiveau(langue)` et `valeursGroupe(groupe)`.
- **Photo** : `photoAffichee(cv)` (null si la case est décochée ou s'il n'y a pas de photo). Un modèle sans photo met `photo: false` dans son manifeste.
- **Ordre de lecture** : l'ordre des balises est l'ordre du texte extrait du PDF (celui que lisent les logiciels de tri). Avec deux colonnes : nom, contenu principal, puis colonne latérale dans le HTML, et la grille CSS place chaque colonne où on veut à l'écran.
- **Pas de `<main>` ni de `<aside>`** : la page de l'éditeur a déjà ses repères.
- **Aucun texte du CV dans le composant** : seulement les mots fixes de `src/textes/fr.js` (par exemple `fr.contact`).

## Le manifeste (`manifeste.js`)

```js
export default {
  famille: 'sobre', // 'sobre' | 'colonnes' | 'creatif' : regroupe les modèles dans la galerie
  photo: false,     // affiche la photo ?
  ats: true,        // pensé pour les logiciels de tri ? (une colonne, ordre de lecture = ordre visuel, sans photo)
}
```

Fichier sans JSX, pour pouvoir être testé. Le test vérifie la famille, les deux booléens, la présence du nom et de la description dans `fr.modeles`, et qu'un modèle `ats` n'affiche pas de photo.

## Ce qu'on ne fait pas

- Copier les données, textes, photos ou éléments graphiques d'un CV de référence : on reprend une disposition courante, jamais son contenu.
- Toucher au schéma de données ou au contenu d'un CV : changer de modèle ne modifie jamais le contenu.
- Sortir de la feuille A4 d'une page (contrainte de la V1).
