import { useEffect, useRef } from 'react'
import { fr } from '../textes/fr.js'

/*
  Fenêtre de confirmation (balise <dialog>).

  Elle reste toujours dans la page, fermée : le navigateur la cache, et c'est
  lui qui rend le focus à l'élément qui l'avait avant l'ouverture quand on la
  ferme. On ne l'ouvre que si elle ne l'est pas déjà (showModal() sur une
  fenêtre ouverte lève une erreur, ce qui arrive en mode développement
  de React, où les effets s'exécutent deux fois).

  Le remplissage est sur le <div> intérieur : ainsi, un clic dont la cible est
  le <dialog> lui-même ne peut venir que du fond grisé, et seul celui-là ferme.
*/
function DialogueConfirmation({
  ouvert,
  message,
  titre = fr.editeur.titreConfirmation,
  libelleConfirmer = fr.editeur.supprimer,
  onConfirmer,
  onAnnuler,
}) {
  const dialogue = useRef(null)

  useEffect(() => {
    const fenetre = dialogue.current
    if (!fenetre) return
    if (ouvert && !fenetre.open) fenetre.showModal()
    else if (!ouvert && fenetre.open) fenetre.close()
  }, [ouvert])

  return (
    <dialog
      ref={dialogue}
      className="dialogue-confirmation"
      aria-labelledby="dialogue-titre"
      onCancel={(evenement) => {
        // Échap : on laisse l'état décider de la fermeture.
        evenement.preventDefault()
        onAnnuler()
      }}
      onClick={(evenement) => {
        if (evenement.target === dialogue.current) onAnnuler()
      }}
    >
      <div className="dialogue-contenu">
        <h2 id="dialogue-titre">{titre}</h2>
        <p>{message}</p>
        <div className="dialogue-actions">
          <button
            type="button"
            className="bouton-secondaire"
            onClick={onAnnuler}
          >
            {fr.editeur.annuler}
          </button>
          <button type="button" className="bouton-danger" onClick={onConfirmer}>
            {libelleConfirmer}
          </button>
        </div>
      </div>
    </dialog>
  )
}

export default DialogueConfirmation
