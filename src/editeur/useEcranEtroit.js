import { useSyncExternalStore } from 'react'

/*
  Largeur sous laquelle l'éditeur passe en « petit écran » : onglets Formulaire / Aperçu
  et panneau d'export en fenêtre modale. Même valeur que les `max-width: 900px`
  de App.css (le CSS ne peut pas lire une constante JavaScript : à changer aux deux endroits).
*/
const REQUETE = '(max-width: 900px)'

function abonner(rappel) {
  const mesure = window.matchMedia(REQUETE)
  mesure.addEventListener('change', rappel)
  return () => mesure.removeEventListener('change', rappel)
}

/*
  Vrai quand l'écran est étroit (téléphone, petite fenêtre). Se met à jour tout seul
  quand la fenêtre change de taille ou que le téléphone tourne.
*/
export function useEcranEtroit() {
  return useSyncExternalStore(
    abonner,
    () => window.matchMedia(REQUETE).matches,
    () => false,
  )
}
