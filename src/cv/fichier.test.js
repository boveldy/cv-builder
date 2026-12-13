import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import {
  ecrireCv,
  lireCv,
  nomDeFichier,
  nomPdfValide,
  titreDuPdf,
  VERSION_ACTUELLE,
} from './fichier.js'

const exemple = JSON.parse(
  readFileSync(new URL('../../exemples/cv-exemple.json', import.meta.url), 'utf8'),
)

// Copie de l'exemple, modifiée par `changer`, puis relue comme un fichier importé.
function importer(changer) {
  const cv = structuredClone(exemple)
  changer(cv)
  return lireCv(JSON.stringify(cv))
}

function refuse(changer, motif) {
  const resultat = importer(changer)
  assert.equal(resultat.ok, false)
  assert.ok(
    resultat.erreurs.some((erreur) => erreur.includes(motif)),
    `attendu un problème sur « ${motif} », obtenu : ${resultat.erreurs.join(' | ')}`,
  )
}

test("l'exemple fictif est accepté", () => {
  const resultat = lireCv(JSON.stringify(exemple))
  assert.equal(resultat.ok, true)
})

test('export puis import : le CV revient identique', () => {
  const resultat = lireCv(ecrireCv(exemple))
  assert.equal(resultat.ok, true)
  assert.deepEqual(resultat.cv, exemple)
})

test('un champ inconnu est conservé', () => {
  const resultat = importer((cv) => {
    cv.autre = { garde: true }
    cv.sections.experiences.items[0].champInconnu = 'x'
  })
  assert.equal(resultat.ok, true)
  assert.deepEqual(resultat.cv.autre, { garde: true })
  assert.equal(resultat.cv.sections.experiences.items[0].champInconnu, 'x')
})

test('refuse le texte qui n\'est pas du JSON, et ce qui n\'est pas un CV', () => {
  assert.equal(lireCv('{pas du json').ok, false)
  assert.equal(lireCv('[]').ok, false)
  assert.equal(lireCv('{"person":{}}').ok, false)
})

test('refuse un fichier d\'une version plus récente', () => {
  assert.equal(importer((cv) => { cv.version = VERSION_ACTUELLE + 1 }).ok, false)
})

test('refuse des listes qui ne sont pas des listes de textes', () => {
  refuse((cv) => { cv.sections.experiences.items[0].bullets = 'une phrase' }, 'bullets')
  refuse((cv) => { cv.sections.experiences.items[0].tags = [1, 2] }, 'tags')
  refuse((cv) => { cv.sections.skills.items[0].values = 'JS' }, 'values')
})

test('refuse un champ texte qui n\'est pas du texte', () => {
  refuse((cv) => { cv.sections.projects.items[0].title = 42 }, 'title')
  refuse((cv) => { cv.sections.languages.items[0].level = {} }, 'level')
  refuse((cv) => { cv.sections.interests.items[0].value = null }, 'value')
  refuse((cv) => { cv.person.email = ['a@b.c'] }, 'person.email')
})

test('refuse un élément sans id, ou avec un id en double', () => {
  refuse((cv) => { delete cv.sections.experiences.items[0].id }, 'items[0].id')
  refuse((cv) => { cv.sections.projects.items[1].id = cv.sections.projects.items[0].id }, 'Identifiant en double')
  refuse((cv) => { cv.person.links.push({ ...cv.person.links[0] }) }, 'Identifiant en double')
})

test('refuse person.links ou person.details mal formés', () => {
  refuse((cv) => { cv.person.links = 'https://exemple.com' }, 'person.links')
  refuse((cv) => { cv.person.details = [1] }, 'person.details')
  refuse((cv) => { cv.person.links[0].url = 5 }, 'url')
})

test('refuse des dates qui ne sont pas AAAA-MM', () => {
  refuse((cv) => { cv.sections.experiences.items[0].start = 'sept 2026' }, 'start')
  refuse((cv) => { cv.sections.education.items[0].end = '2026-13' }, 'end')
})

test('accepte une date vide, une année seule, ou une année-mois', () => {
  const resultat = importer((cv) => {
    cv.sections.education.items[0].start = '2024'
    cv.sections.education.items[0].end = ''
    cv.sections.experiences.items[0].start = '2026-03'
  })
  assert.equal(resultat.ok, true)
})

