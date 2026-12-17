import arche from './arche/manifeste.js'
import classique from './classique/manifeste.js'
import dome from './dome/manifeste.js'
import etoile from './etoile/manifeste.js'
import marge from './marge/manifeste.js'
import menthe from './menthe/manifeste.js'
import moderne from './moderne/manifeste.js'
import pilules from './pilules/manifeste.js'
import plume from './plume/manifeste.js'
import sable from './sable/manifeste.js'

/*
  Le manifeste de chaque modèle : ce qu'il est et ce qu'il sait faire.
  Fichier sans JSX (donc testable) ; `index.js` y associe le composant de chaque modèle.

  Un manifeste contient :
  - famille : 'sobre' (une colonne, sans décor), 'colonnes' (deux colonnes) ou 'creatif'
              (sert à regrouper et filtrer la galerie)
  - photo   : le modèle affiche la photo (design.showPhoto)
  - ats     : pensé pour les logiciels de tri (une colonne, ordre de lecture = ordre visuel, pas de photo)

  Le nom et la description affichés vivent dans `fr.modeles[cle]` (src/textes/fr.js).
  Tous les modèles savent afficher les cinq types de sections : cela ne se déclare pas.
*/
export const FAMILLES = ['sobre', 'colonnes', 'creatif']

export const MANIFESTES = {
  moderne,
  classique,
  pilules,
  arche,
  sable,
  menthe,
  marge,
  plume,
  dome,
  etoile,
}

export const MODELE_PAR_DEFAUT = 'moderne'
