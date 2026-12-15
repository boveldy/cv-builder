import { MANIFESTES } from './manifestes.js'

/*
  Quels modèles affichent la photo (design.showPhoto) ? Réponse lue dans le
  manifeste du modèle (`photo` dans `src/templates/<modèle>/manifeste.js`) :
  plus de liste à mettre à jour à la main. Fichier sans JSX pour pouvoir être testé.
*/
export function modeleAffichePhoto(cle) {
  return Object.hasOwn(MANIFESTES, cle) && MANIFESTES[cle].photo === true
}
