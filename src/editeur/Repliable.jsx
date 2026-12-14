/*
  Un bloc qui s'ouvre et se ferme.

  On utilise la balise HTML <details> : le clavier, les lecteurs d'écran
  et l'état ouvert/fermé fonctionnent sans une ligne de JavaScript.

  `repere` : petit texte affiché à droite du titre (ex. « Masquée dans le CV »).
  C'est du texte, pas seulement une couleur : il est lu par les lecteurs d'écran.

  `idResume` : (facultatif) l'`id` de la ligne du titre, pour pouvoir y replacer le focus.
*/
function Repliable({ titre, ouvert = false, repere, idResume, children }) {
  return (
    <details className="repliable" open={ouvert}>
      <summary id={idResume}>
        <span>{titre}</span>
        {repere && <span className="repere">{repere}</span>}
      </summary>
      <div className="repliable-contenu">{children}</div>
    </details>
  )
}

export default Repliable
