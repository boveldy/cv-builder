import { fr } from '../textes/fr.js'
import { completerCv, SECTIONS_STANDARD } from './structure.js'
import { VERSION_ACTUELLE } from './version.js'

/*
  Export et import du CV au format JSON.

  Ce fichier ne touche ni à la page ni au navigateur : il transforme du
  texte en CV et un CV en texte. Cela permet de le tester seul, et le
  même code servira à la version en ligne de commande.

  Règles du schéma (docs/SCHEMA_DONNEES.md) appliquées ici :
  - on valide la structure ET le type de chaque champ avant d'accepter le fichier :
    le formulaire et les modèles supposent des textes là où il y a du texte, des listes
    là où il y a des listes, des `id` uniques ;
  - on migre les anciens fichiers grâce au champ `version` ;
  - on ne supprime jamais ce qu'on ne comprend pas ;
  - on ne traite jamais le fichier comme du code (JSON.parse, jamais eval).

  Un champ facultatif peut manquer, mais s'il est présent il doit avoir le bon type.
  Seul l'`id` des éléments de liste est obligatoire.
*/

export { VERSION_ACTUELLE }
export const TAILLE_MAX = 5 * 1024 * 1024 // 5 Mo, photo en base64 comprise

const TYPES_DE_SECTION = ['text', 'entries', 'groups', 'levels', 'tags']

// Formats acceptés. La photo doit être incluse dans le fichier (data:) : une adresse
// distante serait chargée par le navigateur à l'ouverture du fichier. La couleur
// d'accent ne peut pas contenir autre chose qu'une couleur (pas de `url(...)`).
const FORMAT_DATE = /^(\d{4}(-(0[1-9]|1[0-2]))?)?$/ // vide, "2026" ou "2026-09"
const FORMAT_COULEUR = /^#[0-9a-fA-F]{6}$/
const FORMAT_PHOTO = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/

const MAX_PROBLEMES_AFFICHES = 10

// Des clés qui n'ont pas leur place dans un objet venu d'un fichier (voir `modifier.js`).
const CLES_INTERDITES = ['__proto__', 'constructor', 'prototype']

// Migrations : la clé N sait convertir un fichier de version N en version N+1.
// Une migration s'exécute AVANT la validation : le fichier peut être abimé, elle ne doit
// jamais planter ni cacher un problème que la validation doit signaler.
// Une migration est écrite une fois pour toutes : elle ne dépend pas du code qui évolue.
const MIGRATIONS = {
  // 1 -> 2 : tout CV a un profil actif. On ajoute un profil « Principal » (tout le
  // contenu, rien de retiré) en tête de ceux qui existent, et on l'active : le CV s'affiche
  // exactement comme avant. Les profils déjà présents sont gardés tels quels.
  1: (cv) => {
    const profilsCorrects = cv.profiles === undefined || estObjet(cv.profiles)
    const metaCorrecte = cv.meta === undefined || estObjet(cv.meta)
    if (!profilsCorrects || !metaCorrecte) return { ...cv, version: 2 }

    const anciens = cv.profiles ?? {}
    let cle = 'principal'
    for (let i = 2; Object.hasOwn(anciens, cle); i++) cle = `principal-${i}`

    return {
      ...cv,
      version: 2,
      meta: { ...cv.meta, activeProfile: cle },
      profiles: {
        [cle]: {
          label: fr.profils.principal,
          overrides: { title: null, summary: null },
          selection: {},
        },
        ...anciens,
      },
    }
  },
}

// Fait passer un CV de sa version à la version actuelle. Ne valide rien :
// `lireCv` l'appelle avant la validation ; le CV d'exemple du dossier `exemples/` aussi.
export function migrerCv(cv) {
  while (cv.version < VERSION_ACTUELLE) {
    cv = MIGRATIONS[cv.version](cv)
  }
  return cv
}

function estObjet(valeur) {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur)
}

const estTexte = (valeur) => typeof valeur === 'string'
const estListeDeTextes = (valeur) =>
  Array.isArray(valeur) && valeur.every(estTexte)
const estIdValide = (valeur) => typeof valeur === 'string' && valeur !== ''

