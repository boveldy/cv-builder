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
5. **Vérifier** : `npm test` (le manifeste, les textes et les repères de style sont testés), `npm run lint`, puis ouvrir l'accueil : la miniature apparaît toute seule.
6. **Test PDF** (Edge ou Chrome sans interface) : depuis `outils/verif-pdf`, `npm install` la première fois, puis `node verif-pdf.mjs`. Le script lit `MANIFESTES` et `POLICES` du dépôt : le nouveau modèle est testé tout seul, avec les 6 polices et quatre CV d'essai (exemple, long, vide, avec photo si le modèle l'affiche). Il vérifie : 1 page A4, texte sélectionnable, nom en premier, rien de coupé, alerte « dépasse 1 page » exactement quand le contenu dépasse, ordre des sections pour un modèle `ats`. Un échec est détaillé et ses PDF et images sont gardés dans `outils/verif-pdf/output/` (ignoré par Git). Options utiles : `--sans-build` (ne pas refaire le build), `--modele nordique`, `--police Verdana`, `--variante long`, `--garder` (garder tous les PDF). Après un changement du code commun des modèles, `--reference <dossier dist d'avant>` compare aussi le texte et l'image de la feuille, pixel pour pixel, avec un build précédent.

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

## Les repères de style communs (`src/templates/reperes.css`)

Les valeurs partagées par tous les modèles sont écrites une seule fois, dans `reperes.css`, sur `.cv-feuille`. Un modèle les lit avec `var(--cv-…)` au lieu de les réécrire :

- **Couleurs** : `--cv-text` (texte), `--cv-muted` (dates, lieux), `--cv-on-accent` (texte posé sur la couleur d'accent) ; l'accent lui-même (`--cv-accent`) vient des données, posé en ligne par `styleFeuille`.
- **Tailles de texte** : `--cv-t-corps`, `--cv-t-petit`, `--cv-t-poste`, `--cv-t-nom`, et `--cv-interligne`. Jamais moins de 9 pt (lisible une fois imprimé).
- **Espacements verticaux** : `--cv-espace-entree` et `--cv-espace-section`.

Reste propre au modèle : le dessin (grille, marges de la feuille, titres, bandeaux, pilules). Un titre peut avoir sa propre taille (au moins 9 pt).

`src/templates/reperes.test.js` lit le vrai CSS : un nouveau modèle est contrôlé sans rien ajouter. Il vérifie le contraste (texte sur blanc, et chaque couleur de la palette en titre sur blanc et en fond sous du texte, 4,5:1 au minimum), les tailles (9 pt au moins), l'absence de couleur écrite en dur (`#…`, `rgb()`, `hsl()`) et que le CSS du modèle utilise `var(--cv-t-corps)` et un espacement commun.

## Ce qu'on ne fait pas

- Copier les données, textes, photos ou éléments graphiques d'un CV de référence : on reprend une disposition courante, jamais son contenu.
- Toucher au schéma de données ou au contenu d'un CV : changer de modèle ne modifie jamais le contenu.
- Sortir de la feuille A4 d'une page (contrainte de la V1).
