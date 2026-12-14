import assert from 'node:assert/strict'
import test from 'node:test'
import { sectionsAffichees } from './contenu.js'
import {
  aUnRemplacement,
  basculerDansProfil,
  basculerRemplacement,
  choisirProfil,
  cleLibre,
  cvDuProfil,
  definirRemplacement,
  dupliquerProfil,
  estDansProfil,
  profilActif,
  supprimerProfil,
} from './profils.js'

// Un CV court avec deux profils : « tout » (Principal) et « data » (sélection et titre propres).
function cvDeTest() {
  return {
    version: 2,
    meta: { activeProfile: 'principal' },
    person: { name: 'Test', title: 'Titre de base' },
    sections: {
      summary: { type: 'text', title: null, content: 'Résumé de base' },
      projects: {
        type: 'entries',
        title: null,
        items: [
          { id: 'p1', visible: true, title: 'Projet un' },
          { id: 'p2', visible: true, title: 'Projet deux' },
          { id: 'p3', visible: false, title: 'Projet trois (masqué)' },
        ],
      },
      skills: {
        type: 'groups',
        title: null,
        items: [
          { id: 's1', visible: true, label: 'Langages', values: ['JS'] },
          { id: 's2', visible: true, label: 'Outils', values: ['Git'] },
        ],
      },
    },
    profiles: {
      principal: { label: 'Principal', overrides: { title: null, summary: null }, selection: {} },
      data: {
        label: 'Data',
        overrides: { title: 'Titre data', summary: 'Résumé data' },
        selection: { projects: ['p2', 'p3', 'disparu'], skills: ['s1'] },
      },
    },
    design: {
      template: 'moderne',
      sections: [
        { key: 'summary', visible: true },
        { key: 'projects', visible: true },
        { key: 'skills', visible: true },
      ],
    },
  }
}

const idsDe = (cv, cle) => cv.sections[cle].items.map((element) => element.id)

test('profilActif : renvoie le profil désigné par meta.activeProfile', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  assert.equal(profilActif(cv).cle, 'data')
  assert.equal(profilActif(cv).profil.label, 'Data')
})

test('profilActif : rien si le profil est introuvable, absent ou dangereux', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'disparu'
  assert.equal(profilActif(cv), null)
  cv.meta.activeProfile = 'constructor'
  assert.equal(profilActif(cv), null)
  delete cv.meta
  assert.equal(profilActif(cv), null)
})

test('le profil Principal montre tout, comme sans profil', () => {
  const cv = cvDeTest()
  const affiche = cvDuProfil(cv)
  assert.deepEqual(affiche.person, cv.person)
  assert.deepEqual(affiche.sections, cv.sections)
})

test('un CV sans profil actif est renvoyé tel quel', () => {
  const cv = cvDeTest()
  delete cv.meta
  assert.equal(cvDuProfil(cv), cv)
})

test('le profil remplace le titre et le résumé', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const affiche = cvDuProfil(cv)
  assert.equal(affiche.person.title, 'Titre data')
  assert.equal(affiche.sections.summary.content, 'Résumé data')
  assert.equal(affiche.person.name, 'Test')
})

test('la sélection limite les éléments, ignore les id disparus et garde l\'ordre du contenu', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const affiche = cvDuProfil(cv)
  assert.deepEqual(idsDe(affiche, 'projects'), ['p2', 'p3'])
  assert.deepEqual(idsDe(affiche, 'skills'), ['s1'])
})

test('une section absente de la sélection garde tous ses éléments', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  delete cv.profiles.data.selection.skills
  assert.deepEqual(idsDe(cvDuProfil(cv), 'skills'), ['s1', 's2'])
})

test('la sélection ne force pas l\'affichage : un élément masqué reste masqué', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const projets = sectionsAffichees(cvDuProfil(cv)).find(({ cle }) => cle === 'projects')
  assert.deepEqual(
    projets.section.items.filter((e) => e.visible).map((e) => e.id),
    ['p2'],
  )
})

