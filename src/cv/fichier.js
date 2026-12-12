import { fr } from '../textes/fr.js'

/*
  Export et import du CV au format JSON.

  Ce fichier ne touche ni à la page ni au navigateur : il transforme du
  texte en CV et un CV en texte. Cela permet de le tester seul, et le
  même code servira à la version en ligne de commande.

  Règles du schéma (docs/SCHEMA_DONNEES.md) appliquées ici :
  - on valide la structure avant d'accepter le fichier ;
  - on migre les anciens fichiers grâce au champ `version` ;
  - on ne supprime jamais ce qu'on ne comprend pas ;
  - on ne traite jamais le fichier comme du code (JSON.parse, jamais eval).
*/

export const VERSION_ACTUELLE = 1
export const TAILLE_MAX = 5 * 1024 * 1024 // 5 Mo, photo en base64 comprise

const TYPES_DE_SECTION = ['text', 'entries', 'groups', 'levels', 'tags']

// Migrations : la clé N sait convertir un fichier de version N en version N+1.
// Il n'y en a pas encore (une seule version existe). Le jour où le schéma
// change, on augmente VERSION_ACTUELLE et on ajoute ici la fonction de passage.
const MIGRATIONS = {
  // 1: (cv) => ({ ...cv, version: 2, /* ... */ }),
}

function estObjet(valeur) {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur)
}

// Renvoie la liste des problèmes de structure (vide = fichier correct).
function verifierStructure(cv) {
  const problemes = []
  const exiger = (condition, nom) => {
    if (!condition) problemes.push(fr.fichier.champ(nom))
  }

  exiger(estObjet(cv.person), 'person')
  exiger(typeof cv.person?.name === 'string', 'person.name')

  exiger(estObjet(cv.sections), 'sections')
  for (const [cle, section] of Object.entries(cv.sections ?? {})) {
    if (!estObjet(section) || !TYPES_DE_SECTION.includes(section.type)) {
      problemes.push(fr.fichier.champ(`sections.${cle}.type`))
    } else if (section.type === 'text') {
      exiger(typeof section.content === 'string', `sections.${cle}.content`)
    } else {
      const bonneListe =
        Array.isArray(section.items) && section.items.every(estObjet)
      exiger(bonneListe, `sections.${cle}.items`)
    }
  }

  exiger(estObjet(cv.design), 'design')
  const reglages = cv.design?.sections
  exiger(
    Array.isArray(reglages) &&
      reglages.every((r) => estObjet(r) && typeof r.key === 'string'),
    'design.sections',
  )

  return problemes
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

  while (cv.version < VERSION_ACTUELLE) {
    cv = MIGRATIONS[cv.version](cv)
  }

  const erreurs = verifierStructure(cv)
  if (erreurs.length > 0) return { ok: false, erreurs }

  // Valeurs par défaut des champs facultatifs. Tout le reste est gardé tel quel,
  // y compris les champs que cet outil ne connaît pas.
  return { ok: true, cv: { meta: {}, profiles: {}, ...cv } }
}

// CV -> texte JSON lisible (indenté), prêt à être enregistré.
export function ecrireCv(cv) {
  return JSON.stringify(cv, null, 2)
}

// Nom du fichier téléchargé : « cv-prenom-nom.json » (sans accents ni espaces).
export function nomDeFichier(cv) {
  const base = (cv.person?.name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base ? `cv-${base}.json` : 'cv.json'
}
