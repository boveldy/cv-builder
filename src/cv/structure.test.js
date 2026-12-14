import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { sectionsAffichees } from './contenu.js'
import { lireCv } from './fichier.js'
import { ajouter, modifier } from './modifier.js'
import { avecModele, completerCv, cvVide, SECTIONS_STANDARD } from './structure.js'
import { VERSION_ACTUELLE } from './version.js'

const exemple = JSON.parse(
  readFileSync(new URL('../../exemples/cv-exemple.json', import.meta.url), 'utf8'),
)

// Un CV valide mais sans aucune section : ce que pourrait importer un utilisateur.
const cvMinimal = {
  version: 1,
  person: { name: 'Test' },
  sections: {},
  design: { template: 'moderne', sections: [] },
}

test('completerCv : ajoute chaque section standard avec son type', () => {
  const cv = completerCv(cvMinimal)
  for (const [cle, type] of Object.entries(SECTIONS_STANDARD)) {
    assert.equal(cv.sections[cle].type, type, cle)
    assert.equal(cv.sections[cle].title, null, cle)
  }
  assert.equal(cv.sections.summary.content, '')
  assert.deepEqual(cv.sections.experiences.items, [])
})

test("completerCv : place les sections ajoutées dans design.sections, dans l'ordre standard", () => {
  const cv = completerCv(cvMinimal)
  assert.deepEqual(
    cv.design.sections.map((reglage) => reglage.key),
    Object.keys(SECTIONS_STANDARD),
  )
  assert.ok(cv.design.sections.every((reglage) => reglage.visible === true))
})

test("completerCv : ne modifie pas l'original", () => {
  const avant = structuredClone(cvMinimal)
  completerCv(cvMinimal)
  assert.deepEqual(cvMinimal, avant)
})

test("completerCv : un CV déjà complet ne change pas (exemple fictif)", () => {
  // L'exemple est un fichier de version 1 : on le fait d'abord passer par l'import (migration).
  const complet = lireCv(JSON.stringify(exemple)).cv
  assert.deepEqual(completerCv(complet), complet)
})

test("completerCv : garde ce qui existe, y compris l'ordre et les sections masquées", () => {
  const cv = structuredClone(cvMinimal)
  cv.sections.skills = { type: 'groups', title: 'Savoir-faire', items: [] }
  cv.design.sections = [
    { key: 'skills', visible: false },
    { key: 'summary', visible: true },
  ]
  const complet = completerCv(cv)
  assert.equal(complet.sections.skills.title, 'Savoir-faire')
  assert.deepEqual(complet.design.sections.slice(0, 2), [
    { key: 'skills', visible: false },
    { key: 'summary', visible: true },
  ])
})

test('completerCv : sans effet la deuxième fois', () => {
  const une = completerCv(cvMinimal)
  assert.deepEqual(completerCv(une), une)
})

test("un CV importé sans sections est complété", () => {
  const resultat = lireCv(JSON.stringify(cvMinimal))
  assert.equal(resultat.ok, true)
  assert.equal(resultat.cv.sections.summary.type, 'text')
  assert.equal(resultat.cv.design.sections.length, Object.keys(SECTIONS_STANDARD).length)
})

test("saisir dans le résumé d'un CV importé sans sections s'affiche dans l'aperçu", () => {
  const { cv } = lireCv(JSON.stringify(cvMinimal))
  const modifie = modifier(cv, ['sections', 'summary', 'content'], 'Bonjour')
  assert.equal(modifie.sections.summary.type, 'text')
  assert.deepEqual(
    sectionsAffichees(modifie).map(({ cle }) => cle),
    ['summary'],
  )
})

test("ajouter une entrée dans un CV importé sans sections garde le type de la section", () => {
  const { cv } = lireCv(JSON.stringify(cvMinimal))
  const modifie = ajouter(cv, ['sections', 'experiences', 'items'], {
    id: 'e1',
    visible: true,
    title: 'Stage',
  })
  assert.equal(modifie.sections.experiences.type, 'entries')
  assert.deepEqual(
    sectionsAffichees(modifie).map(({ cle }) => cle),
    ['experiences'],
  )
})

test("le CV complété exporté puis réimporté reste identique", () => {
  const { cv } = lireCv(JSON.stringify(cvMinimal))
  const relu = lireCv(JSON.stringify(cv))
  assert.equal(relu.ok, true)
  assert.deepEqual(relu.cv, cv)
})

test('un CV vide a toutes les sections standard, sans contenu, et passe la validation', () => {
  const cv = cvVide()
  assert.deepEqual(Object.keys(cv.sections).sort(), Object.keys(SECTIONS_STANDARD).sort())
  assert.equal(cv.person.name, '')
  assert.equal(sectionsAffichees(cv).length, 0)
  assert.equal(lireCv(JSON.stringify(cv)).ok, true)
})

test('chaque appel à cvVide() renvoie un CV neuf (aucune donnée partagée)', () => {
  const premier = cvVide()
  const second = cvVide()
  assert.notEqual(premier, second)
  assert.notEqual(premier.person, second.person)
  assert.notEqual(premier.sections, second.sections)
})

test('avecModele change seulement design.template, sans toucher à l\'original', () => {
  const original = cvVide()
  const copie = avecModele(original, 'classique')
  assert.equal(copie.design.template, 'classique')
  assert.equal(original.design.template, 'moderne')
  assert.equal(copie.design.accent, original.design.accent)
  assert.equal(copie.person, original.person)
  assert.equal(copie.sections, original.sections)
})

// --- Profils ---

test('completerCv : un CV sans profil reçoit un profil Principal actif', () => {
  const cv = completerCv(cvMinimal)
  assert.deepEqual(Object.keys(cv.profiles), ['principal'])
  assert.equal(cv.profiles.principal.label, 'Principal')
  assert.deepEqual(cv.profiles.principal.selection, {})
  assert.equal(cv.meta.activeProfile, 'principal')
})

test('completerCv : les profils existants et le profil actif valide ne changent pas', () => {
  const base = {
    ...cvMinimal,
    meta: { language: 'fr', activeProfile: 'b' },
    profiles: { a: { label: 'A' }, b: { label: 'B', selection: { projects: ['p1'] } } },
  }
  const cv = completerCv(base)
  assert.deepEqual(cv.profiles, base.profiles)
  assert.deepEqual(cv.meta, base.meta)
})

test('completerCv : un profil actif introuvable est remplacé par le premier profil', () => {
  const cv = completerCv({
    ...cvMinimal,
    meta: { activeProfile: 'disparu' },
    profiles: { a: { label: 'A' }, b: { label: 'B' } },
  })
  assert.equal(cv.meta.activeProfile, 'a')
})

test("completerCv : ne modifie pas les profils de l'original", () => {
  const base = { ...cvMinimal, meta: {}, profiles: {} }
  completerCv(base)
  assert.deepEqual(base.profiles, {})
  assert.deepEqual(base.meta, {})
})

test('cvVide : version actuelle du schéma et profil Principal actif', () => {
  const cv = cvVide()
  assert.equal(cv.version, VERSION_ACTUELLE)
  assert.equal(cv.meta.language, 'fr')
  assert.equal(cv.meta.activeProfile, 'principal')
  assert.deepEqual(Object.keys(cv.profiles), ['principal'])
})

test('cvVide : le fichier exporté est relu sans erreur', () => {
  const resultat = lireCv(JSON.stringify(cvVide()))
  assert.equal(resultat.ok, true)
  assert.deepEqual(resultat.cv, cvVide())
})
