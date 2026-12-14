import assert from 'node:assert/strict'
import test from 'node:test'
import { sectionsAffichees, titreSection } from './contenu.js'
import { ecrireCv, lireCv } from './fichier.js'
import { basculerDansProfil } from './profils.js'
import {
  ajouterSectionPerso,
  cleSectionLibre,
  estSectionPerso,
  supprimerSectionPerso,
  TYPES_PERSO,
} from './sectionsPerso.js'
import { cvVide } from './structure.js'

// Un CV vide avec une section libre « Publications » ayant deux éléments, dans une version qui en choisit un.
function cvAvecPublications() {
  const cv = cvVide()
  const cle = cleSectionLibre(cv.sections, 'Publications')
  const ajoute = ajouterSectionPerso(cv, 'Publications', 'entries', cle)
  ajoute.sections[cle].items = [
    { id: 'a', visible: true, title: 'Article un' },
    { id: 'b', visible: true, title: 'Article deux' },
  ]
  return { cv: ajoute, cle }
}

test('estSectionPerso : seules les clés custom-… sont des sections libres', () => {
  assert.equal(estSectionPerso('custom-publications'), true)
  assert.equal(estSectionPerso('projects'), false)
  assert.equal(estSectionPerso(undefined), false)
})

test('cleSectionLibre : tirée du titre, sans accent, jamais déjà prise ni dangereuse', () => {
  assert.equal(cleSectionLibre({}, 'Bénévolat'), 'custom-benevolat')
  assert.equal(
    cleSectionLibre({ 'custom-benevolat': {} }, 'Bénévolat'),
    'custom-benevolat-2',
  )
  assert.equal(cleSectionLibre({}, '😀'), 'custom-section')
  assert.equal(cleSectionLibre({}, '   '), 'custom-section')
  assert.ok(estSectionPerso(cleSectionLibre({}, '__proto__')))
  assert.equal(cleSectionLibre({}, '__proto__'), 'custom-proto')
})

test('ajouterSectionPerso : section vide du bon type, à la fin, visible, original intact', () => {
  const cv = cvVide()
  const copie = structuredClone(cv)
  const suite = ajouterSectionPerso(cv, '  Publications ', 'entries', 'custom-publications')
  assert.deepEqual(suite.sections['custom-publications'], {
    type: 'entries',
    title: 'Publications',
    items: [],
  })
  assert.deepEqual(suite.design.sections.at(-1), { key: 'custom-publications', visible: true })
  assert.deepEqual(cv, copie)
})

test('ajouterSectionPerso : un type texte a un contenu, pas une liste', () => {
  const suite = ajouterSectionPerso(cvVide(), 'Objectif', 'text', 'custom-objectif')
  assert.deepEqual(suite.sections['custom-objectif'], {
    type: 'text',
    title: 'Objectif',
    content: '',
  })
})

test('ajouterSectionPerso : chacun des cinq types est accepté', () => {
  for (const type of TYPES_PERSO) {
    const suite = ajouterSectionPerso(cvVide(), 'Test', type, 'custom-test')
    assert.equal(suite.sections['custom-test'].type, type)
  }
})

test('ajouterSectionPerso : titre vide, type inconnu, clé invalide ou déjà prise ne changent rien', () => {
  const cv = cvVide()
  assert.equal(ajouterSectionPerso(cv, '   ', 'entries', 'custom-x'), cv)
  assert.equal(ajouterSectionPerso(cv, 'X', 'inconnu', 'custom-x'), cv)
  assert.equal(ajouterSectionPerso(cv, 'X', 'entries', 'projects'), cv)
  assert.equal(ajouterSectionPerso(cv, 'X', 'entries', 'experiences'), cv)
  const { cv: avec, cle } = cvAvecPublications()
  assert.equal(ajouterSectionPerso(avec, 'Autre', 'tags', cle), avec)
})

test('une section libre se montre dans l’ordre choisi, vide elle disparaît', () => {
  const cv = ajouterSectionPerso(cvVide(), 'Publications', 'entries', 'custom-publications')
  assert.equal(
    sectionsAffichees(cv).some(({ cle }) => cle === 'custom-publications'),
    false,
  )
  const { cv: rempli } = cvAvecPublications()
  assert.deepEqual(
    sectionsAffichees(rempli).map(({ cle }) => cle),
    ['custom-publications'],
  )
})

test('titreSection : titre libre, sinon « Section sans titre », un titre vide compte comme absent', () => {
  assert.equal(titreSection('custom-x', { title: 'Bénévolat' }), 'Bénévolat')
  assert.equal(titreSection('custom-x', { title: '' }), 'Section sans titre')
  assert.equal(titreSection('custom-x', { title: '  ' }), 'Section sans titre')
  assert.equal(titreSection('custom-x', { title: null }), 'Section sans titre')
  assert.equal(titreSection('projects', { title: '' }), 'Projets')
})

test('supprimerSectionPerso : retire la section, son rang et sa sélection, pas le reste', () => {
  const { cv, cle } = cvAvecPublications()
  const actif = cv.meta.activeProfile
  const avecSelection = basculerDansProfil(cv, actif, cle, 'a')
  assert.deepEqual(avecSelection.profiles[actif].selection[cle], ['b'])

  const copie = structuredClone(avecSelection)
  const suite = supprimerSectionPerso(avecSelection, cle)
  assert.equal(Object.hasOwn(suite.sections, cle), false)
  assert.equal(
    suite.design.sections.some((reglage) => reglage.key === cle),
    false,
  )
  assert.equal(Object.hasOwn(suite.profiles[actif].selection, cle), false)
  assert.equal(Object.keys(suite.sections).length, Object.keys(avecSelection.sections).length - 1)
  assert.deepEqual(avecSelection, copie)
})

test('supprimerSectionPerso : jamais une section standard, rien si la clé est inconnue', () => {
  const cv = cvVide()
  assert.equal(supprimerSectionPerso(cv, 'projects'), cv)
  assert.equal(supprimerSectionPerso(cv, 'custom-absente'), cv)
  assert.equal(supprimerSectionPerso(cv, 'constructor'), cv)
})

test('un CV avec une section libre est exporté puis réimporté à l’identique', () => {
  const { cv } = cvAvecPublications()
  const resultat = lireCv(ecrireCv(cv))
  assert.equal(resultat.ok, true)
  assert.deepEqual(resultat.cv.sections['custom-publications'], cv.sections['custom-publications'])
})
