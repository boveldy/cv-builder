import { FAMILLES } from './manifestes.js'

/*
  Galerie de modèles : familles et filtres (sans JSX, donc testable).
  Les filtres n'apparaissent que lorsqu'il y a plus de SEUIL_FILTRES modèles ;
  en dessous, la liste entière se parcourt d'un coup d'œil.
*/
export const SEUIL_FILTRES = 6

// Valeur du filtre « tous les modèles ».
export const TOUTES = 'toutes'

export function filtresVisibles(manifestes) {
  return Object.keys(manifestes).length > SEUIL_FILTRES
}

// Les familles qui ont au moins un modèle, dans l'ordre de FAMILLES (jamais une famille vide).
export function famillesPresentes(manifestes) {
  const utilisees = new Set(Object.values(manifestes).map((m) => m.famille))
  return FAMILLES.filter((famille) => utilisees.has(famille))
}

// Les clés des modèles à montrer pour un filtre. Un filtre inconnu montre tout.
export function clesFiltrees(manifestes, filtre) {
  const cles = Object.keys(manifestes)
  if (!FAMILLES.includes(filtre)) return cles
  return cles.filter((cle) => manifestes[cle].famille === filtre)
}
