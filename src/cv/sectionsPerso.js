/*
  Sections créées par l'utilisateur (« Publications », « Bénévolat »...).

  Une section libre est une clé `custom-…` de `sections`, avec l'un des cinq types du schéma et un
  titre choisi. Elle figure dans `design.sections` comme les autres : on peut la masquer et
  la déplacer. Les sections standard (résumé, expériences...) ne se suppriment jamais : seules
  celles-ci le peuvent.

  Ces fonctions ne modifient jamais le CV qu'on leur donne : elles renvoient une copie.
*/

import { cleLibre } from './profils.js'

export const PREFIXE_PERSO = 'custom-'

// Les types qu'on peut choisir pour une nouvelle section (voir docs/SCHEMA_DONNEES.md).
export const TYPES_PERSO = ['entries', 'groups', 'levels', 'tags', 'text']

export function estSectionPerso(cle) {
  return typeof cle === 'string' && cle.startsWith(PREFIXE_PERSO)
}

// Une clé pour une nouvelle section, tirée de son titre (« Bénévolat » -> « custom-benevolat »),
// jamais déjà prise (« custom-benevolat-2 »...) ni dangereuse.
export function cleSectionLibre(sections, titre) {
  const cle = cleLibre(sections, `${PREFIXE_PERSO}${titre}`)
  return estSectionPerso(cle) ? cle : cleLibre(sections, `${PREFIXE_PERSO}section`)
}

// Une copie du CV avec une nouvelle section vide, à la fin de l'ordre d'affichage et visible.
// `cle` vient de `cleSectionLibre`. Un titre vide, un type inconnu, une clé qui n'est pas
// `custom-…` ou déjà prise ne changent rien.
export function ajouterSectionPerso(cv, titre, type, cle) {
  const nom = typeof titre === 'string' ? titre.trim() : ''
  if (nom === '' || !TYPES_PERSO.includes(type)) return cv
  if (!estSectionPerso(cle) || Object.hasOwn(cv.sections ?? {}, cle)) return cv

  const section =
    type === 'text'
      ? { type, title: nom, content: '' }
      : { type, title: nom, items: [] }
  return {
    ...cv,
    sections: { ...cv.sections, [cle]: section },
    design: {
      ...cv.design,
      sections: [...cv.design.sections, { key: cle, visible: true }],
    },
  }
}

// Une copie du CV sans la section `cle` : retirée de `sections`, de l'ordre d'affichage et de la
// sélection de chaque version. Une section standard ou inconnue ne change rien.
export function supprimerSectionPerso(cv, cle) {
  if (!estSectionPerso(cle) || !Object.hasOwn(cv.sections ?? {}, cle)) return cv

  const sans = (objet) =>
    Object.fromEntries(Object.entries(objet).filter(([autre]) => autre !== cle))

  const profiles = Object.fromEntries(
    Object.entries(cv.profiles ?? {}).map(([autre, profil]) =>
      profil.selection && Object.hasOwn(profil.selection, cle)
        ? [autre, { ...profil, selection: sans(profil.selection) }]
        : [autre, profil],
    ),
  )

  return {
    ...cv,
    sections: sans(cv.sections),
    profiles,
    design: {
      ...cv.design,
      sections: cv.design.sections.filter((reglage) => reglage.key !== cle),
    },
  }
}
