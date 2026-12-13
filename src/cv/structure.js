/*
  Structure minimale d'un CV : les sections que le formulaire sait modifier.

  Le formulaire écrit dans `sections.summary`, `sections.experiences`, etc. S'il
  y écrivait alors qu'elles n'existent pas, il créerait une section sans `type`,
  que l'aperçu n'affiche pas et que l'import refuserait. On complète donc le CV
  dès qu'on le charge : toute section standard existe, avec son bon type, et
  figure dans l'ordre d'affichage (`design.sections`).
*/

// Clé de section -> type. C'est la forme que le formulaire suppose pour chacune.
export const SECTIONS_STANDARD = {
  summary: 'text',
  experiences: 'entries',
  education: 'entries',
  projects: 'entries',
  certifications: 'entries',
  skills: 'groups',
  languages: 'levels',
  interests: 'tags',
}

function sectionVide(type) {
  return type === 'text'
    ? { type, title: null, content: '' }
    : { type, title: null, items: [] }
}

// Renvoie une copie du CV où il ne manque plus aucune section standard.
// L'original n'est pas modifié ; ce qui existe déjà n'est jamais changé.
export function completerCv(cv) {
  const sections = { ...cv.sections }
  const ordre = [...cv.design.sections]

  for (const [cle, type] of Object.entries(SECTIONS_STANDARD)) {
    if (!Object.hasOwn(sections, cle)) sections[cle] = sectionVide(type)
    if (!ordre.some((reglage) => reglage.key === cle)) {
      ordre.push({ key: cle, visible: true })
    }
  }

  return { ...cv, sections, design: { ...cv.design, sections: ordre } }
}

// Une copie du CV avec un autre modèle (`design.template`). Le contenu et les autres réglages ne changent pas.
export function avecModele(cv, cle) {
  return { ...cv, design: { ...cv.design, template: cle } }
}

// Une copie du CV avec une photo, seulement s'il n'en a pas déjà une. L'original ne change pas.
export function avecPhotoParDefaut(cv, photo) {
  if (cv.person.photo) return cv
  return { ...cv, person: { ...cv.person, photo } }
}

// Un CV vide mais valide : toutes les sections standard existent, sans contenu.
// C'est le point de départ de « Partir de zéro ».
export function cvVide() {
  return completerCv({
    version: 1,
    meta: { language: 'fr' },
    person: {
      name: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      photo: '',
      links: [],
      details: [],
    },
    sections: {},
    design: {
      template: 'moderne',
      accent: '#1f4e79',
      font: 'Arial',
      showPhoto: true,
      sections: [],
    },
  })
}
