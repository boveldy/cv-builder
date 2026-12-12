import { fr } from '../textes/fr.js'
import Champ from './Champ.jsx'
import ListeDeChamps from './ListeDeChamps.jsx'
import Repliable from './Repliable.jsx'

/*
  Panneau de saisie, à gauche de l'aperçu.

  Il ne garde aucune donnée à lui : il affiche le CV reçu et, quand
  l'utilisateur tape, il appelle les `actions` (changer, ajouter, retirer).
  C'est App qui remplace l'objet. Ainsi le formulaire et l'aperçu lisent
  toujours le même objet, et l'édition directe pourra s'y brancher plus tard.
*/

function InfosPersonnelles({ person, actions }) {
  const champ = (cle, libelle, type) => (
    <Champ
      id={`champ-${cle}`}
      libelle={libelle}
      type={type}
      valeur={person[cle]}
      onChange={(valeur) => actions.changer(['person', cle], valeur)}
    />
  )

  return (
    <Repliable titre={fr.editeur.infosPersonnelles} ouvert>
      {champ('name', fr.editeur.nom)}
      {champ('title', fr.editeur.titre)}
      {champ('email', fr.editeur.email, 'email')}
      {champ('phone', fr.editeur.telephone, 'tel')}
      {champ('location', fr.editeur.lieu)}

      <ListeDeChamps
        titre={fr.editeur.liens}
        chemin={['person', 'links']}
        elements={person.links}
        champs={[
          { cle: 'label', libelle: fr.editeur.lienNom },
          { cle: 'url', libelle: fr.editeur.lienAdresse },
        ]}
        prefixe="lien"
        libelleAjout={fr.editeur.ajouterLien}
        actions={actions}
      />

      <ListeDeChamps
        titre={fr.editeur.details}
        chemin={['person', 'details']}
        elements={person.details}
        champs={[
          { cle: 'label', libelle: fr.editeur.detailNom },
          { cle: 'value', libelle: fr.editeur.detailValeur },
        ]}
        prefixe="detail"
        libelleAjout={fr.editeur.ajouterDetail}
        actions={actions}
      />
    </Repliable>
  )
}

function Formulaire({ cv, actions }) {
  return (
    <aside className="panneau no-print" aria-label={fr.editeur.titrePanneau}>
      <InfosPersonnelles person={cv.person} actions={actions} />
    </aside>
  )
}

export default Formulaire
