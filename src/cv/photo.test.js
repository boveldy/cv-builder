import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  carreCentre,
  coteDeSortie,
  COTE_MAX,
  TAILLE_MAX_FICHIER,
  verifierFichier,
} from './photo.js'

test('verifierFichier accepte png, jpeg et webp', () => {
  for (const type of ['image/png', 'image/jpeg', 'image/webp']) {
    assert.equal(verifierFichier({ type, size: 1000 }), null)
  }
})

test('verifierFichier refuse les autres formats (svg, gif, pdf)', () => {
  for (const type of ['image/svg+xml', 'image/gif', 'application/pdf', '']) {
    assert.equal(verifierFichier({ type, size: 1000 }), 'type')
  }
})

test('verifierFichier refuse un fichier trop lourd', () => {
  const fichier = { type: 'image/jpeg', size: TAILLE_MAX_FICHIER + 1 }
  assert.equal(verifierFichier(fichier), 'taille')
  assert.equal(
    verifierFichier({ type: 'image/jpeg', size: TAILLE_MAX_FICHIER }),
    null,
  )
})

test('carreCentre : image en paysage', () => {
  assert.deepEqual(carreCentre(800, 600), { x: 100, y: 0, cote: 600 })
})

test('carreCentre : image en portrait', () => {
  assert.deepEqual(carreCentre(600, 800), { x: 0, y: 100, cote: 600 })
})

test('carreCentre : image déjà carrée, ou vide', () => {
  assert.deepEqual(carreCentre(500, 500), { x: 0, y: 0, cote: 500 })
  assert.equal(carreCentre(0, 0).cote, 0)
})

test('coteDeSortie réduit sans jamais agrandir', () => {
  assert.equal(coteDeSortie(2000), COTE_MAX)
  assert.equal(coteDeSortie(150), 150)
})
