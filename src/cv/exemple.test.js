import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { modeleAffichePhoto } from '../templates/photo.js'
import { AVATAR_EXEMPLE } from './avatarExemple.js'
import { lireCv, migrerCv } from './fichier.js'
import { cvDuProfil } from './profils.js'
import { avecPhotoParDefaut, completerCv } from './structure.js'

const exemple = JSON.parse(
  readFileSync(new URL('../../exemples/cv-exemple.json', import.meta.url), 'utf8'),
)

test('modeleAffichePhoto : moderne et pilules oui, classique non', () => {
  assert.equal(modeleAffichePhoto('moderne'), true)
  assert.equal(modeleAffichePhoto('pilules'), true)
  assert.equal(modeleAffichePhoto('classique'), false)
  assert.equal(modeleAffichePhoto('inconnu'), false)
})

test('avecPhotoParDefaut : pose la photo sur une copie, sans toucher à l’original', () => {
  const cv = { person: { name: 'A', photo: '' } }
  const copie = avecPhotoParDefaut(cv, 'data:image/png;base64,AAAA')
  assert.equal(copie.person.photo, 'data:image/png;base64,AAAA')
  assert.equal(copie.person.name, 'A')
  assert.equal(cv.person.photo, '')
})

test('avecPhotoParDefaut : garde la photo déjà présente', () => {
  const cv = { person: { name: 'A', photo: 'data:image/png;base64,BBBB' } }
  assert.equal(avecPhotoParDefaut(cv, 'data:image/png;base64,AAAA'), cv)
})

test("l'avatar d'exemple est une photo acceptée par l'import", () => {
  const avecAvatar = {
    ...exemple,
    person: { ...exemple.person, photo: AVATAR_EXEMPLE },
  }
  const resultat = lireCv(JSON.stringify(avecAvatar))
  assert.equal(resultat.ok, true)
  assert.match(AVATAR_EXEMPLE, /^data:image\/png;base64,/)
})

// `src/cv/exemple.js` charge l'exemple ainsi (migration, puis complétion) : si la migration
// manquait, le premier profil de l'exemple deviendrait actif et réduirait son contenu.
test("l'exemple migré s'affiche en entier : le profil Principal est actif", () => {
  const cv = completerCv(migrerCv(exemple))
  assert.equal(cv.meta.activeProfile, 'principal')
  assert.deepEqual(cvDuProfil(cv).sections, cv.sections)
})
