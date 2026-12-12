/*
  Un bloc qui s'ouvre et se ferme.

  On utilise la balise HTML <details> : le clavier, les lecteurs d'écran
  et l'état ouvert/fermé fonctionnent sans une ligne de JavaScript.
*/
function Repliable({ titre, ouvert = false, children }) {
  return (
    <details className="repliable" open={ouvert}>
      <summary>{titre}</summary>
      <div className="repliable-contenu">{children}</div>
    </details>
  )
}

export default Repliable
