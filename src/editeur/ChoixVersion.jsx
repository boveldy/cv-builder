import { profilActif } from '../cv/profils.js'
import { fr } from '../textes/fr.js'
import Repliable from './Repliable.jsx'

/*
  Choix de la version du CV (le profil actif) : celle que montrent l'aperçu et le PDF.

  Le formulaire, lui, reste sur le contenu complet. Dans « Projets » et « Compétences »,
  chaque élément a une case « Dans la version … » (voir CaseVersion).
  Créer, renommer et supprimer des versions viendra à la case suivante.
*/
function ChoixVersion({ cv, actions }) {
  const textes = fr.editeur.version
  const profils = Object.entries(cv.profiles ?? {})
  if (profils.length === 0) return null
  const actif = profilActif(cv)

  return (
    <Repliable titre={textes.titre} ouvert>
      <p className="reglage-aide">{textes.aide}</p>
      <div className="champ">
        <label htmlFor="champ-version">{textes.libelle}</label>
        <select
          id="champ-version"
          value={actif?.cle ?? ''}
          onChange={(evenement) => actions.choisirVersion(evenement.target.value)}
        >
          {profils.map(([cle, profil]) => (
            <option key={cle} value={cle}>
              {profil.label || fr.profils.sansNom}
            </option>
          ))}
        </select>
      </div>
    </Repliable>
  )
}

export default ChoixVersion
