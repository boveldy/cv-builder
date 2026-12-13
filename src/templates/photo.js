/*
  Quels modèles affichent la photo (design.showPhoto) ?
  Fichier sans JSX pour pouvoir être testé : à mettre à jour quand un modèle
  est ajouté dans `src/templates/index.js`. « classique » n'a pas de photo
  (compatible logiciels de tri).
*/
const MODELES_AVEC_PHOTO = ['moderne', 'pilules']

export function modeleAffichePhoto(cle) {
  return MODELES_AVEC_PHOTO.includes(cle)
}
