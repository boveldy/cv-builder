import { useLayoutEffect, useRef, useState } from 'react'
import { echelleApercu } from '../cv/apercu.js'

/*
  Facteur de réduction de la feuille dans l'aperçu (1 = taille réelle).
  À poser sur l'élément qui contient la feuille : on observe sa largeur utile
  (sans ses marges intérieures), donc l'échelle suit aussi l'ouverture du panneau
  d'export, qui réserve de la place à droite.
  Seul l'affichage à l'écran est réduit (voir `.apercu-echelle` dans App.css) :
  la feuille garde ses 210 mm, donc le PDF et la mesure de dépassement ne changent pas.
*/
export function useEchelleApercu() {
  const ref = useRef(null)
  const [echelle, setEchelle] = useState(1)

  useLayoutEffect(() => {
    const zone = ref.current
    if (!zone) return undefined

    const observateur = new ResizeObserver(([entree]) => {
      setEchelle(echelleApercu(entree.contentRect.width))
    })
    observateur.observe(zone)
    return () => observateur.disconnect()
  }, [])

  return [ref, echelle]
}