// Renvoie la liste des problèmes de structure (vide = fichier correct).
function verifierStructure(cv) {
  const problemes = []
  const exiger = (condition, nom) => {
    if (!condition) problemes.push(fr.fichier.champ(nom))
  }

  // Les champs `cles` de `objet`, s'ils existent, doivent être des textes.
  const textes = (objet, nom, cles) => {
    for (const cle of cles) {
      exiger(objet[cle] === undefined || estTexte(objet[cle]), `${nom}.${cle}`)
    }
  }

  // Les éléments d'une liste : chacun a un `id` non vide, unique dans la liste.
  const elements = (liste, nom, verifierElement) => {
    const ids = new Set()
    liste.forEach((element, i) => {
      const ici = `${nom}[${i}]`
      exiger(estIdValide(element.id), `${ici}.id`)
      if (estIdValide(element.id)) {
        if (ids.has(element.id)) problemes.push(fr.fichier.idEnDouble(ici))
        ids.add(element.id)
      }
      exiger(
        element.visible === undefined || typeof element.visible === 'boolean',
        `${ici}.visible`,
      )
      verifierElement(element, ici)
    })
  }

  const elementDeSection = (type, element, ici) => {
    if (type === 'entries') {
      textes(element, ici, ['title', 'subtitle', 'place', 'start', 'end', 'text', 'link'])
      exiger(
        element.current === undefined || typeof element.current === 'boolean',
        `${ici}.current`,
      )
      for (const cle of ['bullets', 'tags']) {
        exiger(
          element[cle] === undefined || estListeDeTextes(element[cle]),
          `${ici}.${cle}`,
        )
      }
      for (const cle of ['start', 'end']) {
        exiger(
          element[cle] === undefined ||
            (estTexte(element[cle]) && FORMAT_DATE.test(element[cle])),
          `${ici}.${cle}`,
        )
      }
    } else if (type === 'groups') {
      textes(element, ici, ['label'])
      exiger(
        element.values === undefined || estListeDeTextes(element.values),
        `${ici}.values`,
      )
    } else if (type === 'levels') {
      textes(element, ici, ['name', 'level'])
    } else if (type === 'tags') {
      textes(element, ici, ['value'])
    }
  }

  // Identité et contact
  exiger(estObjet(cv.person), 'person')
  if (estObjet(cv.person)) {
    const { person } = cv
    exiger(estTexte(person.name), 'person.name')
    textes(person, 'person', ['title', 'email', 'phone', 'location'])
    exiger(
      person.photo === undefined ||
        person.photo === '' ||
        (estTexte(person.photo) && FORMAT_PHOTO.test(person.photo)),
      'person.photo',
    )
    const listes = [
      ['links', ['label', 'url']],
      ['details', ['label', 'value']],
    ]
    for (const [cle, champs] of listes) {
      const liste = person[cle]
      if (liste === undefined) continue
      if (!Array.isArray(liste) || !liste.every(estObjet)) {
        exiger(false, `person.${cle}`)
        continue
      }
      elements(liste, `person.${cle}`, (element, ici) =>
        textes(element, ici, champs),
      )
    }
  }

  // Sections
  exiger(estObjet(cv.sections), 'sections')
  const sections = estObjet(cv.sections) ? cv.sections : {}
  for (const [cle, section] of Object.entries(sections)) {
    const nom = `sections.${cle}`
    if (!estObjet(section) || !TYPES_DE_SECTION.includes(section.type)) {
      problemes.push(fr.fichier.champ(`${nom}.type`))
      continue
    }
    // Le formulaire suppose un type précis pour chaque section standard.
    if (Object.hasOwn(SECTIONS_STANDARD, cle) && section.type !== SECTIONS_STANDARD[cle]) {
      problemes.push(fr.fichier.champ(`${nom}.type`))
      continue
    }
    exiger(
      section.title === undefined ||
        section.title === null ||
        estTexte(section.title),
      `${nom}.title`,
    )
    if (section.type === 'text') {
      exiger(estTexte(section.content), `${nom}.content`)
      continue
    }
    const bonneListe =
      Array.isArray(section.items) && section.items.every(estObjet)
    exiger(bonneListe, `${nom}.items`)
    if (bonneListe) {
      elements(section.items, `${nom}.items`, (element, ici) =>
        elementDeSection(section.type, element, ici),
      )
    }
  }

  // Design
  exiger(estObjet(cv.design), 'design')
  if (estObjet(cv.design)) {
    const { design } = cv
    const reglages = design.sections
    const reglagesValides =
      Array.isArray(reglages) &&
      reglages.every(
        (r) => estObjet(r) && estTexte(r.key) && typeof r.visible === 'boolean',
      )
    exiger(reglagesValides, 'design.sections')
    if (reglagesValides) {
      const cles = reglages.map((r) => r.key)
      if (new Set(cles).size !== cles.length) {
        problemes.push(fr.fichier.idEnDouble('design.sections'))
      }
    }
    exiger(
      design.accent === undefined ||
        (estTexte(design.accent) && FORMAT_COULEUR.test(design.accent)),
      'design.accent',
    )
    exiger(
      design.showPhoto === undefined || typeof design.showPhoto === 'boolean',
      'design.showPhoto',
    )
    textes(design, 'design', ['template', 'font'])
  }

  exiger(cv.meta === undefined || estObjet(cv.meta), 'meta')
  if (estObjet(cv.meta)) textes(cv.meta, 'meta', ['activeProfile'])

  // Profils : on vérifie la forme, pas les références. Un identifiant d'élément qui n'existe plus
  // (supprimé depuis) ou un profil actif introuvable ne rendent pas le fichier invalide :
  // l'un est ignoré à l'affichage, l'autre est remplacé par le premier profil (`completerCv`).
  exiger(cv.profiles === undefined || estObjet(cv.profiles), 'profiles')
  if (estObjet(cv.profiles)) {
    for (const [cle, profil] of Object.entries(cv.profiles)) {
      const nom = `profiles.${cle}`
      if (cle === '' || CLES_INTERDITES.includes(cle) || !estObjet(profil)) {
        problemes.push(fr.fichier.champ(nom))
        continue
      }
      textes(profil, nom, ['label'])
      exiger(
        profil.overrides === undefined || estObjet(profil.overrides),
        `${nom}.overrides`,
      )
      if (estObjet(profil.overrides)) {
        for (const champ of ['title', 'summary']) {
          const valeur = profil.overrides[champ]
          exiger(
            valeur === undefined || valeur === null || estTexte(valeur),
            `${nom}.overrides.${champ}`,
          )
        }
      }
      exiger(
        profil.selection === undefined || estObjet(profil.selection),
        `${nom}.selection`,
      )
      if (estObjet(profil.selection)) {
        for (const [section, ids] of Object.entries(profil.selection)) {
          exiger(estListeDeTextes(ids), `${nom}.selection.${section}`)
        }
      }
    }
  }

  return problemes
}

