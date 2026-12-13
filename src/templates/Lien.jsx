import { lienAffiche, lienSur } from '../cv/contenu.js'

// Un lien cliquable si l'adresse est sûre (http ou https), sinon du texte simple.
// Commun à tous les modèles.
function Lien({ url }) {
  const adresse = lienSur(url)
  return adresse ? (
    <a href={adresse}>{lienAffiche(adresse)}</a>
  ) : (
    <>{url}</>
  )
}

export default Lien
