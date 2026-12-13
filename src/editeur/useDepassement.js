import { useEffect, useState } from 'react'
import { depasseLaFeuille } from '../cv/page.js'

/*
  Vrai quand le contenu du CV dépasse la feuille A4 (élément `.cv-feuille`).
  Il ne connaît pas la mise en page du modèle : il compare la hauteur du contenu
  (scrollHeight) à celle de la feuille (clientHeight).
  Recalculé à chaque modification du CV, et quand les polices sont chargées.
  Utilisé par l'alerte au-dessus de l'aperçu et par les vérifications du panneau d'export.
*/
export function useDepassement(cv) {
  const [depasse, setDepasse] = useState(false)

  useEffect(() => {
    let actif = true

    function verifier() {
      // Dans l'aperçu seulement : les miniatures du choix de modèle portent aussi `.cv-feuille`.
      const feuille = document.querySelector('.zone-apercu .cv-feuille')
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

  return depasse
}
