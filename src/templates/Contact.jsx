import Lien from './Lien.jsx'

// Les lignes de contact (voir `lignesContact` dans briques.js) en liste.
// Commun à tous les modèles : chacun choisit seulement la classe de la liste
// et ce qu'il met autour (titre, section...). Rien si la liste est vide.
function Contact({ lignes, className }) {
  if (lignes.length === 0) return null

  return (
    <ul className={className}>
      {lignes.map((ligne) => (
        <li key={ligne.cle}>
          {ligne.etiquette && `${ligne.etiquette} : `}
          {ligne.lien ? <Lien url={ligne.valeur} /> : ligne.valeur}
        </li>
      ))}
    </ul>
  )
}

export default Contact
