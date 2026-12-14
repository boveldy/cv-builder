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
  // L'exemple est un fichier de version 1 : le premier import le migre, ensuite plus rien ne change.
  const premier = lireCv(ecrireCv(exemple))
  assert.equal(premier.ok, true)
  const second = lireCv(ecrireCv(premier.cv))
  assert.equal(second.ok, true)
  assert.deepEqual(second.cv, premier.cv)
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

// --- Profils (schéma version 2) ---

const profilDeTest = {
  label: 'Stage data',
  overrides: { title: 'Titre du profil', summary: null },
  selection: { projects: ['p1'] },
}

test('migration 1 vers 2 : un profil Principal actif est ajouté, les profils existants sont gardés', () => {
  const resultat = importer((cv) => {
    cv.version = 1
    cv.profiles = { 'stage-data': structuredClone(profilDeTest) }
  })
  assert.equal(resultat.ok, true)
  const { cv } = resultat
  assert.equal(cv.version, VERSION_ACTUELLE)
  assert.equal(cv.meta.activeProfile, 'principal')
  assert.deepEqual(Object.keys(cv.profiles), ['principal', 'stage-data'])
  assert.deepEqual(cv.profiles.principal, {
    label: 'Principal',
    overrides: { title: null, summary: null },
    selection: {},
  })
  assert.deepEqual(cv.profiles['stage-data'], profilDeTest)
})

test('migration 1 vers 2 : sans profils ni meta, il reste un profil Principal actif', () => {
  const resultat = importer((cv) => {
    cv.version = 1
    delete cv.profiles
    delete cv.meta
  })
  assert.equal(resultat.ok, true)
  assert.deepEqual(Object.keys(resultat.cv.profiles), ['principal'])
  assert.equal(resultat.cv.meta.activeProfile, 'principal')
})

test('migration 1 vers 2 : un profil déjà nommé « principal » n\'est pas écrasé', () => {
  const resultat = importer((cv) => {
    cv.version = 1
    cv.profiles = { principal: structuredClone(profilDeTest) }
  })
  assert.equal(resultat.ok, true)
  assert.deepEqual(Object.keys(resultat.cv.profiles), ['principal-2', 'principal'])
  assert.equal(resultat.cv.meta.activeProfile, 'principal-2')
  assert.deepEqual(resultat.cv.profiles.principal, profilDeTest)
})

test('migration 1 vers 2 : un fichier abîmé reste refusé, la migration ne le cache pas', () => {
  refuse((cv) => { cv.version = 1; cv.profiles = 'abc' }, 'profiles')
  refuse((cv) => { cv.version = 1; cv.meta = [] }, 'meta')
})

test('la migration ne modifie pas le fichier lu et le contenu reste identique', () => {
  const avant = structuredClone(exemple)
  const resultat = lireCv(JSON.stringify(exemple))
  assert.deepEqual(exemple, avant)
  assert.deepEqual(resultat.cv.person, exemple.person)
  assert.deepEqual(resultat.cv.sections, exemple.sections)
})

test('version 2 : un CV sans aucun profil reçoit un profil Principal actif', () => {
  const resultat = importer((cv) => {
    cv.version = 2
    cv.profiles = {}
    cv.meta = {}
  })
  assert.equal(resultat.ok, true)
  assert.deepEqual(Object.keys(resultat.cv.profiles), ['principal'])
  assert.equal(resultat.cv.meta.activeProfile, 'principal')
})

test('version 2 : un profil actif introuvable est remplacé par le premier profil', () => {
  const resultat = importer((cv) => {
    cv.version = 2
    cv.profiles = { a: { label: 'A' }, b: { label: 'B' } }
    cv.meta = { activeProfile: 'disparu' }
  })
  assert.equal(resultat.ok, true)
  assert.equal(resultat.cv.meta.activeProfile, 'a')
})

test('version 2 : un profil actif valide est gardé', () => {
  const resultat = importer((cv) => {
    cv.version = 2
    cv.profiles = { a: { label: 'A' }, b: { label: 'B' } }
    cv.meta = { activeProfile: 'b' }
  })
  assert.equal(resultat.ok, true)
  assert.equal(resultat.cv.meta.activeProfile, 'b')
})

test('un id de la sélection qui n\'existe plus ne rend pas le fichier invalide', () => {
  const resultat = importer((cv) => {
    cv.version = 2
    cv.profiles = { a: { label: 'A', selection: { projects: ['supprime'] } } }
    cv.meta = { activeProfile: 'a' }
  })
  assert.equal(resultat.ok, true)
})

test('refuse des profils mal formés', () => {
  const v2 = (cv, profil) => {
    cv.version = 2
    cv.profiles = { a: profil }
    cv.meta = { activeProfile: 'a' }
  }
  refuse((cv) => v2(cv, 'texte'), 'profiles.a')
  refuse((cv) => v2(cv, { label: 3 }), 'profiles.a.label')
  refuse((cv) => v2(cv, { overrides: 'x' }), 'profiles.a.overrides')
  refuse((cv) => v2(cv, { overrides: { title: 5 } }), 'profiles.a.overrides.title')
  refuse((cv) => v2(cv, { overrides: { summary: [] } }), 'profiles.a.overrides.summary')
  refuse((cv) => v2(cv, { selection: [] }), 'profiles.a.selection')
  refuse((cv) => v2(cv, { selection: { projects: 'p1' } }), 'profiles.a.selection.projects')
  refuse((cv) => v2(cv, { selection: { projects: [1] } }), 'profiles.a.selection.projects')
  refuse((cv) => { v2(cv, {}); cv.meta.activeProfile = 3 }, 'meta.activeProfile')
})

test('refuse une clé de profil dangereuse', () => {
  const cv = structuredClone(exemple)
  cv.version = 2
  cv.meta = {}
  cv.profiles = { a: { label: 'A' } } // au moins un profil, pour que la virgule ajoutée ci-dessous soit valide
  // JSON.parse crée bien une propriété nommée « __proto__ » : on passe par le texte.
  const texte = JSON.stringify(cv).replace('"profiles":{', '"profiles":{"__proto__":{"label":"x"},')
  const resultat = lireCv(texte)
  assert.equal(resultat.ok, false)
  assert.ok(resultat.erreurs.some((erreur) => erreur.includes('__proto__')))
})
