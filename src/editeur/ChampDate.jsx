import { anneesProposees, composerDate, decomposerDate } from '../cv/dates.js'
import { fr } from '../textes/fr.js'

/*
  Une date en deux listes : année puis mois.

  On n'utilise pas <input type="month"> : Firefox et Safari de bureau ne le
  gèrent pas (il y devient un champ texte libre). Deux listes marchent partout
  et ne laissent passer aucun format invalide.

  Le mois reste grisé tant qu'aucune année n'est choisie. Vider l'année vide la date.
*/

const ANNEE_COURANTE = new Date().getFullYear()
const MOIS = fr.mois.map((nom, i) => ({
  valeur: String(i + 1).padStart(2, '0'),
  nom,
}))

function ChampDate({ id, libelle, valeur, onChange }) {
  const { annee, mois } = decomposerDate(valeur)

  return (
    <fieldset className="champ-date">
      <legend>{libelle}</legend>
      <div className="champ-date-listes">
        <div className="champ">
          <label htmlFor={`${id}-annee`}>{fr.editeur.libelleAnnee}</label>
          <select
            id={`${id}-annee`}
            value={annee}
            onChange={(evenement) =>
              onChange(composerDate(evenement.target.value, mois))
            }
          >
            <option value="">{fr.editeur.aucun}</option>
            {anneesProposees(ANNEE_COURANTE, annee).map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div className="champ">
          <label htmlFor={`${id}-mois`}>{fr.editeur.libelleMois}</label>
          <select
            id={`${id}-mois`}
            value={mois}
            disabled={!annee}
            onChange={(evenement) =>
              onChange(composerDate(annee, evenement.target.value))
            }
          >
            <option value="">{fr.editeur.aucun}</option>
            {MOIS.map(({ valeur: m, nom }) => (
              <option key={m} value={m}>
                {nom}
              </option>
            ))}
          </select>
        </div>
      </div>
    </fieldset>
  )
}

export default ChampDate
