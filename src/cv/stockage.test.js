import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chargerCv, CLE_STOCKAGE, enregistrerCv } from './stockage.js'
import { lireCv } from './fichier.js'

// L'exemple est un fichier de l'ancienne version : on le lit comme un import (migration, validation).
const exemple = lireCv(
  readFileSync(new URL('../../exemples/cv-exemple.json', import.meta.url), 'utf8'),
).cv

// Un faux localStorage, pour tester sans navigateur.
function fauxStockage(contenu = {}) {
  return {
    getItem: (cle) => (cle in contenu ? contenu[cle] : null),
    setItem: (cle, valeur) => {
      contenu[cle] = valeur
    },
  }
}

test('un CV enregistré est retrouvé tel quel', () => {
  const stockage = fauxStockage()
  assert.equal(enregistrerCv(exemple, stockage), true)
  assert.deepEqual(chargerCv(stockage), exemple)
})

test("rien d'enregistré : pas de CV", () => {
  assert.equal(chargerCv(fauxStockage()), null)
})

test('un contenu qui n\'est pas du JSON est ignoré', () => {
  const stockage = fauxStockage({ [CLE_STOCKAGE]: '{pas du json' })
  assert.equal(chargerCv(stockage), null)
})

test("un JSON qui n'a pas la forme d'un CV est ignoré", () => {
  const stockage = fauxStockage({ [CLE_STOCKAGE]: '{"version":1,"person":3}' })
  assert.equal(chargerCv(stockage), null)
})

test('un stockage plein ne plante pas : enregistrer renvoie false', () => {
  const plein = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError')
    },
  }
  assert.equal(enregistrerCv(exemple, plein), false)
})

test('un stockage absent ou qui plante à la lecture ne plante pas', () => {
  assert.equal(enregistrerCv(exemple, null), false)
  assert.equal(chargerCv(null), null)
  const casse = {
    getItem: () => {
      throw new Error('SecurityError')
    },
  }
  assert.equal(chargerCv(casse), null)
})
