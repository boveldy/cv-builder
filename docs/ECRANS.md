# Écrans de l'application

Version 0.1 · 12 décembre 2026

Trois écrans : (1) choix du modèle, (2) éditeur, (3) téléchargement. Cette page se remplit au fur et à mesure.

## Écran 2 : l'éditeur (validé)

Maquette interactive : `experiences/maquettes/ecran-editeur.html`

```
+--------------------------------------------------------------------+
|  CV Builder     [Modèle : Classique v]  [Couleur o]  [Police v]    |
|                                          [Importer] [Exporter JSON]|
+-----------------------------------+--------------------------------+
|  FORMULAIRE                       |   APERCU (A4)                  |
|                                   |  +--------------------------+  |
|  v Informations personnelles      |  |  Prénom Nom              |  |
|    Nom      [______________]      |  |  Titre du poste          |  |
|    Email    [______________]      |  |                          |  |
|    Photo    [Choisir] [x Sans]    |  |  Profil ...              |  |
|                                   |  |                          |  |
|  > Résumé                         |  |  Expériences ...         |  |
|  > Expériences              [+]   |  |                          |  |
|  > Formations               [+]   |  |  Formation ...           |  |
|  > Projets                  [+]   |  |                          |  |
|  > Compétences              [+]   |  +--------------------------+  |
|  > Langues, certifications  [+]   |                                |
|                                   |  /!\ Ton CV dépasse 1 page     |
|  Ordre des sections : [haut/bas]  |                                |
|                                   |  [ Télécharger le PDF ]        |
+-----------------------------------+--------------------------------+
|  Sauvegardé automatiquement à 13:14                                |
+--------------------------------------------------------------------+
```

### Décisions

