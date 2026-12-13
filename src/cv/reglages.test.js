import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  basculerSection,
  contrasteAvecBlanc,
  deplacerSection,
  PALETTE,
} from './reglages.js'

const reglages = [
  { key: 'summary', visible: true },
  { key: 'experiences', visible: true },
  { key: 'skills', visible: false },
]

test('la palette : couleurs #rrggbb, clés uniques, texte blanc lisible', () => {
  const cles = PALETTE.map((couleur) => couleur.cle)
  assert.equal(new Set(cles).size, cles.length)
  for (const { valeur } of PALETTE) {
    assert.match(valeur, /^#[0-9a-f]{6}$/)
    assert.ok(contrasteAvecBlanc(valeur) >= 4.5, `${valeur} manque de contraste`)
  }
})

test('contrasteAvecBlanc : blanc = 1, noir = 21', () => {
  assert.ok(Math.abs(contrasteAvecBlanc('#ffffff') - 1) < 0.01)
  assert.ok(Math.abs(contrasteAvecBlanc('#000000') - 21) < 0.01)
})

test('basculerSection inverse une section et laisse l\'original intact', () => {
  const resultat = basculerSection(reglages, 'skills')
  assert.equal(resultat[2].visible, true)
  assert.equal(reglages[2].visible, false)
  assert.equal(resultat[0], reglages[0])
})

test('deplacerSection descend et monte d\'un cran', () => {
  assert.deepEqual(
    deplacerSection(reglages, 'summary', 1).map((r) => r.key),
    ['experiences', 'summary', 'skills'],
  )
  assert.deepEqual(
    deplacerSection(reglages, 'skills', -1).map((r) => r.key),
    ['summary', 'skills', 'experiences'],
  )
})

test('deplacerSection ne bouge pas aux extrémités ni pour une clé inconnue', () => {
  assert.equal(deplacerSection(reglages, 'summary', -1), reglages)
  assert.equal(deplacerSection(reglages, 'skills', 1), reglages)
  assert.equal(deplacerSection(reglages, 'inconnue', 1), reglages)
})

test('deplacerSection ne modifie pas la liste d\'origine', () => {
  deplacerSection(reglages, 'summary', 1)
  assert.deepEqual(
    reglages.map((r) => r.key),
    ['summary', 'experiences', 'skills'],
  )
})
