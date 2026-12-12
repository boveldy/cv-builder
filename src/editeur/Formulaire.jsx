import { fr } from '../textes/fr.js'

/*
  Panneau de saisie, à gauche de l'aperçu.

  Il ne garde aucune donnée à lui : il affiche le CV reçu et, quand
  l'utilisateur tape, il appelle `onChange(chemin, valeur)`. C'est App
  qui change l'objet. Ainsi le formulaire et l'aperçu lisent toujours
  le même objet, et l'édition directe pourra s'y brancher plus tard.
*/

function Champ({ id, libelle, valeur, onChange }) {
  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      <input
        id={id}
        type="text"
        value={valeur ?? ''}
        onChange={(evenement) => onChange(evenement.target.value)}
      />
    </div>
  )
}

function Formulaire({ cv, onChange }) {
  return (
    <aside className="panneau no-print" aria-label={fr.editeur.titrePanneau}>
      <h2>{fr.editeur.infosPersonnelles}</h2>
      <Champ
        id="champ-nom"
        libelle={fr.editeur.nom}
        valeur={cv.person.name}
        onChange={(valeur) => onChange(['person', 'name'], valeur)}
      />
    </aside>
  )
}

export default Formulaire
