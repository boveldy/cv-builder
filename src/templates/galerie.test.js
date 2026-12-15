import assert from 'node:assert/strict'
import test from 'node:test'
import { fr } from '../textes/fr.js'
import {
  SEUIL_FILTRES,
  TOUTES,
  clesFiltrees,
  famillesPresentes,
  filtresVisibles,
} from './galerie.js'
import { FAMILLES, MANIFESTES } from './manifestes.js'

const manifestes = {
  a: { famille: 'colonnes' },
  b: { famille: 'sobre' },
  c: { famille: 'sobre' },
}

function nModeles(n) {
  return Object.fromEntries(
    Array.from({ length: n }, (_, i) => [`m${i}`, { famille: 'sobre' }]),
  )
}

test('filtresVisibles : seulement au-delà du seuil', () => {
  assert.equal(filtresVisibles(nModeles(SEUIL_FILTRES)), false)
  assert.equal(filtresVisibles(nModeles(SEUIL_FILTRES + 1)), true)
})

test("famillesPresentes : dans l'ordre de FAMILLES, sans famille vide", () => {
  assert.deepEqual(famillesPresentes(manifestes), ['sobre', 'colonnes'])
  assert.deepEqual(famillesPresentes({}), [])
})

test('clesFiltrees : une famille, tous, ou un filtre inconnu (= tous)', () => {
  assert.deepEqual(clesFiltrees(manifestes, 'sobre'), ['b', 'c'])
  assert.deepEqual(clesFiltrees(manifestes, 'creatif'), [])
  assert.deepEqual(clesFiltrees(manifestes, TOUTES), ['a', 'b', 'c'])
  assert.deepEqual(clesFiltrees(manifestes, 'constructor'), ['a', 'b', 'c'])
})

test('chaque famille et le filtre « toutes » ont un libellé dans fr.modeles', () => {
  assert.ok(fr.modeles.familles[TOUTES])
  for (const famille of FAMILLES) {
    assert.ok(fr.modeles.familles[famille], famille)
  }
})

test('les modèles réels : chacun apparaît dans exactement un filtre de famille', () => {
  const cles = Object.keys(MANIFESTES)
  const vus = FAMILLES.flatMap((famille) => clesFiltrees(MANIFESTES, famille))
  assert.deepEqual([...vus].sort(), [...cles].sort())
})
