import { test } from 'node:test'
import assert from 'node:assert/strict'
import { depasseLaFeuille, TOLERANCE_PX } from './page.js'

test('un contenu de la hauteur de la feuille ne dépasse pas', () => {
  assert.equal(depasseLaFeuille(1123, 1123), false)
})

test("un écart d'arrondi (dans la tolérance) ne déclenche pas l'alerte", () => {
  assert.equal(depasseLaFeuille(1123 + TOLERANCE_PX, 1123), false)
})

test('un contenu plus haut que la tolérance déclenche l\'alerte', () => {
  assert.equal(depasseLaFeuille(1123 + TOLERANCE_PX + 1, 1123), true)
})

test('un contenu plus court que la feuille ne dépasse pas', () => {
  assert.equal(depasseLaFeuille(800, 1123), false)
})
