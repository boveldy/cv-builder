import { useState } from 'react'
import { TYPES_PERSO } from '../cv/sectionsPerso.js'
import { fr } from '../textes/fr.js'
import Champ from './Champ.jsx'
import Repliable from './Repliable.jsx'

/*
  Créer une section à soi (« Publications », « Bénévolat »...) : on choisit son nom et le type de
  contenu. Elle est ajoutée à la fin du CV, vide ; elle se règle ensuite comme les autres
  dans « Réglages du CV » (affichage et ordre).

  - onAjoutee(cle) : appelée avec la clé de la nouvelle section (pour l'ouvrir et y mettre le focus)
*/

// Le focus revient sur cette ligne après la suppression d'une section (voir Formulaire.jsx).
const ID_RESUME_AJOUT = 'resume-ajout-section'

function AjoutSection({ actions, onAjoutee }) {
  const textes = fr.editeur.sectionsPerso
  const [nom, setNom] = useState('')
  const [type, setType] = useState(TYPES_PERSO[0])
  const pret = nom.trim() !== ''

  function ajouter(evenement) {
    evenement.preventDefault()
    if (!pret) return
    const cle = actions.ajouterSection(nom, type)
    setNom('')
    onAjoutee(cle)
  }

  return (
    <Repliable titre={textes.titre} idResume={ID_RESUME_AJOUT}>
      <form onSubmit={ajouter}>
        <p className="reglage-aide">{textes.aide}</p>
        <Champ
          id="champ-nom-section"
          libelle={textes.nomDeLaSection}
          valeur={nom}
          exemple={textes.exemple}
          onChange={setNom}
        />
        <div className="champ">
          <label htmlFor="champ-type-section">{textes.type}</label>
          <select
            id="champ-type-section"
            value={type}
            onChange={(evenement) => setType(evenement.target.value)}
          >
            {TYPES_PERSO.map((cle) => (
              <option key={cle} value={cle}>
                {textes.types[cle]}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="bouton-secondaire" disabled={!pret}>
          {textes.ajouter}
        </button>
      </form>
    </Repliable>
  )
}

export default AjoutSection
