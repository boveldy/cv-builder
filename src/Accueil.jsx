import { useRef, useState } from 'react'
import cvExemple from '../exemples/cv-exemple.json'
import { lireFichierCv } from './cv/fichier.js'
import { chargerCv } from './cv/stockage.js'
import { avecModele, completerCv, cvVide } from './cv/structure.js'
import ChoixModele from './editeur/ChoixModele.jsx'
import DialogueConfirmation from './editeur/DialogueConfirmation.jsx'
import { MODELE_PAR_DEFAUT } from './templates/index.js'
import Message from './Message.jsx'
import { fr } from './textes/fr.js'
import './Accueil.css'

// CV d'exemple complet : les miniatures du choix de modèle sont dessinées avec lui.
const CV_APERCU = completerCv(cvExemple)

/*
  Écran d'accueil : les promesses, puis le choix du point de départ.
  Chaque choix remplit l'objet CV, puis ouvre l'éditeur (`onCommencer(cv)`) :
  l'éditeur ne sait pas d'où viennent les données.
  Tant que le nouveau CV n'est pas modifié, le CV enregistré n'est pas touché ;
  on demande quand même confirmation avant de partir sur un autre CV.
*/
function Accueil({ onCommencer }) {
  // Lu une seule fois à l'ouverture de l'écran.
  const [cvEnregistre] = useState(() => chargerCv())
  // { action } : ce qu'il faudra faire si la personne confirme le remplacement.
  const [aConfirmer, setAConfirmer] = useState(null)
  const [message, setMessage] = useState(null)
  // Modèle d'un CV vide ou de l'exemple ; un CV repris ou importé garde le sien.
  const [modele, setModele] = useState(MODELE_PAR_DEFAUT)
  const champFichier = useRef(null)

  function demander(action) {
    if (cvEnregistre) setAConfirmer({ action })
    else action()
  }

  function ouvrirFichier() {
    champFichier.current.click()
  }

  function choisir(cle) {
    if (cle === 'continuer') onCommencer(cvEnregistre)
    else if (cle === 'zero') {
      demander(() => onCommencer(avecModele(cvVide(), modele)))
    } else if (cle === 'exemple') {
      demander(() => onCommencer(avecModele(CV_APERCU, modele)))
    } else ouvrirFichier()
  }

  async function importer(evenement) {
    const fichier = evenement.target.files[0]
    // On vide le champ pour pouvoir choisir le même fichier une seconde fois.
    evenement.target.value = ''
    if (!fichier) return

    const resultat = await lireFichierCv(fichier)
    if (resultat.ok) {
      setMessage(null)
      demander(() => onCommencer(resultat.cv))
    } else {
      setMessage({ type: 'erreur', lignes: resultat.erreurs })
    }
  }

  const entrees = [
    ...(cvEnregistre
      ? [
          {
            cle: 'continuer',
            titre: fr.accueil.continuer.titre,
            texte: fr.accueil.continuer.texte(cvEnregistre.person.name),
          },
        ]
      : []),
    { cle: 'zero', ...fr.accueil.zero },
    { cle: 'exemple', ...fr.accueil.exemple },
    { cle: 'importer', ...fr.accueil.importer },
  ]

  return (
    <div className="accueil">
      <header className="accueil-barre">{fr.application.nom}</header>

      <section className="accueil-hero">
        <h1>{fr.accueil.titre}</h1>
        <p>{fr.accueil.intro}</p>
        <ul className="accueil-promesses">
          {fr.accueil.promesses.map((promesse) => (
            <li key={promesse}>{promesse}</li>
          ))}
        </ul>
      </section>

      <main className="accueil-contenu">
        {message && (
          <div className="accueil-message">
            <Message message={message} onFermer={() => setMessage(null)} />
          </div>
        )}

        <section className="accueil-modele">
          <ChoixModele
            cv={CV_APERCU}
            valeur={modele}
            nom="modele-accueil"
            onChoisir={setModele}
          />
          <p className="accueil-modele-aide">{fr.modeles.accueilAide}</p>
        </section>

        <ul className="accueil-entrees" aria-label={fr.accueil.parOuCommencer}>
          {entrees.map((entree, index) => (
            <li key={entree.cle}>
              <button
                type="button"
                className="accueil-entree"
                onClick={() => choisir(entree.cle)}
              >
                <span className="accueil-numero" aria-hidden="true">
                  {index + 1}
                </span>
                <strong>{entree.titre}</strong>
                <span className="accueil-texte">{entree.texte}</span>
              </button>
            </li>
          ))}
        </ul>
        <input
          ref={champFichier}
          type="file"
          accept=".json,application/json"
          onChange={importer}
          hidden
        />
      </main>

      <DialogueConfirmation
        ouvert={aConfirmer !== null}
        titre={fr.accueil.remplacerTitre}
        message={fr.accueil.remplacerMessage}
        libelleConfirmer={fr.accueil.remplacer}
        onAnnuler={() => setAConfirmer(null)}
        onConfirmer={() => aConfirmer.action()}
      />
    </div>
  )
}

export default Accueil