test('une sélection vide vide la section : elle disparaît de l\'affichage', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  cv.profiles.data.selection.skills = []
  const cles = sectionsAffichees(cvDuProfil(cv)).map(({ cle }) => cle)
  assert.ok(!cles.includes('skills'))
})

test('cvDuProfil ne modifie jamais le CV d\'origine', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  const avant = structuredClone(cv)
  cvDuProfil(cv)
  assert.deepEqual(cv, avant)
})

test('estDansProfil : sans liste pour la section tout est dans le profil, sinon seulement la liste', () => {
  const cv = cvDeTest()
  assert.equal(estDansProfil(cv.profiles.principal, 'projects', 'p1'), true)
  assert.equal(estDansProfil(cv.profiles.data, 'projects', 'p1'), false)
  assert.equal(estDansProfil(cv.profiles.data, 'projects', 'p2'), true)
  assert.equal(estDansProfil(cv.profiles.data, 'interests', 'x'), true)
  assert.equal(estDansProfil(undefined, 'projects', 'p1'), true)
  assert.equal(estDansProfil(cv.profiles.data, 'constructor', 'p1'), true)
})

test('décocher dans un profil sans liste crée la liste de tous les autres éléments, dans l\'ordre', () => {
  const cv = cvDeTest()
  const suite = basculerDansProfil(cv, 'principal', 'projects', 'p2')
  assert.deepEqual(suite.profiles.principal.selection.projects, ['p1', 'p3'])
})

test('recocher le dernier élément retire la liste : la section revient à « tout montrer »', () => {
  const cv = cvDeTest()
  const decoche = basculerDansProfil(cv, 'principal', 'projects', 'p2')
  const recoche = basculerDansProfil(decoche, 'principal', 'projects', 'p2')
  assert.deepEqual(recoche.profiles.principal.selection, {})
})

test('cocher un élément ajoute son id à la liste et laisse tomber les id disparus', () => {
  const cv = cvDeTest()
  const suite = basculerDansProfil(cv, 'data', 'skills', 's2')
  assert.deepEqual(suite.profiles.data.selection, { projects: ['p2', 'p3', 'disparu'] })
  const projets = basculerDansProfil(cv, 'data', 'projects', 'p1')
  assert.deepEqual(projets.profiles.data.selection, { skills: ['s1'] })
})

test('décocher le dernier élément coché vide la liste : la section n\'est pas affichée', () => {
  const cv = cvDeTest()
  const suite = basculerDansProfil(cv, 'data', 'skills', 's1')
  assert.deepEqual(suite.profiles.data.selection.skills, [])
  suite.meta.activeProfile = 'data'
  const cles = sectionsAffichees(cvDuProfil(suite)).map(({ cle }) => cle)
  assert.ok(!cles.includes('skills'))
})

test('basculerDansProfil ne touche ni l\'original ni les autres profils', () => {
  const cv = cvDeTest()
  const avant = structuredClone(cv)
  const suite = basculerDansProfil(cv, 'data', 'projects', 'p1')
  assert.deepEqual(cv, avant)
  assert.equal(suite.profiles.principal, cv.profiles.principal)
  assert.equal(suite.sections, cv.sections)
})

test('basculerDansProfil : profil, section ou élément inconnus ne changent rien', () => {
  const cv = cvDeTest()
  assert.equal(basculerDansProfil(cv, 'disparu', 'projects', 'p1'), cv)
  assert.equal(basculerDansProfil(cv, 'principal', 'inconnue', 'p1'), cv)
  assert.equal(basculerDansProfil(cv, 'principal', 'projects', 'disparu'), cv)
  assert.equal(basculerDansProfil(cv, 'principal', 'summary', 'p1'), cv)
  assert.equal(basculerDansProfil(cv, 'principal', '__proto__', 'p1'), cv)
  assert.equal(basculerDansProfil(cv, 'constructor', 'projects', 'p1'), cv)
})

