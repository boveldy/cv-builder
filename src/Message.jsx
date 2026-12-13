import { fr } from './textes/fr.js'

// Message d'information ou d'erreur, fermable.
// `message` : { type: 'succes' | 'erreur', lignes: [...] }
function Message({ message, onFermer }) {
  return (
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
        onClick={onFermer}
      >
        ×
      </button>
    </div>
  )
}

export default Message
