import cvExemple from '../../exemples/cv-exemple.json'
import { modeleAffichePhoto } from '../templates/photo.js'
import { AVATAR_EXEMPLE } from './avatarExemple.js'
import { migrerCv } from './fichier.js'
import { avecModele, avecPhotoParDefaut, completerCv } from './structure.js'

/*
  Le CV d'exemple pour un modèle donné (accueil : miniatures et « Partir d'un exemple »).
  L'avatar n'est posé que si le modèle affiche une photo, et jamais par-dessus
  une photo déjà présente dans le fichier d'exemple.
*/
const BASE = completerCv(migrerCv(cvExemple))

export function exemplePourModele(cle) {
  const cv = avecModele(BASE, cle)
  return modeleAffichePhoto(cle) ? avecPhotoParDefaut(cv, AVATAR_EXEMPLE) : cv
}
