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

// Remplacements propres à une version : `title` (titre du CV) et `summary` (résumé).
const CHAMPS_REMPLACABLES = ['title', 'summary']

// Ce profil a-t-il son propre titre ou résumé ? (`null` ou absent = il utilise celui du CV.)
export function aUnRemplacement(profil, champ) {
  return typeof profil?.overrides?.[champ] === 'string'
}

// Le texte que le CV complet donne pour ce champ : la valeur de départ d'un remplacement.
export function texteDeBase(cv, champ) {
  const texte = champ === 'title' ? cv.person?.title : cv.sections?.summary?.content
  return typeof texte === 'string' ? texte : ''
}

// Une copie du CV où le profil `cleProfil` a pour `champ` (`title` ou `summary`) le texte `valeur`,
// ou, avec `null`, de nouveau celui du CV. Le contenu du CV n'est jamais touché. Un profil inconnu
// ou un autre champ ne change rien.
export function definirRemplacement(cv, cleProfil, champ, valeur) {
  const profils = cv.profiles ?? {}
  if (!Object.hasOwn(profils, cleProfil)) return cv
  if (!CHAMPS_REMPLACABLES.includes(champ)) return cv
  if (valeur !== null && typeof valeur !== 'string') return cv

  const profil = profils[cleProfil]
  const overrides = { title: null, summary: null, ...profil.overrides, [champ]: valeur }
  return { ...cv, profiles: { ...profils, [cleProfil]: { ...profil, overrides } } }
}

// Coche ou décoche « propre à cette version » : cocher part du texte actuel du CV (rien ne change
// à l'écran), décocher revient au texte du CV. Le texte propre écrit avant est alors oublié.
export function basculerRemplacement(cv, cleProfil, champ) {
  const profil = Object.hasOwn(cv.profiles ?? {}, cleProfil) ? cv.profiles[cleProfil] : null
  if (!profil) return cv
  const valeur = aUnRemplacement(profil, champ) ? null : texteDeBase(cv, champ)
  return definirRemplacement(cv, cleProfil, champ, valeur)
}

const CLES_INTERDITES = ['__proto__', 'constructor', 'prototype']

// Une clé pour un nouveau profil, tirée de son nom (« Stage data » -> « stage-data ») : sans accent,
// en minuscules, jamais déjà prise (« stage-data-2 »...) et jamais dangereuse (« constructor »).
// Une clé faite de chiffres seuls est préfixée : JavaScript rangerait ces clés-là en premier.
export function cleLibre(profils, nom) {
  let base = nom
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '')
  if (base === '') base = 'version'
  if (/^\d+$/.test(base)) base = `version-${base}`

  let cle = base
  for (
    let numero = 2;
    CLES_INTERDITES.includes(cle) || Object.hasOwn(profils, cle);
    numero += 1
  ) {
    cle = `${base}-${numero}`
  }
  return cle
}

// Une copie du CV où le profil `cle` est dupliqué sous le nom `label`, à la fin de la liste.
// Le double devient le profil actif. Son titre, son résumé et sa sélection sont copiés, pas partagés :
// les modifier ne touche pas l'original. Un profil inconnu ne change rien.
export function dupliquerProfil(cv, cle, label) {
  const profils = cv.profiles ?? {}
  if (!Object.hasOwn(profils, cle)) return cv
  const nouvelle = cleLibre(profils, label)
  return {
    ...cv,
    meta: { ...cv.meta, activeProfile: nouvelle },
    profiles: { ...profils, [nouvelle]: { ...structuredClone(profils[cle]), label } },
  }
}

// Une copie du CV sans le profil `cle`. On garde toujours au moins un profil : s'il n'y en a qu'un,
// ou si la clé est inconnue, rien ne change. Si le profil supprimé était actif, c'est son voisin
// (le précédent, sinon le suivant) qui le devient. Le contenu du CV n'est jamais touché.
export function supprimerProfil(cv, cle) {
  const profils = cv.profiles ?? {}
  const cles = Object.keys(profils)
  if (!Object.hasOwn(profils, cle) || cles.length <= 1) return cv

  const reste = Object.fromEntries(
    Object.entries(profils).filter(([autre]) => autre !== cle),
  )
  const rang = cles.indexOf(cle)
  const voisin = cles[rang > 0 ? rang - 1 : 1]
  const actif = cv.meta?.activeProfile === cle ? voisin : cv.meta?.activeProfile
  return { ...cv, meta: { ...cv.meta, activeProfile: actif }, profiles: reste }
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
