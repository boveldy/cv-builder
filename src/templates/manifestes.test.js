import assert from 'node:assert/strict'
import test from 'node:test'
import { fr } from '../textes/fr.js'
import { FAMILLES, MANIFESTES, MODELE_PAR_DEFAUT } from './manifestes.js'
import { modeleAffichePhoto } from './photo.js'

test('le modèle par défaut a un manifeste', () => {
  assert.ok(Object.hasOwn(MANIFESTES, MODELE_PAR_DEFAUT))
})

test('chaque manifeste a une famille connue et des booléens pour photo et ats', () => {
  for (const [cle, manifeste] of Object.entries(MANIFESTES)) {
    assert.ok(FAMILLES.includes(manifeste.famille), `${cle} : famille inconnue`)
    assert.equal(typeof manifeste.photo, 'boolean', `${cle} : photo`)
    assert.equal(typeof manifeste.ats, 'boolean', `${cle} : ats`)
  }
})

test('chaque modèle a un nom et une description dans fr.modeles', () => {
  for (const cle of Object.keys(MANIFESTES)) {
    const textes = fr.modeles[cle]
    assert.ok(textes, `${cle} : absent de fr.modeles`)
    assert.ok(textes.nom?.trim(), `${cle} : nom vide`)
    assert.ok(textes.description?.trim(), `${cle} : description vide`)
  }
})

test('un modèle pensé pour les logiciels de tri n\'affiche pas de photo', () => {
  for (const [cle, manifeste] of Object.entries(MANIFESTES)) {
    if (manifeste.ats) assert.equal(manifeste.photo, false, cle)
  }
})

test('modeleAffichePhoto suit le manifeste', () => {
  for (const [cle, manifeste] of Object.entries(MANIFESTES)) {
    assert.equal(modeleAffichePhoto(cle), manifeste.photo, cle)
  }
  assert.equal(modeleAffichePhoto('inconnu'), false)
  assert.equal(modeleAffichePhoto('constructor'), false)
})
