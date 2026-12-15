import { useRef, useState } from 'react'
import { cleDuModele, MODELES } from './templates/index.js'
import {
  ecrireCv,
  lireFichierCv,
  nomDeFichier,
  nomPdfValide,
  titreDuPdf,
} from './cv/fichier.js'
import { ajouter, modifier, retirer } from './cv/modifier.js'
import {
  ajouterSectionPerso,
  cleSectionLibre,
  supprimerSectionPerso,
} from './cv/sectionsPerso.js'
import { enregistrerCv } from './cv/stockage.js'
import {
  basculerDansProfil,
  basculerRemplacement,
  choisirProfil,
  cvDuProfil,
  definirRemplacement,
  dupliquerProfil,
  profilActif,
  supprimerProfil,
} from './cv/profils.js'
import Formulaire from './editeur/Formulaire.jsx'
import AlertePage from './editeur/AlertePage.jsx'
import PanneauExport from './editeur/PanneauExport.jsx'
import { useDepassement } from './editeur/useDepassement.js'
import { useEchelleApercu } from './editeur/useEchelleApercu.js'
import { useEcranEtroit } from './editeur/useEcranEtroit.js'
import { useSauvegardeAuto } from './editeur/useSauvegardeAuto.js'
import GardeErreur from './GardeErreur.jsx'
import Message from './Message.jsx'
import { fr } from './textes/fr.js'
import './App.css'

// Enregistre un texte comme fichier : le navigateur le télécharge, rien ne part sur un serveur.
function telecharger(texte, nom) {
  const adresse = URL.createObjectURL(
    new Blob([texte], { type: 'application/json' }),
  )
  const lien = document.createElement('a')
  lien.href = adresse
  lien.download = nom
  lien.click()
  URL.revokeObjectURL(adresse)
}

// Ouvre la fenêtre d'impression. Les navigateurs proposent le titre de la page comme nom du PDF :
// on le règle sur `titre` le temps de l'impression, puis on le remet.
function enregistrerPdf(titre) {
  const ancienTitre = document.title
  document.title = titre
  window.addEventListener(
    'afterprint',
    () => {
      document.title = ancienTitre
    },
    { once: true },
  )
  window.print()
}

