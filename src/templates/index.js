import Arche from './arche/Arche.jsx'
import Classique from './classique/Classique.jsx'
import Dome from './dome/Dome.jsx'
import Etoile from './etoile/Etoile.jsx'
import Marge from './marge/Marge.jsx'
import Menthe from './menthe/Menthe.jsx'
import Moderne from './moderne/Moderne.jsx'
import Pilules from './pilules/Pilules.jsx'
import Plume from './plume/Plume.jsx'
import Sable from './sable/Sable.jsx'
import { MANIFESTES, MODELE_PAR_DEFAUT } from './manifestes.js'

/*
  Les modèles disponibles : la clé est la valeur de `design.template` dans le CV.
  Ajouter un modèle = écrire son dossier (composant, CSS, manifeste), puis
  l'inscrire ici (le composant) et dans `manifestes.js` (le manifeste).
  Voir docs/CREER_UN_MODELE.md.
*/
export const MODELES = {
  moderne: Moderne,
  classique: Classique,
  pilules: Pilules,
  arche: Arche,
  sable: Sable,
  menthe: Menthe,
  marge: Marge,
  plume: Plume,
  dome: Dome,
  etoile: Etoile,
}

export { MANIFESTES, MODELE_PAR_DEFAUT }

// Garde-fou : un modèle inscrit d'un côté seulement se voit tout de suite, pas chez l'utilisateur.
const sansManifeste = Object.keys(MODELES).filter(
  (cle) => !Object.hasOwn(MANIFESTES, cle),
)
const sansComposant = Object.keys(MANIFESTES).filter(
  (cle) => !Object.hasOwn(MODELES, cle),
)
if (sansManifeste.length + sansComposant.length > 0) {
  throw new Error(
    `Modèles mal inscrits. Sans manifeste : ${sansManifeste.join(', ') || 'aucun'}. Sans composant : ${sansComposant.join(', ') || 'aucun'}.`,
  )
}

// Le modèle d'un CV. Un nom inconnu (fichier venu d'une autre version) retombe sur le modèle par défaut.
export function cleDuModele(cv) {
  const cle = cv.design?.template
  return typeof cle === 'string' && Object.hasOwn(MODELES, cle)
    ? cle
    : MODELE_PAR_DEFAUT
}
