import { useEffect, useRef, useState } from 'react'

/*
  Après la suppression d'un élément, le bouton qui avait le focus disparaît de
  la page et le focus tombe sur le <body> : un utilisateur au clavier se
  retrouve en haut de la page. On le rend au bouton d'ajout de la même liste.

  Usage : poser `boutonAjout` en `ref` sur le bouton d'ajout, appeler
  `rendreLeFocus()` après avoir retiré l'élément.
*/
export function useFocusAjout() {
  const boutonAjout = useRef(null)
  const [demandes, setDemandes] = useState(0)

  // S'exécute après l'affichage de la liste sans l'élément supprimé.
  useEffect(() => {
    if (demandes > 0) boutonAjout.current?.focus()
  }, [demandes])

  return {
    boutonAjout,
    rendreLeFocus: () => setDemandes((nombre) => nombre + 1),
  }
}
