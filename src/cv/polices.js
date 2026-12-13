/*
  Polices du CV (V1) : six polices du système, avec des polices de repli.

  Rien n'est téléchargé : le navigateur utilise la police si elle est installée
  sur l'ordinateur, sinon la suivante de la pile. Le rendu peut donc varier un
  peu d'un ordinateur à l'autre (voir docs/ETAPES.md : polices hébergées avec le
  site possibles plus tard).

  `design.font` contient la clé (le nom de la police). Une valeur inconnue
  (fichier importé d'ailleurs) n'est jamais effacée : on affiche simplement
  avec la police par défaut.
*/

export const POLICE_PAR_DEFAUT = 'Arial'

export const POLICES = [
  { cle: 'Arial', pile: "Arial, Helvetica, sans-serif" },
  { cle: 'Verdana', pile: "Verdana, Geneva, sans-serif" },
  { cle: 'Trebuchet MS', pile: "'Trebuchet MS', Helvetica, sans-serif" },
  { cle: 'Georgia', pile: "Georgia, 'Times New Roman', serif" },
  { cle: 'Times New Roman', pile: "'Times New Roman', Times, serif" },
  { cle: 'Courier New', pile: "'Courier New', Courier, monospace" },
]

// Clé de police valide : celle demandée si elle existe, sinon la police par défaut.
export function cleDePolice(font) {
  return POLICES.some((police) => police.cle === font)
    ? font
    : POLICE_PAR_DEFAUT
}

// Valeur CSS `font-family` pour `design.font`.
export function pilePolice(font) {
  const cle = cleDePolice(font)
  return POLICES.find((police) => police.cle === cle).pile
}
