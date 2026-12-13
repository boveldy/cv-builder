import assert from 'node:assert/strict'
import test from 'node:test'
import {
  anneesProposees,
  ANNEE_MIN,
  ANNEES_FUTURES,
  composerDate,
  decomposerDate,
  formaterDate,
  formaterPeriode,
} from './dates.js'

test('decomposerDate : année-mois, année seule, vide, invalide', () => {
  assert.deepEqual(decomposerDate('2026-09'), { annee: '2026', mois: '09' })
  assert.deepEqual(decomposerDate('2026'), { annee: '2026', mois: '' })
  assert.deepEqual(decomposerDate(''), { annee: '', mois: '' })
  assert.deepEqual(decomposerDate(undefined), { annee: '', mois: '' })
  assert.deepEqual(decomposerDate('sept 2026'), { annee: '', mois: '' })
  assert.deepEqual(decomposerDate('2026-13'), { annee: '', mois: '' })
})

test('composerDate : année + mois, année seule, rien sans année', () => {
  assert.equal(composerDate('2026', '09'), '2026-09')
  assert.equal(composerDate('2026', ''), '2026')
  assert.equal(composerDate('', '09'), '')
  assert.equal(composerDate('', ''), '')
})

test('decomposerDate puis composerDate : on retrouve la valeur', () => {
  for (const valeur of ['2026-09', '2026', '1999-01', '']) {
    const { annee, mois } = decomposerDate(valeur)
    assert.equal(composerDate(annee, mois), valeur)
  }
})

test('anneesProposees : de la plus récente à la plus ancienne', () => {
  const annees = anneesProposees(2026)
  assert.equal(annees[0], String(2026 + ANNEES_FUTURES))
  assert.equal(annees.at(-1), String(ANNEE_MIN))
  assert.ok(annees.includes('2026'))
})

test('anneesProposees : une année hors plage est ajoutée à sa place', () => {
  const ancienne = anneesProposees(2026, '1950')
  assert.equal(ancienne.at(-1), '1950')
  const lointaine = anneesProposees(2026, '2100')
  assert.equal(lointaine[0], '2100')
  // Aucun doublon quand l'année est déjà dans la plage.
  const dedans = anneesProposees(2026, '2020')
  assert.equal(new Set(dedans).size, dedans.length)
})

test("formaterDate et formaterPeriode : l'affichage ne change pas", () => {
  assert.equal(formaterDate('2026-09'), 'sept. 2026')
  assert.equal(formaterDate('2026'), '2026')
  assert.equal(formaterDate(''), '')
  assert.equal(
    formaterPeriode({ start: '2024-09', end: '2027-06', current: false }),
    'sept. 2024 – juin 2027',
  )
  assert.equal(
    formaterPeriode({ start: '2026-03', end: '', current: true }),
    "mars 2026 – aujourd'hui",
  )
})
