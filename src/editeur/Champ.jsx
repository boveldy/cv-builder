/*
  Un champ de saisie avec son libellé.

  Le libellé est relié au champ (htmlFor / id) : un lecteur d'écran
  l'annonce, et cliquer dessus place le curseur dans le champ.

  - aide    : (facultatif) phrase d'aide sous le champ, reliée au champ (aria-describedby)
              pour que les lecteurs d'écran la lisent avec le libellé.
  - exemple : (facultatif) exemple grisé dans le champ vide (placeholder). Il disparaît dès
              qu'on tape et ne remplace jamais le libellé.
*/
function Champ({
  id,
  libelle,
  valeur,
  onChange,
  onBlur,
  type = 'text',
  multiline = false,
  aide,
  exemple,
}) {
  const idAide = aide ? `${id}-aide` : undefined
  const commun = {
    id,
    value: valeur ?? '',
    onChange: (evenement) => onChange(evenement.target.value),
    onBlur,
    placeholder: exemple,
    'aria-describedby': idAide,
  }

  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      {multiline ? (
        <textarea {...commun} rows="4" />
      ) : (
        <input {...commun} type={type} />
      )}
      {aide && (
        <p id={idAide} className="champ-aide">
          {aide}
        </p>
      )}
    </div>
  )
}

export default Champ
