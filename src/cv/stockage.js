import { ecrireCv, lireCv } from './fichier.js'

/*
  Sauvegarde du CV dans le navigateur (localStorage).
  Rien ne part sur un serveur : les données restent sur l'appareil.
  Le CV est stocké sous la même forme que le fichier JSON exporté, donc relu
  et validé par `lireCv` : un contenu abîmé ou périmé ne plante jamais l'appli.
*/

export const CLE_STOCKAGE = 'cv-builder:cv'

// Le stockage du navigateur, ou null s'il est absent ou interdit (certains
// réglages de confidentialité font échouer jusqu'à l'accès à `localStorage`).
export function stockageDuNavigateur() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

// Enregistre le CV. Renvoie true si c'est fait, false sinon (stockage absent,
// plein ou refusé). `stockage` est un paramètre pour pouvoir tester sans navigateur.
export function enregistrerCv(cv, stockage = stockageDuNavigateur()) {
  if (!stockage) return false
  try {
    stockage.setItem(CLE_STOCKAGE, ecrireCv(cv))
    return true
  } catch {
    return false
  }
}

// Relit le CV enregistré. Renvoie le CV, ou null s'il n'y en a pas ou s'il
// est invalide (dans ce cas il sera simplement remplacé au prochain enregistrement).
export function chargerCv(stockage = stockageDuNavigateur()) {
  if (!stockage) return null
  try {
    const texte = stockage.getItem(CLE_STOCKAGE)
    if (texte === null) return null
    const resultat = lireCv(texte)
    return resultat.ok ? resultat.cv : null
  } catch {
    return null
  }
}