// Un fichier très abîmé peut produire des centaines de problèmes : on en montre quelques-uns.
function resumer(problemes) {
  if (problemes.length <= MAX_PROBLEMES_AFFICHES) return problemes
  return [
    ...problemes.slice(0, MAX_PROBLEMES_AFFICHES),
    fr.fichier.autresProblemes(problemes.length - MAX_PROBLEMES_AFFICHES),
  ]
}

// Texte JSON -> { ok: true, cv } ou { ok: false, erreurs: [...] }.
export function lireCv(texte) {
  let cv
  try {
    cv = JSON.parse(texte)
  } catch {
    return { ok: false, erreurs: [fr.fichier.illisible] }
  }

  if (!estObjet(cv) || !Number.isInteger(cv.version) || cv.version < 1) {
    return { ok: false, erreurs: [fr.fichier.pasUnCv] }
  }
  if (cv.version > VERSION_ACTUELLE) {
    return { ok: false, erreurs: [fr.fichier.versionInconnue] }
  }

  cv = migrerCv(cv)

  const erreurs = verifierStructure(cv)
  if (erreurs.length > 0) return { ok: false, erreurs: resumer(erreurs) }

  // Valeurs par défaut des champs facultatifs, puis sections standard manquantes.
  // Tout le reste est gardé tel quel, y compris les champs que cet outil ne connaît pas.
  return { ok: true, cv: completerCv({ meta: {}, profiles: {}, ...cv }) }
}

// CV -> texte JSON lisible (indenté), prêt à être enregistré.
export function ecrireCv(cv) {
  return JSON.stringify(cv, null, 2)
}

// Nom de la personne sans accents ni espaces (« Élodie Ndiaye » -> « elodie-ndiaye »), ou '' si le nom est vide.
function nomSimplifie(cv) {
  return (cv.person?.name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Nom du fichier téléchargé : « cv-prenom-nom.json » (sans accents ni espaces).
export function nomDeFichier(cv) {
  const base = nomSimplifie(cv)
  return base ? `cv-${base}.json` : 'cv.json'
}

// Titre de la page pendant l'impression : les navigateurs en font le nom proposé
// pour le PDF, qui devient « cv-prenom-nom.pdf » (le navigateur ajoute .pdf).
export function titreDuPdf(cv) {
  const base = nomSimplifie(cv)
  return base ? `cv-${base}` : 'cv'
}

// Nom de PDF tapé par la personne -> nom utilisable : sans les caractères interdits dans un nom de
// fichier (Windows, macOS, Linux), sans « .pdf » final (le navigateur l'ajoute), limité à 100 caractères.
// Si rien n'est utilisable, on renvoie `repli`.
export function nomPdfValide(saisie, repli) {
  const nom = saisie
    .replace(/[\\/:*?"<>|]|\p{Cc}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 100)
    .trim()
  return nom === '' ? repli : nom
}

// Lit un fichier choisi par la personne (bouton Importer, écran d'accueil).
// Même résultat que `lireCv` : { ok: true, cv } ou { ok: false, erreurs }.
export async function lireFichierCv(fichier) {
  if (fichier.size > TAILLE_MAX) {
    return { ok: false, erreurs: [fr.fichier.tropGros] }
  }
  return lireCv(await fichier.text())
}
