/*
  Test PDF automatique de tous les modèles (étape 6 de docs/ETAPES.md).

  Pour chaque modèle × chaque police × chaque CV d'essai (exemple, long, vide, avec photo),
  il ouvre l'éditeur dans Edge ou Chrome sans interface, fabrique le PDF et vérifie :
    - 1 seule page, au format A4 ;
    - texte sélectionnable, et le nom en premier dans l'ordre de lecture ;
    - pour les modèles « ats » : les titres de section dans l'ordre choisi ;
    - rien de coupé quand le CV tient sur la feuille (tous les titres et éléments sont dans le PDF) ;
    - l'alerte « dépasse 1 page » s'affiche exactement quand le contenu dépasse la feuille ;
    - le CV long déclenche toujours l'alerte, le CV vide jamais.
  Un CV d'exemple qui dépasse avec une police large (Verdana, Courier New) n'est pas une erreur :
  c'est un constat, tant que l'alerte s'affiche.

  Usage (depuis outils/verif-pdf, après `npm install`) :
    node verif-pdf.mjs                      tout, après un build de l'application
    node verif-pdf.mjs --sans-build         sans refaire le build
    node verif-pdf.mjs --modele classique   un seul modèle (aussi --police Verdana, --variante long)
    node verif-pdf.mjs --garder             garde tous les PDF et images dans output/
    node verif-pdf.mjs --reference <dist>   compare aussi au rendu d'un autre build (dossier dist) :
                                            même texte, même image de la feuille, pixel pour pixel
                                            (utile après un refactor des modèles)
    node verif-pdf.mjs --navigateur <exe>   Edge ou Chrome ailleurs que dans les dossiers habituels

  Sortie : une ligne par essai, le détail des échecs, un résumé. Code de sortie 1 s'il y a un échec.
  Les PDF et images des essais en échec sont dans outils/verif-pdf/output/ (ignoré par Git).
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer-core'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'
// Vite vient du dépôt (dossier parent) : pas besoin de l'installer ici.
import { build, preview } from 'vite'

const ICI = path.dirname(fileURLToPath(import.meta.url))
const DEPOT = path.resolve(ICI, '..', '..')
const SORTIE = path.join(ICI, 'output')

const args = process.argv.slice(2)
const option = (nom) => {
  const i = args.indexOf(`--${nom}`)
  return i >= 0 ? args[i + 1] : undefined
}
const drapeau = (nom) => args.includes(`--${nom}`)

// Le code de l'application (sans JSX), importé tel quel : les règles ne sont pas recopiées ici.
const importerDepot = (chemin) =>
  import(pathToFileURL(path.join(DEPOT, chemin)).href)
const { MANIFESTES } = await importerDepot('src/templates/manifestes.js')
const { POLICES } = await importerDepot('src/cv/polices.js')
const { AVATAR_EXEMPLE } = await importerDepot('src/cv/avatarExemple.js')
const { elementsVisibles, sectionsAffichees, titreSection } =
  await importerDepot('src/cv/contenu.js')

const exemple = JSON.parse(
  fs.readFileSync(path.join(DEPOT, 'exemples', 'cv-exemple.json'), 'utf8'),
)

// ---------- Les CV d'essai ----------

const VARIANTES = {
  exemple: () => {},
  // Beaucoup trop long pour une page : l'alerte doit toujours s'afficher.
  long: (cv) => {
    cv.sections.experiences.items[0].bullets = Array.from(
      { length: 40 },
      (_, i) =>
        `Réalisation numéro ${i + 1} avec un texte assez long pour prendre de la place`,
    )
  },
  // Aucune section remplie : la feuille ne doit montrer que le nom.
  vide: (cv) => {
    for (const section of Object.values(cv.sections)) {
      if (section.type === 'text') section.content = ''
      else section.items = []
    }
    cv.person.links = []
    cv.person.details = []
  },
  // Seulement pour les modèles qui affichent la photo (manifeste).
  photo: (cv) => {
    cv.person.photo = AVATAR_EXEMPLE
    cv.design.showPhoto = true
  },
}

function construireCv(cle, police, variante) {
  const cv = structuredClone(exemple)
  cv.design.template = cle
  cv.design.font = police
  VARIANTES[variante](cv)
  return cv
}

// ---------- Mesures dans le navigateur ----------

const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function ouvrir(navigateur, adresse, cv) {
  const page = await navigateur.newPage()
  await page.setViewport({ width: 1400, height: 1100 })
  await page.goto(adresse)
  await page.evaluate(
    (json) => localStorage.setItem('cv-builder:cv', json),
    JSON.stringify(cv),
  )
  await page.reload()
  const [continuer] = await page.$$('xpath/.//button[contains(., "Continuer")]')
  if (!continuer) throw new Error("bouton « Continuer » introuvable sur l'accueil")
  await continuer.click()
  await page.waitForSelector('.zone-apercu .cv-feuille')
  await page.evaluate(() => document.fonts.ready)
  await attendre(300)
  return page
}

async function mesurer(navigateur, adresse, cv) {
  const page = await ouvrir(navigateur, adresse, cv)
  try {
    const feuille = await page.$eval('.zone-apercu .cv-feuille', (f) => ({
      classe: f.className,
      contenu: f.scrollHeight,
      hauteur: f.clientHeight,
    }))
    const alerte = await page.$eval(
      '.alerte-zone',
      (e) => e.textContent.trim() !== '',
    )
    const image = Buffer.from(
      await (await page.$('.zone-apercu .cv-feuille')).screenshot(),
    )
    const pdf = Buffer.from(
      await page.pdf({ preferCSSPageSize: true, printBackground: false }),
    )
    return { feuille, alerte, image, pdf }
  } finally {
    await page.close()
  }
}

// ---------- Lecture du PDF ----------

const normaliser = (texte) => texte.replace(/\s+/g, ' ').trim().toLowerCase()

async function lirePdf(octets) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(octets),
    verbosity: 0,
  }).promise
  const page = await doc.getPage(1)
  const { width, height } = page.getViewport({ scale: 1 })
  const contenu = await page.getTextContent()
  const texte = normaliser(contenu.items.map((i) => i.str).join(' '))
  return { pages: doc.numPages, largeur: width, hauteur: height, texte }
}

// Tout ce que le CV doit montrer : titres de section et éléments (de quoi voir si quelque chose est coupé).
function textesAttendus(cv) {
  const liste = []
  for (const { cle, section } of sectionsAffichees(cv)) {
    liste.push(titreSection(cle, section))
    if (section.type === 'text') {
      liste.push(section.content.trim().slice(0, 25))
      continue
    }
    for (const element of elementsVisibles(section)) {
      liste.push(element.title ?? element.label ?? element.name ?? element.value)
    }
  }
  return liste.filter(Boolean)
}

// Les titres de section apparaissent dans l'ordre choisi (modèles à une colonne).
function ordreDesSections(cv, texte) {
  let position = 0
  for (const { cle, section } of sectionsAffichees(cv)) {
    const titre = normaliser(titreSection(cle, section))
    const trouve = texte.indexOf(titre, position)
    if (trouve < 0) return `titre « ${titre} » absent ou dans le désordre`
    position = trouve + titre.length
  }
  return null
}

function comparerImages(a, b) {
  const png1 = PNG.sync.read(a)
  const png2 = PNG.sync.read(b)
  if (png1.width !== png2.width || png1.height !== png2.height) {
    return `taille différente (${png1.width}×${png1.height} contre ${png2.width}×${png2.height})`
  }
  const ecart = pixelmatch(png1.data, png2.data, null, png1.width, png1.height, {
    threshold: 0,
  })
  return ecart > 0 ? `${ecart} pixels différents` : null
}

// ---------- Un essai ----------

const A4 = { largeur: 595.28, hauteur: 841.89, tolerance: 1.5 }

async function essai(navigateur, adresse, adresseRef, cle, police, variante) {
  const cv = construireCv(cle, police, variante)
  const problemes = []
  const constats = []

  const mesure = await mesurer(navigateur, adresse, cv)
  const pdf = await lirePdf(mesure.pdf)
  const depasse = mesure.feuille.contenu - mesure.feuille.hauteur > 3

  if (!mesure.feuille.classe.split(' ').includes(`cv-${cle}`)) {
    problemes.push(`la feuille n'a pas la classe cv-${cle} (${mesure.feuille.classe})`)
  }
  if (pdf.pages !== 1) problemes.push(`${pdf.pages} pages au lieu de 1`)
  if (
    Math.abs(pdf.largeur - A4.largeur) > A4.tolerance ||
    Math.abs(pdf.hauteur - A4.hauteur) > A4.tolerance
  ) {
    problemes.push(`format ${pdf.largeur.toFixed(1)}×${pdf.hauteur.toFixed(1)} pt, pas A4`)
  }
  if (pdf.texte === '') problemes.push('texte non sélectionnable (PDF sans texte)')
  else if (!pdf.texte.startsWith(normaliser(cv.person.name))) {
    problemes.push(`le nom n'est pas en premier dans le texte (début : « ${pdf.texte.slice(0, 40)} »)`)
  }

  if (mesure.alerte !== depasse) {
    problemes.push(
      `alerte ${mesure.alerte ? 'affichée' : 'absente'} alors que le contenu ${depasse ? 'dépasse' : 'tient'} (${mesure.feuille.contenu} px pour ${mesure.feuille.hauteur})`,
    )
  }
  if (variante === 'long' && !depasse) problemes.push('le CV long ne dépasse pas : essai sans valeur')
  if (variante === 'vide' && depasse) problemes.push('le CV vide dépasse la feuille')

  if (depasse && variante !== 'long') {
    constats.push(`dépasse 1 page (${mesure.feuille.contenu} px pour ${mesure.feuille.hauteur}), alerte ${mesure.alerte ? 'affichée' : 'ABSENTE'}`)
  }

  if (!depasse && pdf.texte !== '') {
    const absents = textesAttendus(cv).filter(
      (texte) => !pdf.texte.includes(normaliser(texte)),
    )
    if (absents.length > 0) {
      problemes.push(`absent du PDF : ${absents.slice(0, 4).map((t) => `« ${t} »`).join(', ')}`)
    }
    if (MANIFESTES[cle].ats) {
      const ordre = ordreDesSections(cv, pdf.texte)
      if (ordre) problemes.push(ordre)
    }
  }

  if (adresseRef) {
    const ref = await mesurer(navigateur, adresseRef, cv)
    const refPdf = await lirePdf(ref.pdf)
    if (refPdf.texte !== pdf.texte) problemes.push('texte du PDF différent de la référence')
    const image = comparerImages(mesure.image, ref.image)
    if (image) problemes.push(`image de la feuille différente de la référence : ${image}`)
  }

  if (problemes.length > 0 || drapeau('garder')) {
    fs.mkdirSync(SORTIE, { recursive: true })
    const base = `${cle}-${police.replace(/\s+/g, '')}-${variante}`
    fs.writeFileSync(path.join(SORTIE, `${base}.pdf`), mesure.pdf)
    fs.writeFileSync(path.join(SORTIE, `${base}.png`), mesure.image)
  }
  return { problemes, constats }
}

// ---------- Programme ----------

const EDGE_OU_CHROME = [
  option('navigateur'),
  process.env.NAVIGATEUR,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/microsoft-edge',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)
const executable = EDGE_OU_CHROME.find((chemin) => fs.existsSync(chemin))
if (!executable) {
  console.error('Edge ou Chrome introuvable : indiquer --navigateur <chemin>')
  process.exit(2)
}

if (!drapeau('sans-build')) {
  console.log("Build de l'application...")
  await build({ root: DEPOT, logLevel: 'warn' })
}

const serveurs = []
async function servir(outDir, port) {
  const serveur = await preview({
    root: DEPOT,
    logLevel: 'error',
    build: outDir ? { outDir: path.resolve(outDir) } : {},
    preview: { port, strictPort: true, host: '127.0.0.1', open: false },
  })
  serveurs.push(serveur)
  return `http://127.0.0.1:${port}/`
}
const adresse = await servir(undefined, 4173)
const reference = option('reference')
const adresseRef = reference ? await servir(reference, 4174) : null

const filtreModele = option('modele')
const filtrePolice = option('police')
const filtreVariante = option('variante')

const navigateur = await puppeteer.launch({ executablePath: executable, headless: true })
let total = 0
const echecs = []
const constats = []

try {
  for (const cle of Object.keys(MANIFESTES)) {
    if (filtreModele && cle !== filtreModele) continue
    for (const { cle: police } of POLICES) {
      if (filtrePolice && police !== filtrePolice) continue
      for (const variante of Object.keys(VARIANTES)) {
        if (filtreVariante && variante !== filtreVariante) continue
        if (variante === 'photo' && !MANIFESTES[cle].photo) continue
        total += 1
        const nom = `${cle} · ${police} · ${variante}`
        let resultat
        try {
          resultat = await essai(navigateur, adresse, adresseRef, cle, police, variante)
        } catch (erreur) {
          resultat = { problemes: [`erreur du test : ${erreur.message}`], constats: [] }
        }
        console.log(`${resultat.problemes.length === 0 ? '✔' : '✖'} ${nom}`)
        if (resultat.problemes.length > 0) echecs.push({ nom, problemes: resultat.problemes })
        for (const constat of resultat.constats) constats.push(`${nom} : ${constat}`)
      }
    }
  }
} finally {
  await navigateur.close()
  await Promise.all(serveurs.map((serveur) => serveur.close()))
}

console.log(`\n${total - echecs.length} essais réussis sur ${total}.`)
if (constats.length > 0) {
  console.log(`\nConstats (pas des erreurs, l'alerte a fait son travail) :`)
  for (const constat of constats) console.log(`  - ${constat}`)
}
if (echecs.length > 0) {
  console.log('\nÉchecs :')
  for (const { nom, problemes } of echecs) {
    console.log(`  ✖ ${nom}`)
    for (const probleme of problemes) console.log(`      ${probleme}`)
  }
  console.log(`\nPDF et images des essais en échec : ${SORTIE}`)
  process.exitCode = 1
}
