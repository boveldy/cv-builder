/*
  Profils : plusieurs versions d'un même CV (docs/SCHEMA_DONNEES.md, section `profiles`).

  Le contenu (`person`, `sections`) est écrit une seule fois. Un profil ne le copie pas :
  il dit seulement quoi en montrer. Corriger un texte le corrige dans tous les profils.

  Un profil peut :
  - remplacer le titre (`overrides.title`) ou le résumé (`overrides.summary`) ; `null` = inchangé ;
  - limiter une section à certains éléments (`selection[clé de section]` = liste d'`id`) ;
    une section absente de `selection` garde tous ses éléments.
  La sélection restreint, elle ne force rien : un élément masqué (`visible: false`) le reste,
  et un `id` qui n'existe plus est simplement ignoré.

  Ce fichier ne modifie jamais le CV qu'on lui donne : il renvoie une copie.
*/

// Le profil actif : { cle, profil }, ou null s'il n'y en a pas (CV pas encore complété).
export function profilActif(cv) {
  const cle = cv.meta?.activeProfile
  const profils = cv.profiles ?? {}
  if (typeof cle !== 'string' || !Object.hasOwn(profils, cle)) return null
  return { cle, profil: profils[cle] }
}

// Ce profil montre-t-il cet élément ? Sans liste pour la section, il les montre tous.
export function estDansProfil(profil, cleSection, id) {
  const ids =
    profil?.selection && Object.hasOwn(profil.selection, cleSection)
      ? profil.selection[cleSection]
      : undefined
  return !Array.isArray(ids) || ids.includes(id)
}

// Coche ou décoche un élément pour un profil. Renvoie une copie du CV ; si le profil, la section
// ou l'élément n'existent pas, le CV est renvoyé tel quel.
// Quand tous les éléments sont de nouveau cochés, la liste est retirée de la sélection :
// la section revient à « tout montrer », et un élément ajouté plus tard y apparaît.
export function basculerDansProfil(cv, cleProfil, cleSection, id) {
  const profils = cv.profiles ?? {}
  if (!Object.hasOwn(profils, cleProfil)) return cv
  if (!Object.hasOwn(cv.sections ?? {}, cleSection)) return cv
  const items = cv.sections[cleSection].items
  if (!Array.isArray(items)) return cv

  const toutes = items.map((element) => element.id)
  if (!toutes.includes(id)) return cv

  const profil = profils[cleProfil]
  const voulus = new Set(
    toutes.filter((autre) => estDansProfil(profil, cleSection, autre)),
  )
  if (voulus.has(id)) voulus.delete(id)
  else voulus.add(id)
  const liste = toutes.filter((autre) => voulus.has(autre))

  const selection = { ...profil.selection }
  if (liste.length === toutes.length) delete selection[cleSection]
  else selection[cleSection] = liste

  return {
    ...cv,
    profiles: { ...profils, [cleProfil]: { ...profil, selection } },
  }
}

// Une copie du CV avec un autre profil actif. Une clé inconnue ne change rien.
export function choisirProfil(cv, cle) {
  if (!Object.hasOwn(cv.profiles ?? {}, cle)) return cv
  return { ...cv, meta: { ...cv.meta, activeProfile: cle } }
}

// Le CV tel que le profil actif veut le montrer. C'est lui que reçoivent les modèles ;
// le formulaire, lui, travaille toujours sur le CV complet.
export function cvDuProfil(cv) {
  const actif = profilActif(cv)
  if (!actif) return cv

  const { overrides, selection } = actif.profil
  const person = { ...cv.person }
  const sections = { ...cv.sections }

  if (typeof overrides?.title === 'string') person.title = overrides.title

  if (typeof overrides?.summary === 'string' && sections.summary?.type === 'text') {
    sections.summary = { ...sections.summary, content: overrides.summary }
  }

  for (const [cle, ids] of Object.entries(selection ?? {})) {
    const section = Object.hasOwn(sections, cle) ? sections[cle] : undefined
    if (!section || !Array.isArray(section.items) || !Array.isArray(ids)) continue
    sections[cle] = {
      ...section,
      items: section.items.filter((element) => ids.includes(element.id)),
    }
  }

  return { ...cv, person, sections }
}
