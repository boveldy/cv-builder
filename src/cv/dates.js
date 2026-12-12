import { fr } from '../textes/fr.js'

/*
  Dates du CV. Les données contiennent "2026-09" (année-mois) ;
  c'est le modèle qui choisit l'affichage, ici « sept. 2026 ».
*/

// "2026-09" -> "sept. 2026" ; "2026" -> "2026" ; vide ou invalide -> ""
export function formaterDate(valeur) {
  if (typeof valeur !== 'string' || valeur === '') return ''
  const [annee, mois] = valeur.split('-')
  const nomMois = fr.mois[Number(mois) - 1]
  return nomMois ? `${nomMois} ${annee}` : annee
}

// Une période : « mars 2026 – aujourd'hui » ou « sept. 2024 – juin 2027 ».
// `current: true` remplace la date de fin.
export function formaterPeriode({ start, end, current }) {
  const debut = formaterDate(start)
  if (!debut) return ''
  const fin = current ? fr.aujourdhui : formaterDate(end)
  return fin ? `${debut} – ${fin}` : debut
}
