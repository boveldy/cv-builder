import { fr } from '../textes/fr.js'

/*
  Case « Dans la version … » d'un élément (un projet, un groupe de compétences).

  - selection : { nom, coche(id), basculer(id) } fournie par Formulaire (le profil actif)
  - id        : l'`id` de l'élément
  - element   : son nom, pour que les lecteurs d'écran distinguent les cases d'une même liste

  Décocher retire l'élément de cette version seulement : son contenu reste dans le formulaire
  et dans les autres versions.
*/
function CaseVersion({ selection, id, element }) {
  return (
    <label className="case-a-cocher case-version">
      <input
        type="checkbox"
        checked={selection.coche(id)}
        aria-label={fr.editeur.dansLaVersionElement(selection.nom, element)}
        onChange={() => selection.basculer(id)}
      />
      {fr.editeur.dansLaVersion(selection.nom)}
    </label>
  )
}

export default CaseVersion