- Deux colonnes côte à côte : formulaire à gauche, aperçu A4 à droite, mis à jour à chaque frappe.
- Sections du formulaire **repliables** (pas d'onglets), pour garder une vue d'ensemble.
- Réglages d'apparence (modèle, couleur, police) et import/export JSON dans la **barre du haut**.
- Alerte de dépassement d'une page et bouton PDF sous l'aperçu.
- Message « Sauvegardé automatiquement » en bas.
- Sur téléphone : deux onglets, « Formulaire » et « Aperçu », avec bascule.

### État de l'implémentation (13/12)

Écart avec la maquette : les réglages (couleur, affichage et ordre des sections) sont dans un bloc « Réglages du CV » en haut du formulaire, et non dans la barre du haut ; la barre contient le nom (retour à l'accueil), l'état de la sauvegarde et un bouton « Exporter » qui ouvre le panneau d'export (écran 3 : onglets PDF et Mes données, voir plus bas). La photo est dans les informations personnelles (choisir, changer, retirer, afficher ou non). Fait : aperçu en direct, alerte d'une page, sauvegarde automatique. Reste pour l'étape 3 : choix de la police (le choix du modèle se fait uniquement sur l'écran d'accueil : retiré des « Réglages du CV » à ma demande le 13/12). Libellé « Enregistrer en PDF », aide et nom de fichier proposé (`cv-prenom-nom`) : faits et validés le 13/12. Onglets Formulaire / Aperçu sur mobile : voir plus bas (étape 5, validé le 14/12).

Petit écran, sous 900 px de large (14/12, étape 5, validé) : une barre de deux onglets « Formulaire » et « Aperçu », collée en haut de l'écran quand on défile, montre l'une ou l'autre vue (jamais les deux). L'aperçu masqué reste dans la page, invisible, pour que la mesure du dépassement d'une page reste juste ; un repère « Dépasse 1 page » s'affiche sur l'onglet Aperçu quand il le faut. Le bouton « Exporter » ouvre une fenêtre modale posée en bas de l'écran (voir écran 3). Sur ordinateur, rien ne change.

Aperçu ajusté à la largeur (14/12, étape 5, validé) : quand la zone d'aperçu est plus étroite qu'un A4 (environ 794 px), la feuille est réduite à l'écran pour tenir entière (jamais agrandie, au minimum 30 %). Elle suit la fenêtre, le zoom du navigateur et l'ouverture du panneau d'export. Seul l'affichage est réduit : la feuille garde ses 210 mm, le PDF est donc à taille réelle et l'alerte d'une page ne change pas. Pas de réglage de zoom (ajuster / 100 %) pour l'instant.

Versions du CV (14/12, étape 4, validé) : un bloc « Version du CV » ouvert en tête du formulaire, avec une liste pour choisir la version montrée par l'aperçu et le PDF ; dans « Projets » et « Compétences », chaque élément a en tête une case « Dans la version « … » ». Sous la liste : un champ « Nom de la version » (renommer), un bouton « Dupliquer cette version » (le double devient la version affichée et le focus va sur son nom) et un bouton « Supprimer cette version » (avec confirmation, grisé s'il ne reste qu'une version) ; un groupe « Titre et résumé de cette version » avec deux cases (« Titre propre », « Résumé propre ») qui font apparaître un champ, et un rappel sous « Titre » et « Résumé » du formulaire quand la version affichée a son propre texte ; validé le 14/12.

Sections créées par l'utilisateur (14/12, étape 4, validé) : en bas du formulaire, un bloc « Ajouter une section » (nom de la section, type de contenu, bouton) ; chaque section créée a ensuite son propre bloc (titre, contenu selon son type, bouton « Supprimer cette section » avec confirmation) ; elle apparaît dans la liste de « Réglages du CV » comme les autres sections.

Aides et exemples (15/12, étape 5, validé) : sous « Titre », « Résumé », « Tâches / réalisations » et « Compétences », une phrase d'aide reliée au champ (`aria-describedby`, lue par les lecteurs d'écran) ; dans les champs vides, un exemple grisé en italique (placeholder, contraste de 4,5:1 au minimum) : informations personnelles, liens, détails, résumé, les quatre sections à entrées, compétences, langues, centres d'intérêt et nom d'une section à soi. L'exemple disparaît dès qu'on tape et ne remplace jamais le libellé. Les sections créées par l'utilisateur n'ont pas d'exemples propres. Textes dans `fr.editeur.aides`, `fr.editeur.exemples` et `exemples` de chaque section de `fr.editeur.entrees`.

Accessibilité, première passe (15/12, étape 5, validée) : bordure des champs et des boutons-icônes à 3,8:1 au moins (jeton `--border-control`), vert de succès à 5,0:1, titre de page masqué (`h1`) pour les lecteurs d'écran, identifiant unique par fenêtre de confirmation, et plus de `main` ni `aside` dans les modèles Moderne et Pilules (l'éditeur a déjà ses repères). Reste : test avec un lecteur d'écran.

### Principe à retenir

Le formulaire et l'aperçu lisent et modifient **le même objet de données** (le JSON du cahier des charges, chapitre 7). L'aperçu est simplement un affichage de cet objet.

## Variantes étudiées pour l'écran 2 (décision du 12/12)

Trois maquettes dans `experiences/maquettes/` :
- **A, sections repliables** : retenue pour le MVP (`ecran-editeur.html`)
- **B, onglets latéraux** : non retenue, mais l'idée des coches ✓ sur les sections remplies est à garder
- **C, édition directe sur l'aperçu** : retenue comme **second mode, ajouté après le MVP** (`ecran-editeur-C-direct.html`)

**Décision : l'utilisateur pourra choisir son mode d'édition (formulaire ou directement sur la page).**

**Contrainte de conception :** pour offrir les deux modes, les données doivent rester dans **un seul objet** (la source unique de vérité). Chaque mode lit cet objet et y écrit ses modifications, et l'aperçu est toujours dessiné à partir de lui. Dans la maquette C, le texte vit dans la page : ce n'est pas ce qu'on fera dans la vraie application.

## Écran 1 : accueil et choix du modèle (validé, variante C)

Maquettes dans `experiences/maquettes/` : A (galerie), B (liste et grand aperçu), C (parcours). **C retenue** (`ecran-accueil-C-parcours.html`) ; B rejetée ; l'aperçu un peu plus grand des miniatures est à envisager.

### Principe

