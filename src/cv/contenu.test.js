import assert from 'node:assert/strict'
import test from 'node:test'
import {
  aDuContenu,
  elementsVisibles,
  sectionMasquee,
  sectionsAffichees,
  textesNonVides,
  titreSection,
} from './contenu.js'

const entreeVide = {
  id: 'e1',
  visible: true,
  title: '',
  subtitle: '',
  place: '',
  start: '',
  end: '',
  current: false,
  text: '',
  bullets: [],
  tags: [],
  link: '',
}

test("aDuContenu : une entrée tout juste ajoutée est vide", () => {
  assert.equal(aDuContenu(entreeVide), false)
})

test("aDuContenu : id, visible et current ne comptent pas comme du contenu", () => {
  assert.equal(aDuContenu({ ...entreeVide, current: true }), false)
})

test("aDuContenu : un texte, ou une puce non vide, suffit", () => {
  assert.equal(aDuContenu({ ...entreeVide, title: 'Stage' }), true)
  assert.equal(aDuContenu({ ...entreeVide, bullets: ['', 'Tâche'] }), true)
  assert.equal(aDuContenu({ ...entreeVide, tags: ['  ', ''] }), false)
})

test("aDuContenu : des espaces seuls ne sont pas du contenu", () => {
  assert.equal(aDuContenu({ ...entreeVide, title: '   ' }), false)
})

test("textesNonVides : retire les vides, et ignore ce qui n'est pas une liste", () => {
  assert.deepEqual(textesNonVides(['a', '', '  ', 'b']), ['a', 'b'])
  assert.deepEqual(textesNonVides('texte'), [])
  assert.deepEqual(textesNonVides(undefined), [])
})

test("elementsVisibles : écarte les éléments masqués et les éléments vides", () => {
  const section = {
    items: [
      { ...entreeVide, id: 'a', title: 'Visible' },
      { ...entreeVide, id: 'b', title: 'Masqué', visible: false },
      { ...entreeVide, id: 'c' },
    ],
  }
  assert.deepEqual(
    elementsVisibles(section).map((element) => element.id),
    ['a'],
  )
})

test("elementsVisibles : un élément sans champ visible est visible", () => {
  const section = { items: [{ id: 'g1', label: 'Langages', values: ['JS'] }] }
  assert.equal(elementsVisibles(section).length, 1)
})

test("sectionsAffichees : une section dont les éléments sont tous vides n'est pas affichée", () => {
  const cv = {
    sections: {
      certifications: { type: 'entries', title: null, items: [entreeVide] },
      interests: {
        type: 'tags',
        title: null,
        items: [{ id: 'i1', visible: true, value: '' }],
      },
      summary: { type: 'text', title: null, content: 'Bonjour' },
    },
    design: {
      sections: [
        { key: 'summary', visible: true },
        { key: 'certifications', visible: true },
        { key: 'interests', visible: true },
      ],
    },
  }
  assert.deepEqual(
    sectionsAffichees(cv).map(({ cle }) => cle),
    ['summary'],
  )
})

test("sectionsAffichees et titreSection : une clé comme « constructor » ne touche pas au prototype", () => {
  const cv = {
    sections: { summary: { type: 'text', title: null, content: 'Bonjour' } },
    design: {
      sections: [
        { key: 'constructor', visible: true },
        { key: '__proto__', visible: true },
        { key: 'summary', visible: true },
      ],
    },
  }
  assert.deepEqual(
    sectionsAffichees(cv).map(({ cle }) => cle),
    ['summary'],
  )
  assert.equal(titreSection('toString', { title: null }), 'toString')
  assert.equal(titreSection('summary', { title: null }), 'Profil')
  assert.equal(titreSection('summary', { title: 'Mon profil' }), 'Mon profil')
})

test('sectionMasquee : vrai si la section est en visible: false ou absente du design', () => {
  const cv = {
    design: {
      sections: [
        { key: 'skills', visible: true },
        { key: 'interests', visible: false },
      ],
    },
  }
  assert.equal(sectionMasquee(cv, 'skills'), false)
  assert.equal(sectionMasquee(cv, 'interests'), true)
  assert.equal(sectionMasquee(cv, 'languages'), true)
})
