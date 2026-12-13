import { fr } from '../textes/fr.js'
import { useDepassement } from './useDepassement.js'

/*
  Avertit quand le CV dépasse une page A4.
  Commun à tous les modèles : la mesure est faite par `useDepassement`.
*/
function AlertePage({ cv }) {
  const depasse = useDepassement(cv)

  // Le conteneur est toujours là (vide si tout va bien) : c'est ce qui permet
  // aux lecteurs d'écran d'annoncer l'apparition du message.
  return (
    <div className="alerte-zone no-print" role="status">
      {depasse && (
        <div className="alerte-page">
          <strong>{fr.alertePage.titre}</strong>
          <p>{fr.alertePage.aide}</p>
        </div>
      )}
    </div>
  )
}

export default AlertePage
