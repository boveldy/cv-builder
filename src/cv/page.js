// Une feuille A4 fait 297 mm, soit environ 1123 px à l'écran. Les arrondis du
// navigateur peuvent ajouter 1 ou 2 px : on tolère ce petit écart pour ne pas
// alerter à tort.
export const TOLERANCE_PX = 3

// Vrai si le contenu de la feuille est plus haut que la feuille elle-même.
// `hauteurContenu` = scrollHeight (tout le contenu, même coupé),
// `hauteurFeuille` = clientHeight (la hauteur visible).
export function depasseLaFeuille(hauteurContenu, hauteurFeuille) {
  return hauteurContenu - hauteurFeuille > TOLERANCE_PX
}
