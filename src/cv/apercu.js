// Largeur d'une feuille A4 (210 mm) en pixels CSS : 210 x 96 / 25,4.
export const LARGEUR_FEUILLE_PX = 793.7

// En dessous, la feuille deviendrait illisible : on laisse alors l'aperçu défiler.
export const ECHELLE_MINIMALE = 0.3

/*
  Facteur de réduction de la feuille affichée à l'écran pour qu'elle tienne dans
  la largeur disponible (en pixels). Jamais plus grand que 1 : on ne l'agrandit pas.
  Arrondi à deux décimales pour éviter de recalculer pour un écart d'un pixel.
  Une largeur inconnue ou invalide donne 1 (taille réelle).
*/
export function echelleApercu(largeurDisponible) {
  if (!Number.isFinite(largeurDisponible) || largeurDisponible <= 0) return 1
  const echelle = largeurDisponible / LARGEUR_FEUILLE_PX
  if (echelle >= 1) return 1
  return Math.max(ECHELLE_MINIMALE, Math.floor(echelle * 100) / 100)
}
