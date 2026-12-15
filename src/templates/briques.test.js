import assert from 'node:assert/strict'
import test from 'node:test'
import {
  detailsEntree,
  lignesContact,
  photoAffichee,
  repartirSections,
  styleFeuille,
  texteNiveau,
  valeursGroupe,
} from './briques.js'

test('styleFeuille : couleur du design et pile de la police ; police inconnue = Arial', () => {
  const style = styleFeuille({ accent: '#0b5cad', font: 'Georgia' })
  assert.equal(style['--cv-accent'], '#0b5cad')
  assert.match(style['--cv-font'], /^Georgia,/)
  assert.match(
    styleFeuille({ accent: '#000', font: 'Inconnue' })['--cv-font'],
    /^Arial,/,
  )
})

test('photoAffichee : seulement si la case est cochée et qu\'il y a une photo', () => {
  const photo = 'data:image/jpeg;base64,AAAA'
  assert.equal(
    photoAffichee({ design: { showPhoto: true }, person: { photo } }),
    photo,
  )
  assert.equal(
    photoAffichee({ design: { showPhoto: false }, person: { photo } }),
    null,
  )
  assert.equal(
    photoAffichee({ design: { showPhoto: true }, person: { photo: '' } }),
    null,
  )
})

test('detailsEntree : lieu, puces et technologies sans les vides', () => {
  const details = detailsEntree({
    title: 'Stage',
    subtitle: 'Data',
    place: 'Dakar',
    start: '',
    end: '',
    bullets: ['Tâche', '', '  '],
    tags: ['SQL', ''],
  })
  assert.equal(details.lieu, 'Data, Dakar')
  assert.deepEqual(details.puces, ['Tâche'])
  assert.deepEqual(details.technologies, ['SQL'])
})

test('detailsEntree : la ligne de détail joint lieu et période, sans séparateur en trop', () => {
  const sansPeriode = detailsEntree({ subtitle: 'Data', place: '', start: '', end: '' })
  assert.equal(sansPeriode.periode, '')
  assert.equal(sansPeriode.ligneDetail, 'Data')
  const vide = detailsEntree({})
  assert.equal(vide.ligneDetail, '')
  assert.deepEqual(vide.puces, [])
})

test('lignesContact : coordonnées, puis liens, puis détails ; les éléments vides sont écartés', () => {
  const lignes = lignesContact({
    email: 'a@exemple.sn',
    phone: '',
    location: 'Dakar',
    links: [
      { id: 'l1', label: 'GitHub', url: 'https://github.com/exemple' },
      { id: 'l2', label: 'Vide', url: '  ' },
    ],
    details: [
      { id: 'd1', label: 'Permis', value: 'B' },
      { id: 'd2', label: 'Vide', value: '' },
    ],
  })
  assert.deepEqual(
    lignes.map(({ valeur }) => valeur),
    ['a@exemple.sn', 'Dakar', 'https://github.com/exemple', 'B'],
  )
  assert.deepEqual(
    lignes.map(({ lien }) => lien === true),
    [false, false, true, false],
  )
  assert.equal(new Set(lignes.map(({ cle }) => cle)).size, lignes.length)
})

test('lignesContact : sans liens ni détails, ni erreur ni ligne', () => {
  assert.deepEqual(lignesContact({}), [])
})

test('texteNiveau et valeursGroupe', () => {
  assert.equal(texteNiveau({ name: 'Français', level: 'Courant' }), 'Français : Courant')
  assert.equal(texteNiveau({ name: 'Wolof', level: '' }), 'Wolof')
  assert.equal(valeursGroupe({ values: ['JS', '', 'SQL'] }), 'JS, SQL')
  assert.equal(valeursGroupe({}), '')
})

test('repartirSections : par type, dans l\'ordre, sans rien perdre', () => {
  const sections = [
    { cle: 'summary', section: { type: 'text' } },
    { cle: 'experience', section: { type: 'entries' } },
    { cle: 'skills', section: { type: 'groups' } },
    { cle: 'custom-x', section: { type: 'tags' } },
  ]
  const { principales, cote } = repartirSections(sections, ['groups', 'tags'])
  assert.deepEqual(principales.map(({ cle }) => cle), ['summary', 'experience'])
  assert.deepEqual(cote.map(({ cle }) => cle), ['skills', 'custom-x'])
})
