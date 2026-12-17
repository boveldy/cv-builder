# CV Builder

> Nom de travail. Projet en cours de développement (étape 6 terminée ; étape 7 terminée : 10 modèles). Version provisoire en ligne : https://boveldy.github.io/cv-builder/

Un outil gratuit, sans compte, pour **choisir un modèle de CV, le personnaliser et télécharger un PDF propre**. Les données restent dans le navigateur de l'utilisateur.

## Idée

- Choisir parmi plusieurs modèles de CV
- Personnaliser le contenu, les sections, la couleur, la photo
- Garder plusieurs versions d'un même CV pour s'adapter à chaque offre
- Télécharger un PDF d'une page, lisible par les logiciels de tri

## Ce qui fonctionne aujourd'hui

- Un modèle de CV (« moderne », A4, une page) rendu à partir d'un fichier JSON
- Un formulaire avec aperçu en direct : informations personnelles, résumé, expériences, formations, projets, certifications, compétences, langues, centres d'intérêt
- Alerte quand le CV dépasse une page
- Aperçu ajusté à la largeur de l'écran (la feuille est réduite à l'écran si besoin, le PDF reste à taille réelle)
- Sur téléphone : deux onglets Formulaire / Aperçu, et l'export dans une fenêtre en bas de l'écran (validé)
- Sauvegarde automatique dans le navigateur
- Écran d'accueil : continuer son CV, partir de zéro, d'un exemple ou d'un fichier JSON
- Photo : choisir, recadrer au centre en carré, réduire, retirer ou masquer
- Réglages : couleur (palette) et choix, affichage et ordre des sections
- Versions du CV : choix de la version affichée, dupliquer, renommer et supprimer une version, choix des projets et des groupes de compétences montrés dans chaque version, titre et résumé propres à une version
- Sections créées par vous (Publications, Bénévolat...) : nom et type de contenu au choix, masquables, déplaçables et supprimables
- Aides sous les champs clés et exemples grisés dans les champs vides
- Accessibilité : focus visible, bordures et textes contrastés, libellés reliés aux champs, repères et titre de page pour les lecteurs d'écran
- Export et import du CV en JSON, avec validation du fichier
- Panneau « Exporter » (ordinateur) à deux onglets : PDF (vérifications : une page, A4, texte sélectionnable ; nom de fichier modifiable, proposé à partir du nom du CV, par exemple `cv-prenom-nom.pdf` ; « Enregistrer en PDF » ouvre la fenêtre d'impression, avec une aide : choisir « Enregistrer au format PDF ») et Mes données (export et import JSON, rappel de garder le fichier)

Dix modèles : « Étoile » (grand nom, colonne teintée et repères en étoile), « dôme » (blocs arrondis et photo cerclée), « plume » (nom manuscrit, photo et colonne séparée par un trait), « marge » (une colonne, titres dans la marge, pour les logiciels de tri), « menthe » (profil en bandeau, colonne droite teintée avec photo), « sable » (photo en en-tête, bloc teinté et colonne à droite), « arche » (deux colonnes, photo et contact dans une arche), « moderne » (bandeau latéral), « classique » (une colonne, pour les logiciels de tri) et « pilules » (colonne latérale, en-tête coloré, titres en pilules), au choix avec une miniature sur l'écran d'accueil (le modèle n'est plus modifiable dans l'éditeur). Six polices du système au choix dans les réglages (Arial, Verdana, Trebuchet MS, Georgia, Times New Roman, Courier New ; le rendu peut varier un peu d'un ordinateur à l'autre).

## Lancer le projet en local

Il faut [Node.js](https://nodejs.org/) installé.

```
npm install
npm run dev
```

Autres commandes : `npm test` (tests), `npm run lint` (vérification du code), `npm run build` (version de production).

## Documentation

- [Cahier des charges](docs/CAHIER_DES_CHARGES.md)
- [Étapes du projet](docs/ETAPES.md)
- [Écrans de l'application](docs/ECRANS.md)
- [Schéma de données](docs/SCHEMA_DONNEES.md)
- [Identité visuelle](docs/IDENTITE_VISUELLE.md)
- [Créer un modèle](docs/CREER_UN_MODELE.md)

## Statut

Les étapes 1 à 7 (socle, éditeur, PDF et modèles, versions du CV et sections personnalisées, finitions, moteur de modèles) sont terminées. Le moteur de modèles comprend des briques communes, un manifeste par modèle, des filtres de galerie, des repères de style communs (`src/templates/reperes.css`, testés) et un test PDF automatique de tous les modèles (`outils/verif-pdf`, voir [Créer un modèle](docs/CREER_UN_MODELE.md)). Le test avec un lecteur d'écran, les tests sur Firefox et Safari et le test avec des utilisateurs sont prévus à l'étape 8, avant la publication. Une version provisoire est en ligne sur GitHub Pages (https://boveldy.github.io/cv-builder/, déploiement automatique à chaque push sur `main`, voir `.github/workflows/deploiement.yml`). Prochaine étape : étape 8, le lancement.

## Auteur

Boveldy KENGANI, étudiant en L3 Informatique (Big Data), Dakar.
