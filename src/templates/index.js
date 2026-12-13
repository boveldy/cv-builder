import Classique from './classique/Classique.jsx'
import Moderne from './moderne/Moderne.jsx'
import Pilules from './pilules/Pilules.jsx'

/*
  Les modèles disponibles : la clé est la valeur de `design.template` dans le CV.
  Ajouter un modèle = écrire son composant et l'ajouter ici.
*/
export const MODELES = {
  moderne: Moderne,
  classique: Classique,
  pilules: Pilules,
}

export const MODELE_PAR_DEFAUT = 'moderne'

// Le modèle d'un CV. Un nom inconnu (fichier venu d'une autre version) retombe sur le modèle par défaut.
export function cleDuModele(cv) {
  const cle = cv.design?.template
  return typeof cle === 'string' && Object.hasOwn(MODELES, cle)
    ? cle
    : MODELE_PAR_DEFAUT
}
