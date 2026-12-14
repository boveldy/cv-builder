import { useEffect, useState } from 'react'
import { profilActif } from '../cv/profils.js'
import { fr } from '../textes/fr.js'
import Champ from './Champ.jsx'
import DialogueConfirmation from './DialogueConfirmation.jsx'
import Repliable from './Repliable.jsx'

/*
  Les versions du CV (les profils) : choisir celle que montrent l'aperçu et le PDF,
  la renommer, la dupliquer ou la supprimer.

  Le formulaire, lui, reste sur le contenu complet. Dans « Projets » et « Compétences »,
  chaque élément a une case « Dans la version … » (voir CaseVersion).

  Supprimer une version ne supprime aucun contenu : seulement le choix de ce qu'elle montre.
  Il reste toujours au moins une version (le bouton est grisé quand il n'y en a qu'une).
*/

const ID_LISTE = 'champ-version'
const ID_NOM = 'champ-nom-version'

function ChoixVersion({ cv, actions }) {
  const textes = fr.editeur.version
  const [aSupprimer, setASupprimer] = useState(false)
  // Où mettre le focus une fois la liste mise à jour : sur le nom après « Dupliquer » (pour le
  // renommer tout de suite), sur la liste après une suppression (le bouton cliqué n'est plus utilisable).
  const [focus, setFocus] = useState(null)

  useEffect(() => {
    if (!focus) return
    const champ = document.getElementById(focus.cible)
    champ?.focus()
    if (focus.cible === ID_NOM) champ?.select()
  }, [focus])

  const profils = Object.entries(cv.profiles ?? {})
  if (profils.length === 0) return null
  const actif = profilActif(cv)
  const nomActif = actif ? actif.profil.label || fr.profils.sansNom : ''
  const derniere = profils.length <= 1

  function dupliquer() {
    actions.dupliquerVersion()
    setFocus({ cible: ID_NOM })
  }

  function supprimer() {
    actions.supprimerVersion()
    setASupprimer(false)
    setFocus({ cible: ID_LISTE })
  }

  return (
    <Repliable titre={textes.titre} ouvert>
      <p className="reglage-aide">{textes.aide}</p>
      <div className="champ">
        <label htmlFor={ID_LISTE}>{textes.libelle}</label>
        <select
          id={ID_LISTE}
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

      {actif && (
        <>
          <Champ
            id={ID_NOM}
            libelle={textes.nom}
            valeur={actif.profil.label}
            onChange={(nom) => actions.changer(['profiles', actif.cle, 'label'], nom)}
          />
          <div className="version-actions">
            <button type="button" className="bouton-secondaire" onClick={dupliquer}>
              {textes.dupliquer}
            </button>
            <button
              type="button"
              className="bouton-supprimer"
              disabled={derniere}
              aria-describedby={derniere ? 'aide-derniere-version' : undefined}
              onClick={() => setASupprimer(true)}
            >
              {textes.supprimer}
            </button>
          </div>
          {derniere && (
            <p id="aide-derniere-version" className="reglage-aide">
              {textes.derniereVersion}
            </p>
          )}
        </>
      )}

      <DialogueConfirmation
        ouvert={aSupprimer}
        message={textes.confirmerSuppression(nomActif)}
        onAnnuler={() => setASupprimer(false)}
        onConfirmer={supprimer}
      />
    </Repliable>
  )
}

export default ChoixVersion
