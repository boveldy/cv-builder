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
