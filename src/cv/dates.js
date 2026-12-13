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

/*
  Saisie d'une date avec deux listes (année, mois).
  La valeur enregistrée reste celle du schéma : "", "2026" ou "2026-09".
*/

export const ANNEE_MIN = 1960
export const ANNEES_FUTURES = 10

// "2026-09" -> { annee: "2026", mois: "09" } ; "2026" -> { annee: "2026", mois: "" } ;
// vide ou invalide -> tout vide.
export function decomposerDate(valeur) {
  const trouve = /^(\d{4})(?:-(0[1-9]|1[0-2]))?$/.exec(
    typeof valeur === 'string' ? valeur : '',
  )
  return trouve
    ? { annee: trouve[1], mois: trouve[2] ?? '' }
    : { annee: '', mois: '' }
}

// L'inverse. Sans année il n'y a pas de date : un mois seul ne veut rien dire.
export function composerDate(annee, mois) {
  if (!annee) return ''
  return mois ? `${annee}-${mois}` : annee
}

// Années proposées, de la plus récente à la plus ancienne. Une année déjà présente
// dans le CV mais hors de cette plage est ajoutée, pour ne jamais perdre une donnée.
export function anneesProposees(anneeCourante, anneeChoisie = '') {
  const annees = []
  for (let a = anneeCourante + ANNEES_FUTURES; a >= ANNEE_MIN; a--) {
    annees.push(String(a))
  }
  if (anneeChoisie && !annees.includes(anneeChoisie)) {
    annees.push(anneeChoisie)
    annees.sort((x, y) => Number(y) - Number(x))
  }
  return annees
}
