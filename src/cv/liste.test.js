import assert from 'node:assert/strict'
import test from 'node:test'
import { listeDepuisTexte, texteDepuisListe } from './liste.js'

test('listeDepuisTexte : sépare sur les virgules et retire espaces et vides', () => {
  assert.deepEqual(listeDepuisTexte('React, SQL ,, Git '), ['React', 'SQL', 'Git'])
  assert.deepEqual(listeDepuisTexte(''), [])
  assert.deepEqual(listeDepuisTexte(undefined), [])
})

test('listeDepuisTexte : une virgule en cours de frappe ne crée pas d\'élément vide', () => {
  assert.deepEqual(listeDepuisTexte('React, '), ['React'])
})

test('texteDepuisListe : joint avec « , », et donne un texte vide si ce n\'est pas une liste', () => {
  assert.equal(texteDepuisListe(['React', 'SQL']), 'React, SQL')
  assert.equal(texteDepuisListe([]), '')
  assert.equal(texteDepuisListe('texte'), '')
  assert.equal(texteDepuisListe(undefined), '')
})
