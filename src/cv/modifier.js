/*
  Modification du CV sans jamais changer l'objet d'origine.

  React ne sait qu'un objet a changé que s'il reçoit un NOUVEL objet.
  Si on écrivait `cv.person.name = "..."`, l'objet resterait le même
  et l'aperçu ne se redessinerait pas. On renvoie donc une copie.

  Le chemin dit où changer : ['person', 'name'] ou ['sections', 'skills', 'items', 0, 'label'].
  Seules les branches traversées sont copiées ; le reste est partagé avec l'ancien objet.
*/

const CLES_INTERDITES = ['__proto__', 'constructor', 'prototype']

export function modifier(cv, chemin, valeur) {
  if (chemin.length === 0) return valeur

  const [cle, ...reste] = chemin
  if (CLES_INTERDITES.includes(cle)) {
    throw new Error(`Clé interdite dans un chemin : ${cle}`)
  }

  // Si la branche n'existe pas encore, on la crée : tableau pour un indice, objet sinon.
  const base = cv ?? (typeof cle === 'number' ? [] : {})
  const copie = Array.isArray(base) ? [...base] : { ...base }
  copie[cle] = modifier(base[cle], reste, valeur)
  return copie
}
