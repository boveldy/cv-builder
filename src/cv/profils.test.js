import assert from 'node:assert/strict'
import test from 'node:test'
import { sectionsAffichees } from './contenu.js'
import { cvDuProfil, profilActif } from './profils.js'

// Un CV court avec deux profils : « tout » (Principal) et « data » (sélection et titre propres).
function cvDeTest() {
  return {
    version: 2,
    meta: { activeProfile: 'principal' },
    person: { name: 'Test', title: 'Titre de base' },
    sections: {
      summary: { type: 'text', title: null, content: 'Résumé de base' },
      projects: {
        type: 'entries',
        title: null,
        items: [
          { id: 'p1', visible: true, title: 'Projet un' },
          { id: 'p2', visible: true, title: 'Projet deux' },
          { id: 'p3', visible: false, title: 'Projet trois (masqué)' },
        ],
      },
      skills: {
        type: 'groups',
        title: null,
        items: [
          { id: 's1', visible: true, label: 'Langages', values: ['JS'] },
          { id: 's2', visible: true, label: 'Outils', values: ['Git'] },
        ],
      },
    },
    profiles: {
      principal: { label: 'Principal', overrides: { title: null, summary: null }, selection: {} },
      data: {
        label: 'Data',
        overrides: { title: 'Titre data', summary: 'Résumé data' },
        selection: { projects: ['p2', 'p3', 'disparu'], skills: ['s1'] },
      },
    },
    design: {
      template: 'moderne',
      sections: [
        { key: 'summary', visible: true },
        { key: 'projects', visible: true },
        { key: 'skills', visible: true },
      ],
    },
  }
}

const idsDe = (cv, cle) => cv.sections[cle].items.map((element) => element.id)

test('profilActif : renvoie le profil désigné par meta.activeProfile', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  assert.equal(profilActif(cv).cle, 'data')
  assert.equal(profilActif(cv).profil.label, 'Data')
})

test('profilActif : rien si le profil est introuvable, absent ou dangereux', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'disparu'
  assert.equal(profilActif(cv), null)
  cv.meta.activeProfile = 'constructor'
  assert.equal(profilActif(cv), null)
  delete cv.meta
  assert.equal(profilActif(cv), null)
})

test('le profil Principal montre tout, comme sans profil', () => {
  const cv = cvDeTest()
  const affiche = cvDuProfil(cv)
  assert.deepEqual(affiche.person, cv.person)
  assert.deepEqual(affiche.sections, cv.sections)
})

test('un CV sans profil actif est renvoyé tel quel', () => {
  const cv = cvDeTest()
  delete cv.meta
  assert.equal(cvDuProfil(cv), cv)
})

test('le profil remplace le titre et le résumé', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const affiche = cvDuProfil(cv)
  assert.equal(affiche.person.title, 'Titre data')
  assert.equal(affiche.sections.summary.content, 'Résumé data')
  assert.equal(affiche.person.name, 'Test')
})

test('la sélection limite les éléments, ignore les id disparus et garde l\'ordre du contenu', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const affiche = cvDuProfil(cv)
  assert.deepEqual(idsDe(affiche, 'projects'), ['p2', 'p3'])
  assert.deepEqual(idsDe(affiche, 'skills'), ['s1'])
})

test('une section absente de la sélection garde tous ses éléments', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  delete cv.profiles.data.selection.skills
  assert.deepEqual(idsDe(cvDuProfil(cv), 'skills'), ['s1', 's2'])
})

test('la sélection ne force pas l\'affichage : un élément masqué reste masqué', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const projets = sectionsAffichees(cvDuProfil(cv)).find(({ cle }) => cle === 'projects')
  assert.deepEqual(
    projets.section.items.filter((e) => e.visible).map((e) => e.id),
    ['p2'],
  )
})

test('une sélection vide vide la section : elle disparaît de l\'affichage', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  cv.profiles.data.selection.skills = []
  const cles = sectionsAffichees(cvDuProfil(cv)).map(({ cle }) => cle)
  assert.ok(!cles.includes('skills'))
})

test('cvDuProfil ne modifie jamais le CV d\'origine', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const avant = structuredClone(cv)
  cvDuProfil(cv)
  assert.deepEqual(cv, avant)
})

test('une section de type texte ou une clé inconnue dans la sélection ne plante pas', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  cv.profiles.data.selection = { summary: ['x'], inconnue: ['y'], constructor: ['z'] }
  const affiche = cvDuProfil(cv)
  assert.equal(affiche.sections.summary.type, 'text')
  assert.deepEqual(idsDe(affiche, 'projects'), ['p1', 'p2', 'p3'])
})
