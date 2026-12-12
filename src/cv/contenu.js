import { fr } from '../textes/fr.js'

/*
  Règles du schéma de données, communes à tous les modèles.
  Un modèle ne refait jamais ce travail : il l'appelle.
*/

// Les éléments d'une section que l'utilisateur n'a pas masqués.
// Masquer n'est pas supprimer : `visible: false` cache sans effacer.
export function elementsVisibles(section) {
  return (section.items ?? []).filter((element) => element.visible !== false)
}

// Titre à afficher : celui de l'utilisateur, sinon le titre par défaut.
export function titreSection(cle, section) {
  return section.title ?? fr.titresSections[cle] ?? cle
}

function estVide(section) {
  if (section.type === 'text') return !section.content?.trim()
  return elementsVisibles(section).length === 0
}

// Les sections à afficher, dans l'ordre choisi par l'utilisateur (design.sections).
// On écarte celles qui sont masquées, introuvables ou vides : un modèle
// n'imprime jamais le titre d'une section vide.
export function sectionsAffichees(cv) {
  return cv.design.sections
    .filter((reglage) => reglage.visible)
    .map((reglage) => ({ cle: reglage.key, section: cv.sections[reglage.key] }))
    .filter(({ section }) => section && !estVide(section))
}

// Un lien du CV vient des données, donc on ne le fait confiance qu'en http(s).
// Un `javascript:...` glissé dans un fichier importé ne devient jamais cliquable.
export function lienSur(url) {
  return /^https?:\/\//i.test(url ?? '') ? url : null
}

// "https://github.com/exemple/" -> "github.com/exemple"
export function lienAffiche(url) {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}
