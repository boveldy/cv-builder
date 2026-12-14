import { fr } from '../textes/fr.js'

/*
  Règles du schéma de données, communes à tous les modèles.
  Un modèle ne refait jamais ce travail : il l'appelle.
*/

// Champs qui ne portent pas de contenu : ils ne comptent pas pour savoir si un élément est vide.
const CHAMPS_TECHNIQUES = ['id', 'visible', 'current']

function aDuTexte(valeur) {
  if (Array.isArray(valeur)) return valeur.some(aDuTexte)
  return typeof valeur === 'string' && valeur.trim() !== ''
}

// Un élément a du contenu s'il a au moins un texte non vide (un élément tout juste ajouté n'en a pas).
export function aDuContenu(element) {
  return Object.entries(element).some(
    ([cle, valeur]) => !CHAMPS_TECHNIQUES.includes(cle) && aDuTexte(valeur),
  )
}

// Les textes non vides d'une liste (puces, technologies, compétences...). Pas une liste : rien.
export function textesNonVides(liste) {
  return Array.isArray(liste)
    ? liste.filter((texte) => typeof texte === 'string' && texte.trim() !== '')
    : []
}

// Les éléments d'une section que l'utilisateur n'a pas masqués et qui ne sont pas vides.
// Masquer n'est pas supprimer : `visible: false` cache sans effacer.
export function elementsVisibles(section) {
  return (section.items ?? []).filter(
    (element) => element.visible !== false && aDuContenu(element),
  )
}

// Titre à afficher : celui de l'utilisateur, sinon le titre par défaut (un titre vide ou fait
// d'espaces compte comme « pas de titre »). Une section libre sans titre s'appelle « Section sans titre ».
export function titreSection(cle, section) {
  let parDefaut = cle
  if (Object.hasOwn(fr.titresSections, cle)) parDefaut = fr.titresSections[cle]
  else if (cle.startsWith('custom-')) parDefaut = fr.titresSections.sansTitre
  const titre = section.title
  return typeof titre === 'string' && titre.trim() !== '' ? titre : parDefaut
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
    .map((reglage) => ({
      cle: reglage.key,
      // Une clé venue d'un fichier (ex. « constructor ») ne doit pas atteindre le prototype.
      section: Object.hasOwn(cv.sections, reglage.key)
        ? cv.sections[reglage.key]
        : undefined,
    }))
    .filter(({ section }) => section && !estVide(section))
}

// Une section est masquée si le design ne la liste pas, ou la liste avec `visible: false`.
// C'est le réglage seul qui compte : une section masquée garde son contenu.
export function sectionMasquee(cv, cle) {
  return !cv.design.sections.some(
    (reglage) => reglage.key === cle && reglage.visible,
  )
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
