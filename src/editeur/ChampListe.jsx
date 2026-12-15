import { useState } from 'react'
import { listeDepuisTexte, texteDepuisListe } from '../cv/liste.js'
import Champ from './Champ.jsx'

/*
  Un champ de texte qui édite une liste : « React, SQL » <-> ['React', 'SQL'].

  Pendant la frappe, on garde le texte tel que l'utilisateur le tape (virgules
  et espaces compris) dans un brouillon, et on envoie la liste au CV à chaque
  changement. Quand le champ perd le focus, le brouillon est abandonné : le champ
  se remet à afficher le CV, donc il ne peut jamais rester en désaccord avec lui.
*/
function ChampListe({ id, libelle, valeur, onChange, aide, exemple }) {
  const [brouillon, setBrouillon] = useState(null)

  return (
    <Champ
      id={id}
      libelle={libelle}
      aide={aide}
      exemple={exemple}
      valeur={brouillon ?? texteDepuisListe(valeur)}
      onChange={(texte) => {
        setBrouillon(texte)
        onChange(listeDepuisTexte(texte))
      }}
      onBlur={() => setBrouillon(null)}
    />
  )
}

export default ChampListe
