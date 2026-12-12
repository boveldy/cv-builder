import { useEffect, useRef } from 'react'
import { fr } from '../textes/fr.js'

function DialogueConfirmation({ ouvert, message, onConfirmer, onAnnuler }) {
  const dialogue = useRef(null)

  useEffect(() => {
    if (ouvert) dialogue.current?.showModal()
    else if (dialogue.current?.open) dialogue.current.close()
  }, [ouvert])

  if (!ouvert) return null

  return (
    <dialog
      ref={dialogue}
      className="dialogue-confirmation"
      aria-labelledby="dialogue-titre"
      onCancel={(evenement) => {
        evenement.preventDefault()
        onAnnuler()
      }}
      onClick={(evenement) => {
        if (evenement.target === dialogue.current) onAnnuler()
      }}
    >
      <h2 id="dialogue-titre">{fr.editeur.titreConfirmation}</h2>
      <p>{message}</p>
      <div className="dialogue-actions">
        <button type="button" className="bouton-secondaire" onClick={onAnnuler}>
          {fr.editeur.annuler}
        </button>
        <button type="button" className="bouton-danger" onClick={onConfirmer}>
          {fr.editeur.supprimer}
        </button>
      </div>
    </dialog>
  )
}

export default DialogueConfirmation