L'écran met en avant les promesses (gratuit, sans compte, données gardées chez l'utilisateur), puis propose deux choix : **où commencer** et **quel modèle**.

Chaque point de départ remplit l'objet de données avant d'ouvrir l'éditeur, qui ne sait pas d'où viennent les données :

| Entrée | Contenu de départ |
|---|---|
| Partir de zéro | objet avec la bonne structure et des champs vides, textes grisés dans l'aperçu |
| Partir d'un exemple | objet rempli de données fictives (F13) |
| Reprendre mon CV | sauvegarde du navigateur, ou fichier JSON importé (F7) |

### Règles

- Si un CV existe déjà dans le navigateur : première carte « Continuer mon CV », et demander confirmation avant que « Partir de zéro » ou un import ne le remplace.
- Import JSON : lire le fichier, **valider** sa structure avant de l'utiliser, ne jamais le traiter comme du code.
- Le JSON contient un champ `version` pour pouvoir migrer d'anciens fichiers si la structure change.
- Changer de modèle reste possible à tout moment, sans perte de contenu.

### État de l'implémentation (13/12)

Sur téléphone (14/12, étape 5) : sous 600 px de large, les cartes de modèle passent sur deux colonnes avec des miniatures plus petites, pour que les points de départ restent proches du haut de la page. Fait : promesses, entrées « Continuer mon CV », « Partir de zéro », « Partir d'un exemple » et « Importer un fichier », confirmation avant remplacement, validation de l'import. Choix du modèle (13/12, en attente de validation) : deux cartes avec miniature (`src/editeur/ChoixModele.jsx`) au-dessus des points de départ ; il s'applique à « Partir de zéro » et « Partir d'un exemple », un CV repris ou importé garde son modèle. Dans l'éditeur, le même composant ouvre le bloc « Réglages du CV ». Reporté : textes grisés dans l'aperçu pour « Partir de zéro ».

## Écran 3 : téléchargement (validé, C sur ordinateur et A sur mobile)

Maquettes dans `experiences/maquettes/` : A (fenêtre récapitulative), B (vérifications avant export), C (panneau latéral).

**Décision : deux présentations d'un même contenu, selon la taille de l'écran.**
- **Ordinateur : panneau latéral (C)**, avec l'aperçu qui reste visible à gauche et deux onglets : PDF et Mes données (JSON).
- **Mobile : fenêtre modale (A)**, avec miniature, résumé, nom du fichier, bouton PDF, bouton JSON et rappel de garder le fichier de données.

### Règles

- La logique est la même partout (nom du fichier, vérifications, export PDF, export et import JSON). Seule la présentation change, avec une règle CSS sur la largeur de l'écran.
- Contrôles utiles pris de la variante B (à garder simples pour le MVP) : longueur du CV (une page ou plus) et texte sélectionnable. La liste complète de vérifications est une idée pour plus tard.
- Rappeler à l'utilisateur d'enregistrer son fichier JSON pour reprendre son CV.

### État de l'implémentation (13/12)

Panneau latéral sur ordinateur fait (`src/editeur/PanneauExport.jsx`), en attente de validation : s'ouvre depuis le bouton « Exporter » de la barre, l'aperçu se décale pour rester visible (écran de plus de 900 px), Échap ou × ferme et rend le focus au bouton. Onglet PDF : vérifications (une page mesurée en direct, A4 et texte sélectionnable garantis par la méthode d'impression), nom du fichier modifiable, « Enregistrer en PDF » et son aide. Onglet Mes données : explication, rappel de garder le fichier, exporter, importer (Importer a quitté la barre). Fenêtre modale sur mobile (14/12, étape 5, écrite, en attente de validation) : sous 900 px, le même contenu (onglets PDF et Mes données) s'affiche dans une fenêtre modale native (`dialog`) posée en bas de l'écran, 480 px au plus ; le reste de la page est grisé et ne défile plus, Échap ou un appui sur le fond grisé ferme et rend le focus au bouton « Exporter ». Différence avec la maquette A : pas de miniature du CV (le contenu est identique à celui du panneau latéral).
