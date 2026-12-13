/*
  Listes saisies comme du texte : « React, SQL, Git » <-> ['React', 'SQL', 'Git'].
*/

// Texte séparé par des virgules -> liste (espaces retirés, éléments vides ignorés).
export function listeDepuisTexte(texte) {
  return String(texte ?? '')
    .split(',')
    .map((valeur) => valeur.trim())
    .filter(Boolean)
}

// Liste -> texte. Une valeur qui n'est pas une liste donne un texte vide.
export function texteDepuisListe(liste) {
  return Array.isArray(liste) ? liste.join(', ') : ''
}