test('la photo doit être incluse dans le fichier, pas une adresse distante', () => {
  refuse((cv) => { cv.person.photo = 'https://exemple.com/pixel.png' }, 'person.photo')
  refuse((cv) => { cv.person.photo = 'javascript:alert(1)' }, 'person.photo')
  refuse((cv) => { cv.person.photo = 'data:image/svg+xml;base64,AAAA' }, 'person.photo')
  const ok = importer((cv) => { cv.person.photo = 'data:image/png;base64,iVBORw0KGgo=' })
  assert.equal(ok.ok, true)
})

test('la couleur d\'accent doit être une couleur #rrggbb', () => {
  refuse((cv) => { cv.design.accent = 'url(https://exemple.com/x.png)' }, 'design.accent')
  refuse((cv) => { cv.design.accent = 'red' }, 'design.accent')
  assert.equal(importer((cv) => { cv.design.accent = '#A1b2C3' }).ok, true)
})

test('refuse un design.sections mal formé ou avec une clé en double', () => {
  refuse((cv) => { cv.design.sections[0].visible = 'oui' }, 'design.sections')
  refuse((cv) => { cv.design.sections.push({ key: 'summary', visible: true }) }, 'Identifiant en double')
})

test('refuse une section de type inconnu ou un items qui n\'est pas une liste', () => {
  refuse((cv) => { cv.sections.skills.type = 'inconnu' }, 'sections.skills.type')
  refuse((cv) => { cv.sections.skills.items = {} }, 'sections.skills.items')
  refuse((cv) => { cv.sections.summary.content = 3 }, 'sections.summary.content')
})

test('un fichier très abîmé ne renvoie qu\'une dizaine de problèmes, plus un résumé', () => {
  const resultat = importer((cv) => {
    for (const item of cv.sections.experiences.items) delete item.id
    cv.sections.projects.items = Array.from({ length: 30 }, () => ({ title: 1 }))
  })
  assert.equal(resultat.ok, false)
  assert.equal(resultat.erreurs.length, 11)
  assert.match(resultat.erreurs.at(-1), /autres problèmes/)
})

test('refuse une section standard qui n\'a pas son type (le formulaire en dépend)', () => {
  refuse((cv) => { cv.sections.summary.type = 'entries'; cv.sections.summary.items = [] }, 'sections.summary.type')
  refuse((cv) => { cv.sections.skills.type = 'tags' }, 'sections.skills.type')
})

test('une section personnalisée peut avoir n\'importe quel type connu', () => {
  const resultat = importer((cv) => {
    cv.sections['custom-publications'] = { type: 'entries', title: 'Publications', items: [] }
  })
  assert.equal(resultat.ok, true)
})

test('nomDeFichier : sans accents ni espaces', () => {
  assert.equal(nomDeFichier({ person: { name: 'Élodie Ndiaye' } }), 'cv-elodie-ndiaye.json')
  assert.equal(nomDeFichier({ person: { name: '' } }), 'cv.json')
})

test('titreDuPdf : nom proposé pour le PDF, sans extension, sans accents ni espaces', () => {
  assert.equal(titreDuPdf({ person: { name: 'Élodie Ndiaye' } }), 'cv-elodie-ndiaye')
  assert.equal(titreDuPdf({ person: { name: '  Jean-Luc  O\'Neil ' } }), 'cv-jean-luc-o-neil')
  assert.equal(titreDuPdf({ person: { name: '' } }), 'cv')
  assert.equal(titreDuPdf({}), 'cv')
})

test('nomPdfValide : garde un nom normal tel quel, accents compris', () => {
  assert.equal(nomPdfValide('CV Elodie Ndiaye', 'cv'), 'CV Elodie Ndiaye')
  assert.equal(nomPdfValide('CV \u00c9lodie', 'cv'), 'CV \u00c9lodie')
})

test('nomPdfValide : retire les caractères interdits dans un nom de fichier', () => {
  assert.equal(nomPdfValide('cv/2026: "final"?*<>|\\', 'cv'), 'cv2026 final')
  assert.equal(nomPdfValide('cv\u0000\u001f', 'cv'), 'cv')
})

test('nomPdfValide : retire .pdf final, les points de bord et les espaces en trop', () => {
  assert.equal(nomPdfValide('  mon   cv.PDF ', 'cv'), 'mon cv')
  assert.equal(nomPdfValide('..cache..', 'cv'), 'cache')
})

test('nomPdfValide : limite la longueur et utilise le repli si rien ne reste', () => {
  assert.equal(nomPdfValide('a'.repeat(300), 'cv').length, 100)
  assert.equal(nomPdfValide('', 'cv-elodie'), 'cv-elodie')
  assert.equal(nomPdfValide(' /:*? .pdf', 'cv-elodie'), 'cv-elodie')
})
