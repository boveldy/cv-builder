/*
  Structure minimale d'un CV : les sections que le formulaire sait modifier.

  Le formulaire écrit dans `sections.summary`, `sections.experiences`, etc. S'il
  y écrivait alors qu'elles n'existent pas, il créerait une section sans `type`,
  que l'aperçu n'affiche pas et que l'import refuserait. On complète donc le CV
  dès qu'on le charge : toute section standard existe, avec son bon type, et
  figure dans l'ordre d'affichage (`design.sections`). Il a aussi toujours au
  moins un profil, et un profil actif qui existe (`meta.activeProfile`).
*/

import { fr } from '../textes/fr.js'
import { VERSION_ACTUELLE } from './version.js'

// Clé du profil créé quand un CV n'en a aucun.
export const CLE_PROFIL_PRINCIPAL = 'principal'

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

// Un profil qui n'enlève rien : tout le contenu visible, titre et résumé inchangés.
export function profilVide(label) {
  return { label, overrides: { title: null, summary: null }, selection: {} }
}

// Renvoie une copie du CV où il ne manque plus aucune section standard, où il y a au moins
// un profil et où le profil actif existe.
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

  const profiles = { ...cv.profiles }
  if (Object.keys(profiles).length === 0) {
    profiles[CLE_PROFIL_PRINCIPAL] = profilVide(fr.profils.principal)
  }
  // Un profil actif introuvable (fichier édité à la main) est remplacé par le premier profil.
  const meta = { ...cv.meta }
  if (!Object.hasOwn(profiles, meta.activeProfile)) {
    meta.activeProfile = Object.keys(profiles)[0]
  }

  return {
    ...cv,
    meta,
    profiles,
    sections,
    design: { ...cv.design, sections: ordre },
  }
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
    version: VERSION_ACTUELLE,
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
