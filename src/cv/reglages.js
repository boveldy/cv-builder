/*
  Réglages du CV : palette de couleurs et réorganisation des sections.

  Fonctions simples, sans React ni navigateur, pour pouvoir les tester seules.
*/

// Couleurs proposées pour le bandeau et les titres. Toutes sont assez foncées
// pour que le texte blanc du bandeau reste lisible (vérifié par un test).
// `cle` : sert à retrouver le nom français dans `fr.editeur.reglages.couleurs`.
export const PALETTE = [
  { cle: 'bleu', valeur: '#1f4e79' },
  { cle: 'turquoise', valeur: '#0f6b73' },
  { cle: 'vert', valeur: '#1e6b4f' },
  { cle: 'ardoise', valeur: '#37474f' },
  { cle: 'violet', valeur: '#5b3a8c' },
  { cle: 'bordeaux', valeur: '#8b2635' },
  { cle: 'orange', valeur: '#a84a12' },
  { cle: 'noir', valeur: '#222222' },
]

// Luminance relative d'une couleur « #rrggbb » (définition WCAG, entre 0 et 1).
function luminance(couleur) {
  const [r, g, b] = [1, 3, 5].map((debut) => {
    const canal = parseInt(couleur.slice(debut, debut + 2), 16) / 255
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Rapport de contraste entre deux couleurs « #rrggbb » (de 1 à 21), peu importe laquelle est la plus claire.
export function contraste(couleurA, couleurB) {
  const [claire, foncee] = [luminance(couleurA), luminance(couleurB)].sort(
    (a, b) => b - a,
  )
  return (claire + 0.05) / (foncee + 0.05)
}

// Rapport de contraste entre du blanc et la couleur (de 1 à 21). WCAG AA : 4,5 au minimum.
export function contrasteAvecBlanc(couleur) {
  return 1.05 / (luminance(couleur) + 0.05)
}

// Inverse la visibilité de la section `cle`. Renvoie une nouvelle liste.
export function basculerSection(reglages, cle) {
  return reglages.map((reglage) =>
    reglage.key === cle ? { ...reglage, visible: !reglage.visible } : reglage,
  )
}

// Décale la section `cle` d'un cran : sens -1 vers le haut, +1 vers le bas.
// Aux extrémités, la liste ne change pas. Renvoie une nouvelle liste.
export function deplacerSection(reglages, cle, sens) {
  const depart = reglages.findIndex((reglage) => reglage.key === cle)
  const arrivee = depart + sens
  if (depart === -1 || arrivee < 0 || arrivee >= reglages.length) {
    return reglages
  }
  const copie = [...reglages]
  ;[copie[depart], copie[arrivee]] = [copie[arrivee], copie[depart]]
  return copie
}