// L'éditeur démarre avec le CV choisi sur l'écran d'accueil (`cvDepart`).
function EcranEditeur({ cvDepart, onAccueil }) {
  const [cv, setCv] = useState(cvDepart)
  const etatSauvegarde = useSauvegardeAuto(cv)
  // La feuille A4 est réduite à l'écran quand la zone d'aperçu est trop étroite.
  const [zoneApercu, echelle] = useEchelleApercu()
  // Petit écran : onglets Formulaire / Aperçu, et export en fenêtre modale.
  const etroit = useEcranEtroit()
  const [vue, setVue] = useState('formulaire')
  // L'alerte d'une page est dans l'aperçu : sur l'onglet Formulaire, on la signale sur l'onglet Aperçu.
  const depasse = useDepassement(cv)
  // { type: 'succes' | 'erreur', lignes: [...] } ou null
  const [message, setMessage] = useState(null)
  const [exportOuvert, setExportOuvert] = useState(false)
  // null = on propose le nom construit à partir du nom du CV ; sinon, ce que la personne a tapé.
  const [nomPdfSaisi, setNomPdfSaisi] = useState(null)
  const champFichier = useRef(null)
  const boutonExport = useRef(null)

  const Modele = MODELES[cleDuModele(cv)]
  const nomPdfPropose = titreDuPdf(cv)
  const nomPdf = nomPdfSaisi ?? nomPdfPropose

  // Le dernier changement peut ne pas être encore écrit (pause de 400 ms) : on l'écrit avant de partir.
  function retourAccueil() {
    if (cv !== cvDepart) enregistrerCv(cv)
    onAccueil()
  }

  // Changer d'onglet ouvre l'autre vue en haut de page, pas à l'endroit où on défilait.
  function choisirVue(nouvelle) {
    setVue(nouvelle)
    window.scrollTo(0, 0)
  }

  // À la fermeture du panneau, le focus revient sur le bouton qui l'a ouvert.
  function fermerExport() {
    setExportOuvert(false)
    boutonExport.current?.focus()
  }

  function exporter() {
    telecharger(ecrireCv(cv), nomDeFichier(cv))
  }

  // Le formulaire demande un changement, on remplace le CV par sa copie modifiée.
  const actions = {
    changer: (chemin, valeur) =>
      setCv((actuel) => modifier(actuel, chemin, valeur)),
    ajouter: (chemin, element) =>
      setCv((actuel) => ajouter(actuel, chemin, element)),
    retirer: (chemin, id) => setCv((actuel) => retirer(actuel, chemin, id)),
    // Crée une section libre (renvoie sa clé) ou en supprime une avec tout son contenu.
    ajouterSection: (titre, type) => {
      const cle = cleSectionLibre(cv.sections, titre)
      setCv((actuel) => ajouterSectionPerso(actuel, titre, type, cle))
      return cle
    },
    supprimerSection: (cle) => setCv((actuel) => supprimerSectionPerso(actuel, cle)),
    // Version (profil) affichée dans l'aperçu et le PDF.
    choisirVersion: (cle) => setCv((actuel) => choisirProfil(actuel, cle)),
    // Duplique la version affichée (le double devient la version affichée) ou la supprime.
    dupliquerVersion: () =>
      setCv((actuel) => {
        const actif = profilActif(actuel)
        return actif
          ? dupliquerProfil(
              actuel,
              actif.cle,
              fr.profils.copie(actif.profil.label || fr.profils.sansNom),
            )
          : actuel
      }),
    supprimerVersion: () =>
      setCv((actuel) => {
        const actif = profilActif(actuel)
        return actif ? supprimerProfil(actuel, actif.cle) : actuel
      }),
    // Titre ou résumé propre à la version affichée : l'activer ou le désactiver, puis en changer le texte.
    basculerRemplacement: (champ) =>
      setCv((actuel) => {
        const actif = profilActif(actuel)
        return actif ? basculerRemplacement(actuel, actif.cle, champ) : actuel
      }),
    changerRemplacement: (champ, valeur) =>
      setCv((actuel) => {
        const actif = profilActif(actuel)
        return actif ? definirRemplacement(actuel, actif.cle, champ, valeur) : actuel
      }),
    // Coche ou décoche un élément (projet, groupe de compétences) pour la version affichée.
    basculerElement: (cleSection, id) =>
      setCv((actuel) => {
        const actif = profilActif(actuel)
        return actif
          ? basculerDansProfil(actuel, actif.cle, cleSection, id)
          : actuel
      }),
  }

  async function importer(evenement) {
    const fichier = evenement.target.files[0]
    // On vide le champ pour pouvoir réimporter le même fichier ensuite.
    evenement.target.value = ''
    if (!fichier) return

    const resultat = await lireFichierCv(fichier)
    if (resultat.ok) {
      setCv(resultat.cv)
      setMessage({ type: 'succes', lignes: [fr.fichier.importeOk] })
    } else {
      // Le CV affiché ne change pas : un mauvais fichier ne détruit rien.
      setMessage({ type: 'erreur', lignes: resultat.erreurs })
    }
  }

  return (
    <div className="espace">
      <h1 className="visuellement-cache">{fr.editeur.titreEcran}</h1>
      <header className="barre no-print">
        <div className="titre-barre">
          <button
            type="button"
            className="bouton-titre"
            aria-label={`${fr.application.nom} : ${fr.accueil.retour}`}
            onClick={retourAccueil}
          >
            {fr.application.nom}
          </button>
          {/* Conteneur toujours présent : les lecteurs d'écran annoncent le changement de texte. */}
          <span
            role="status"
            className={`etat-sauvegarde etat-${etatSauvegarde ?? 'aucun'}`}
          >
            {etatSauvegarde && fr.sauvegarde[etatSauvegarde]}
          </span>
        </div>
        <div className="actions">
          <button
            ref={boutonExport}
            type="button"
            className="bouton-principal"
            aria-expanded={exportOuvert}
            aria-controls={exportOuvert ? 'panneau-export' : undefined}
            onClick={() =>
              exportOuvert ? fermerExport() : setExportOuvert(true)
            }
          >
            {fr.export.ouvrir}
          </button>
          <input
            ref={champFichier}
            type="file"
            accept=".json,application/json"
            onChange={importer}
            hidden
          />
        </div>
      </header>

      {message && <Message message={message} onFermer={() => setMessage(null)} />}

      {/* Visible seulement sur petit écran (CSS) : deux boutons, un seul état `vue`. */}
      <div
        role="group"
        aria-label={fr.editeur.vues.groupe}
        className="onglets-vue no-print"
      >
        <button
          type="button"
          aria-pressed={vue === 'formulaire'}
          onClick={() => choisirVue('formulaire')}
        >
          {fr.editeur.vues.formulaire}
        </button>
        <button
          type="button"
          aria-pressed={vue === 'apercu'}
          onClick={() => choisirVue('apercu')}
        >
          {fr.editeur.vues.apercu}
          {depasse && <span className="repere">{fr.editeur.vues.apercuDepasse}</span>}
        </button>
      </div>

      <div
        className={`editeur editeur-vue-${vue}${exportOuvert ? ' editeur-avec-export' : ''}`}
      >
        <GardeErreur surveille={cv}>
          <Formulaire cv={cv} actions={actions} />
        </GardeErreur>
        <main
          ref={zoneApercu}
          className="zone-apercu"
          style={{ '--echelle': echelle }}
        >
          <AlertePage cv={cv} />
          <GardeErreur surveille={cv}>
            <div className="apercu-cadre">
              <div className="apercu-echelle">
                <Modele cv={cvDuProfil(cv)} />
              </div>
            </div>
          </GardeErreur>
        </main>
      </div>

      {exportOuvert && (
        <PanneauExport
          cv={cv}
          nomPdf={nomPdf}
          onNomPdf={setNomPdfSaisi}
          onPdf={() => enregistrerPdf(nomPdfValide(nomPdf, nomPdfPropose))}
          onExporterJson={exporter}
          onImporter={() => champFichier.current.click()}
          onFermer={fermerExport}
          modale={etroit}
        />
      )}
    </div>
  )
}

export default EcranEditeur
