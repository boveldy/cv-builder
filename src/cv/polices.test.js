import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cleDePolice,
  POLICE_PAR_DEFAUT,
  POLICES,
  pilePolice,
} from './polices.js'

test('6 polices, clés uniques, chaque pile finit par une famille générique', () => {
  assert.equal(POLICES.length, 6)
  const cles = POLICES.map((police) => police.cle)
  assert.equal(new Set(cles).size, cles.length)
  for (const { pile } of POLICES) {
    assert.match(pile, /(sans-serif|serif|monospace)$/)
  }
})

test('la police par défaut fait partie de la liste', () => {
  assert.ok(POLICES.some((police) => police.cle === POLICE_PAR_DEFAUT))
})

test('cleDePolice garde une clé connue et remplace le reste par la police par défaut', () => {
  assert.equal(cleDePolice('Georgia'), 'Georgia')
  assert.equal(cleDePolice('Comic Sans'), POLICE_PAR_DEFAUT)
  assert.equal(cleDePolice(undefined), POLICE_PAR_DEFAUT)
  assert.equal(cleDePolice('__proto__'), POLICE_PAR_DEFAUT)
})

test('pilePolice renvoie la pile de la police, ou celle par défaut', () => {
  assert.match(pilePolice('Georgia'), /^Georgia,/)
  assert.equal(pilePolice('inconnue'), pilePolice(POLICE_PAR_DEFAUT))
})
