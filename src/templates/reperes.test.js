import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { contraste, PALETTE } from '../cv/reglages.js'

/*
  Repères de style communs (reperes.css) : ces tests lisent le vrai CSS,
  donc un nouveau modèle est contrôlé sans rien ajouter ici.
*/

const DOSSIER = path.dirname(fileURLToPath(import.meta.url))
const BLANC = '#ffffff'

const lire = (chemin) => fs.readFileSync(chemin, 'utf8')
const sansCommentaires = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')

const reperes = sansCommentaires(lire(path.join(DOSSIER, 'reperes.css')))
const repere = (nom) => {
  const trouve = reperes.match(new RegExp(`--${nom}:\\s*([^;]+);`))
  assert.ok(trouve, `repère --${nom} absent de reperes.css`)
  return trouve[1].trim()
}

// Les fichiers CSS de chaque modèle : un dossier = un modèle.
const cssDesModeles = fs
  .readdirSync(DOSSIER, { withFileTypes: true })
  .filter((entree) => entree.isDirectory())
  .flatMap((dossier) =>
    fs
      .readdirSync(path.join(DOSSIER, dossier.name))
      .filter((fichier) => fichier.endsWith('.css'))
      .map((fichier) => ({
        nom: `${dossier.name}/${fichier}`,
        css: sansCommentaires(lire(path.join(DOSSIER, dossier.name, fichier))),
      })),
  )

test('contraste : blanc sur noir = 21, deux couleurs identiques = 1, sens indifférent', () => {
  assert.ok(Math.abs(contraste('#000000', BLANC) - 21) < 0.01)
  assert.ok(Math.abs(contraste('#1f4e79', '#1f4e79') - 1) < 0.01)
  assert.equal(contraste('#1f4e79', BLANC), contraste(BLANC, '#1f4e79'))
})

test('le texte et le texte atténué sont lisibles sur la feuille blanche', () => {
  for (const nom of ['cv-text', 'cv-muted']) {
    const rapport = contraste(repere(nom), BLANC)
    assert.ok(rapport >= 4.5, `--${nom} : contraste ${rapport.toFixed(2)} sur blanc`)
  }
})

test('chaque couleur de la palette : titres sur blanc et texte sur fond de la couleur', () => {
  const surAccent = repere('cv-on-accent')
  for (const { cle, valeur } of PALETTE) {
    const surBlanc = contraste(valeur, BLANC)
    const surFond = contraste(valeur, surAccent)
    assert.ok(surBlanc >= 4.5, `${cle} : titres ${surBlanc.toFixed(2)} sur blanc`)
    assert.ok(surFond >= 4.5, `${cle} : texte ${surFond.toFixed(2)} sur fond ${valeur}`)
  }
})

test('les tailles de texte communes ne descendent pas sous 9 pt', () => {
  const tailles = [...reperes.matchAll(/--(cv-t-[a-z]+):\s*([\d.]+)pt/g)]
  assert.ok(tailles.length >= 4, 'tailles communes introuvables')
  for (const [, nom, valeur] of tailles) {
    assert.ok(Number(valeur) >= 9, `--${nom} : ${valeur} pt`)
  }
})

test('chaque modèle : texte de 9 pt au moins, aucune couleur écrite en dur', () => {
  assert.ok(cssDesModeles.length >= 3, 'CSS des modèles introuvables')
  for (const { nom, css } of cssDesModeles) {
    for (const [, valeur] of css.matchAll(/font-size:\s*([\d.]+)pt/g)) {
      assert.ok(Number(valeur) >= 9, `${nom} : font-size ${valeur} pt`)
    }
    const couleurs = css.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g)
    assert.equal(couleurs, null, `${nom} : couleur écrite en dur (${couleurs}) : utiliser var(--cv-…)`)
  }
})

test('chaque modèle utilise les repères au lieu de ses propres valeurs', () => {
  for (const { nom, css } of cssDesModeles) {
    assert.ok(css.includes('var(--cv-t-corps)'), `${nom} : taille de texte commune non utilisée`)
    assert.ok(css.includes('var(--cv-espace-entree)') || css.includes('var(--cv-espace-section)'), `${nom} : espacements communs non utilisés`)
  }
})
