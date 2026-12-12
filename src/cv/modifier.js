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

// Lit la valeur qui se trouve au bout d'un chemin (undefined si le chemin n'existe pas).
export function lire(cv, chemin) {
  return chemin.reduce((courant, cle) => courant?.[cle], cv)
}

// Ajoute un élément à la fin d'une liste (la liste est créée si elle n'existe pas).
export function ajouter(cv, chemin, element) {
  return modifier(cv, chemin, [...(lire(cv, chemin) ?? []), element])
}

// Retire d'une liste l'élément qui porte cet `id`.
export function retirer(cv, chemin, id) {
  const liste = lire(cv, chemin) ?? []
  return modifier(
    cv,
    chemin,
    liste.filter((element) => element.id !== id),
  )
}

// Un `id` unique pour un nouvel élément : « lien-k3x9ab ». Chaque élément d'une
// liste doit avoir le sien (schéma), pour que les profils puissent le référencer.
export function nouvelId(prefixe, elements = []) {
  const pris = new Set(elements.map((element) => element.id))
  let id
  do {
    id = `${prefixe}-${Math.random().toString(36).slice(2, 8)}`
  } while (pris.has(id))
  return id
}