test('la sélection faite par basculerDansProfil se retrouve dans cvDuProfil', () => {
  const cv = basculerDansProfil(cvDeTest(), 'principal', 'projects', 'p1')
  assert.deepEqual(idsDe(cvDuProfil(cv), 'projects'), ['p2', 'p3'])
})

test('choisirProfil change le profil actif, une clé inconnue ou dangereuse ne change rien', () => {
  const cv = cvDeTest()
  const suite = choisirProfil(cv, 'data')
  assert.equal(suite.meta.activeProfile, 'data')
  assert.equal(cv.meta.activeProfile, 'principal')
  assert.equal(choisirProfil(cv, 'disparu'), cv)
  assert.equal(choisirProfil(cv, 'constructor'), cv)
})

test('cleLibre : minuscules, sans accent, tirets, et une clé jamais déjà prise', () => {
  assert.equal(cleLibre({}, 'Stage Data'), 'stage-data')
  assert.equal(cleLibre({}, ' Développeur, été ! '), 'developpeur-ete')
  assert.equal(cleLibre({ principal: {} }, 'Principal'), 'principal-2')
  assert.equal(cleLibre({ principal: {}, 'principal-2': {} }, 'Principal'), 'principal-3')
})

test('cleLibre : nom vide, chiffres seuls ou clé dangereuse', () => {
  assert.equal(cleLibre({}, ''), 'version')
  assert.equal(cleLibre({}, '!!!'), 'version')
  assert.equal(cleLibre({}, '2024'), 'version-2024')
  assert.equal(cleLibre({}, 'constructor'), 'constructor-2')
  assert.equal(cleLibre({}, '__proto__'), 'proto')
  assert.equal(cleLibre({}, 'x'.repeat(80)).length, 40)
})

test('dupliquerProfil : le double est copié, ajouté à la fin et devient actif', () => {
  const cv = cvDeTest()
  const suite = dupliquerProfil(cv, 'data', 'Data (copie)')
  assert.deepEqual(Object.keys(suite.profiles), ['principal', 'data', 'data-copie'])
  assert.equal(suite.meta.activeProfile, 'data-copie')
  assert.equal(suite.profiles['data-copie'].label, 'Data (copie)')
  assert.deepEqual(suite.profiles['data-copie'].overrides, cv.profiles.data.overrides)
  assert.deepEqual(suite.profiles['data-copie'].selection, cv.profiles.data.selection)
})

test('dupliquerProfil : le double ne partage rien avec l\'original', () => {
  const cv = cvDeTest()
  const avant = structuredClone(cv)
  const suite = dupliquerProfil(cv, 'data', 'Autre')
  assert.deepEqual(cv, avant)
  assert.notEqual(suite.profiles.autre.selection, cv.profiles.data.selection)
  assert.notEqual(suite.profiles.autre.selection.projects, cv.profiles.data.selection.projects)
  const modifie = basculerDansProfil(suite, 'autre', 'projects', 'p1')
  assert.deepEqual(modifie.profiles.data.selection, cv.profiles.data.selection)
})

test('dupliquerProfil : un profil inconnu ou dangereux ne change rien', () => {
  const cv = cvDeTest()
  assert.equal(dupliquerProfil(cv, 'disparu', 'X'), cv)
  assert.equal(dupliquerProfil(cv, 'constructor', 'X'), cv)
})

test('supprimerProfil : retire le profil, le contenu du CV ne change pas', () => {
  const cv = cvDeTest()
  const avant = structuredClone(cv)
  const suite = supprimerProfil(cv, 'data')
  assert.deepEqual(Object.keys(suite.profiles), ['principal'])
  assert.equal(suite.sections, cv.sections)
  assert.deepEqual(cv, avant)
})

test('supprimerProfil : le profil actif supprimé laisse la place à son voisin', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  assert.equal(supprimerProfil(cv, 'data').meta.activeProfile, 'principal')
  cv.meta.activeProfile = 'principal'
  assert.equal(supprimerProfil(cv, 'principal').meta.activeProfile, 'data')
})

