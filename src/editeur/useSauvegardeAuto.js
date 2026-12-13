import { useEffect, useRef, useState } from 'react'
import { enregistrerCv } from '../cv/stockage.js'

// On attend une courte pause dans la saisie avant d'écrire : pas une écriture par touche.
const DELAI_MS = 400

/*
  Enregistre le CV dans le navigateur après chaque modification.
  Ne fait rien tant que le CV n'a pas changé depuis l'ouverture de la page
  (ouvrir l'appli ne doit pas écraser un CV enregistré par l'exemple).
  Renvoie null (rien à dire), 'ok' (enregistré) ou 'echec' (stockage plein,
  absent ou refusé).
*/
export function useSauvegardeAuto(cv) {
  const cvDeDepart = useRef(cv)
  const [etat, setEtat] = useState(null)

  useEffect(() => {
    if (cv === cvDeDepart.current) return

    function ecrire() {
      setEtat(enregistrerCv(cv) ? 'ok' : 'echec')
    }

    const minuteur = setTimeout(ecrire, DELAI_MS)
    // Si l'onglet se ferme pendant l'attente, on écrit tout de suite.
    window.addEventListener('pagehide', ecrire)

    return () => {
      clearTimeout(minuteur)
      window.removeEventListener('pagehide', ecrire)
    }
  }, [cv])

  return etat
}
