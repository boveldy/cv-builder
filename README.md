# CV Builder

> Nom de travail. Projet en cours de développement (étape 2 : l'éditeur).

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
- Sauvegarde automatique dans le navigateur
- Écran d'accueil : continuer son CV, partir de zéro, d'un exemple ou d'un fichier JSON
- Photo : choisir, recadrer au centre en carré, réduire, retirer ou masquer
- Export et import du CV en JSON, avec validation du fichier
- Impression en PDF par le navigateur (« Télécharger en PDF » ouvre la fenêtre d'impression : choisir « Enregistrer au format PDF »)

Pas encore : réglages (couleur, ordre et visibilité des sections), autres modèles (voir les étapes).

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

## Statut

Étape 2 : éditeur. Le socle (étape 1) est terminé ; le formulaire, l'alerte d'une page, la sauvegarde automatique, l'écran d'accueil et la photo sont faits, il reste les réglages.

## Auteur

Boveldy KENGANI, étudiant en L3 Informatique (Big Data), Dakar.