test('supprimerProfil : supprimer un autre profil garde le profil actif', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'principal'
  assert.equal(supprimerProfil(cv, 'data').meta.activeProfile, 'principal')
})

test('supprimerProfil : jamais le dernier profil, ni un profil inconnu', () => {
  const cv = cvDeTest()
  const seul = supprimerProfil(cv, 'data')
  assert.equal(supprimerProfil(seul, 'principal'), seul)
  assert.equal(supprimerProfil(cv, 'disparu'), cv)
  assert.equal(supprimerProfil(cv, 'constructor'), cv)
})

test('aUnRemplacement : vrai seulement pour un texte, faux pour null ou absent', () => {
  const cv = cvDeTest()
  assert.equal(aUnRemplacement(cv.profiles.principal, 'title'), false)
  assert.equal(aUnRemplacement(cv.profiles.data, 'title'), true)
  assert.equal(aUnRemplacement({ label: 'x' }, 'summary'), false)
  assert.equal(aUnRemplacement(undefined, 'summary'), false)
})

test('definirRemplacement : change le titre du profil, jamais le contenu du CV', () => {
  const cv = cvDeTest()
  const copie = structuredClone(cv)
  const suite = definirRemplacement(cv, 'principal', 'title', 'Autre titre')
  assert.equal(suite.profiles.principal.overrides.title, 'Autre titre')
  assert.equal(suite.profiles.principal.overrides.summary, null)
  assert.equal(suite.person.title, 'Titre de base')
  assert.deepEqual(cv, copie)
  suite.meta.activeProfile = 'principal'
  assert.equal(cvDuProfil(suite).person.title, 'Autre titre')
})

test('definirRemplacement : repart de zéro si le profil n\'a pas d\'overrides', () => {
  const cv = cvDeTest()
  delete cv.profiles.principal.overrides
  const suite = definirRemplacement(cv, 'principal', 'summary', 'Résumé propre')
  assert.deepEqual(suite.profiles.principal.overrides, { title: null, summary: 'Résumé propre' })
})

test('definirRemplacement : null rend le texte du CV ; entrées invalides sans effet', () => {
  const cv = cvDeTest()
  assert.equal(definirRemplacement(cv, 'data', 'title', null).profiles.data.overrides.title, null)
  assert.equal(definirRemplacement(cv, 'disparu', 'title', 'x'), cv)
  assert.equal(definirRemplacement(cv, 'constructor', 'title', 'x'), cv)
  assert.equal(definirRemplacement(cv, 'data', 'name', 'x'), cv)
  assert.equal(definirRemplacement(cv, 'data', 'title', 42), cv)
})

test('basculerRemplacement : cocher part du texte du CV, décocher y revient', () => {
  const cv = cvDeTest()
  const coche = basculerRemplacement(cv, 'principal', 'title')
  assert.equal(coche.profiles.principal.overrides.title, 'Titre de base')
  const resume = basculerRemplacement(coche, 'principal', 'summary')
  assert.equal(resume.profiles.principal.overrides.summary, 'Résumé de base')
  const decoche = basculerRemplacement(resume, 'principal', 'title')
  assert.equal(decoche.profiles.principal.overrides.title, null)
  assert.equal(decoche.profiles.principal.overrides.summary, 'Résumé de base')
  assert.equal(basculerRemplacement(cv, 'disparu', 'title'), cv)
})

test('une section de type texte ou une clé inconnue dans la sélection ne plante pas', () => {
  const cv = cvDeTest()
  cv.meta.activeProfile = 'data'
  cv.profiles.data.selection = { summary: ['x'], inconnue: ['y'], constructor: ['z'] }
  const affiche = cvDuProfil(cv)
  assert.equal(affiche.sections.summary.type, 'text')
  assert.deepEqual(idsDe(affiche, 'projects'), ['p1', 'p2', 'p3'])
})
