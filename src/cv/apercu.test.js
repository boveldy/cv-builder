import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  ECHELLE_MINIMALE,
  LARGEUR_FEUILLE_PX,
  echelleApercu,
} from './apercu.js'

test('assez de place : la feuille garde sa taille réelle', () => {
  assert.equal(echelleApercu(LARGEUR_FEUILLE_PX), 1)
  assert.equal(echelleApercu(1200), 1)
})

test('pas assez de place : la feuille est réduite pour tenir', () => {
  const echelle = echelleApercu(600)
  assert.ok(echelle < 1)
  assert.ok(LARGEUR_FEUILLE_PX * echelle <= 600)
})

test('le facteur est arrondi vers le bas à deux décimales', () => {
  assert.equal(echelleApercu(500), 0.62)
})

test('la réduction ne dépasse pas le minimum', () => {
  assert.equal(echelleApercu(50), ECHELLE_MINIMALE)
})

test('une largeur inconnue ou invalide donne la taille réelle', () => {
  assert.equal(echelleApercu(0), 1)
  assert.equal(echelleApercu(-20), 1)
  assert.equal(echelleApercu(NaN), 1)
  assert.equal(echelleApercu(undefined), 1)
})
