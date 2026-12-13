import { useEffect, useState } from 'react'
import { depasseLaFeuille } from '../cv/page.js'
import { fr } from '../textes/fr.js'

/*
  Avertit quand le CV dépasse une page A4.
  Commun à tous les modèles : il ne connaît pas leur mise en page, il compare
  seulement la hauteur du contenu (scrollHeight) à celle de la feuille
  (clientHeight) de l'élément `.cv-feuille`.
  Recalculé à chaque modification du CV, et quand les polices sont chargées.
*/
function AlertePage({ cv }) {
  const [depasse, setDepasse] = useState(false)

  useEffect(() => {
    let actif = true

    function verifier() {
      const feuille = document.querySelector('.cv-feuille')
      if (!actif || !feuille) return
      setDepasse(depasseLaFeuille(feuille.scrollHeight, feuille.clientHeight))
    }

    // Après le dessin de la page, une fois les hauteurs connues.
    const image = requestAnimationFrame(verifier)
    document.fonts?.ready.then(verifier)

    return () => {
      actif = false
      cancelAnimationFrame(image)
    }
  }, [cv])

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
