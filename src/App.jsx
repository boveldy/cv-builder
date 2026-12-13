import { useRef, useState } from 'react'
import cvExemple from '../exemples/cv-exemple.json'
import Moderne from './templates/moderne/Moderne.jsx'
import { ecrireCv, lireCv, nomDeFichier, TAILLE_MAX } from './cv/fichier.js'
import { ajouter, modifier, retirer } from './cv/modifier.js'
import { completerCv } from './cv/structure.js'
import { chargerCv } from './cv/stockage.js'
import Formulaire from './editeur/Formulaire.jsx'
import AlertePage from './editeur/AlertePage.jsx'
import { useSauvegardeAuto } from './editeur/useSauvegardeAuto.js'
import GardeErreur from './GardeErreur.jsx'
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

function App() {
  // Au démarrage : le CV enregistré dans ce navigateur, sinon l'exemple
  // (l'écran d'accueil, plus tard, laissera choisir).
  const [cv, setCv] = useState(() => chargerCv() ?? completerCv(cvExemple))
  const etatSauvegarde = useSauvegardeAuto(cv)
  // { type: 'succes' | 'erreur', lignes: [...] } ou null
  const [message, setMessage] = useState(null)
  const champFichier = useRef(null)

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
  }

  async function importer(evenement) {
    const fichier = evenement.target.files[0]
    // On vide le champ pour pouvoir réimporter le même fichier ensuite.
    evenement.target.value = ''
    if (!fichier) return

    if (fichier.size > TAILLE_MAX) {
      setMessage({ type: 'erreur', lignes: [fr.fichier.tropGros] })
      return
    }

    const resultat = lireCv(await fichier.text())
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
      <header className="barre no-print">
        <div className="titre-barre">
          <strong>{fr.application.nom}</strong>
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
            type="button"
            className="bouton-secondaire"
            onClick={() => champFichier.current.click()}
          >
            {fr.fichier.importer}
          </button>
          <input
            ref={champFichier}
            type="file"
            accept=".json,application/json"
            onChange={importer}
            hidden
          />
          <button
            type="button"
            className="bouton-secondaire"
            onClick={exporter}
          >
            {fr.fichier.exporter}
          </button>
          <button
            type="button"
            className="bouton-principal"
            onClick={() => window.print()}
          >
            {fr.application.telechargerPdf}
          </button>
        </div>
      </header>

      {message && (
        <div
          className={`message message-${message.type} no-print`}
          role={message.type === 'erreur' ? 'alert' : 'status'}
        >
          <ul>
            {message.lignes.map((ligne) => (
              <li key={ligne}>{ligne}</li>
            ))}
          </ul>
          <button
            type="button"
            className="message-fermer"
            aria-label={fr.application.fermerMessage}
            onClick={() => setMessage(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="editeur">
        <GardeErreur surveille={cv}>
          <Formulaire cv={cv} actions={actions} />
        </GardeErreur>
        <main className="zone-apercu">
          <AlertePage cv={cv} />
          <GardeErreur surveille={cv}>
            <Moderne cv={cv} />
          </GardeErreur>
        </main>
      </div>
    </div>
  )
}

export default App
