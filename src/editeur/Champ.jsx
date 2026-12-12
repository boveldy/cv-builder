/*
  Un champ de saisie avec son libellé.

  Le libellé est relié au champ (htmlFor / id) : un lecteur d'écran
  l'annonce, et cliquer dessus place le curseur dans le champ.
*/
function Champ({ id, libelle, valeur, onChange, type = 'text' }) {
  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      <input
        id={id}
        type={type}
        value={valeur ?? ''}
        onChange={(evenement) => onChange(evenement.target.value)}
      />
    </div>
  )
}

export default Champ
