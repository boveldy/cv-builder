import { useRef, useState } from 'react'
import { reduirePhoto } from '../cv/photo.js'
import { fr } from '../textes/fr.js'

/*
  Choix de la photo : le fichier est recadré et réduit (src/cv/photo.js) puis
  écrit dans le CV (`person.photo`). Rien n'est envoyé nulle part.
  `afficher` est le réglage `design.showPhoto` : il permet de garder la photo
  dans le CV sans l'imprimer.
*/
function ChampPhoto({ photo, afficher, actions }) {
  const textes = fr.editeur.photo
  const champFichier = useRef(null)
  // Clé de l'erreur (`textes.erreurs`) ou null.
  const [erreur, setErreur] = useState(null)

  async function choisir(evenement) {
    const fichier = evenement.target.files[0]
    // On vide le champ pour pouvoir choisir deux fois le même fichier.
    evenement.target.value = ''
    if (!fichier) return

    const resultat = await reduirePhoto(fichier)
    if (resultat.ok) {
      setErreur(null)
      actions.changer(['person', 'photo'], resultat.photo)
      actions.changer(['design', 'showPhoto'], true)
    } else {
      setErreur(resultat.erreur)
    }
  }

  function retirer() {
    setErreur(null)
    actions.changer(['person', 'photo'], '')
  }

  return (
    <div className="champ-photo">
      <h3>{textes.titre}</h3>
      <div className="photo-edition">
        {photo && <img className="photo-apercu" src={photo} alt="" />}
        <div className="photo-actions">
          <button
            type="button"
            className="bouton-secondaire"
            onClick={() => champFichier.current.click()}
          >
            {photo ? textes.changer : textes.choisir}
          </button>
          {photo && (
            <button
              type="button"
              className="bouton-supprimer"
              onClick={retirer}
            >
              {textes.retirer}
            </button>
          )}
        </div>
      </div>
      <input
        ref={champFichier}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={choisir}
        hidden
      />
      {photo && (
        <label className="case-a-cocher">
          <input
            type="checkbox"
            checked={afficher}
            onChange={(evenement) =>
              actions.changer(['design', 'showPhoto'], evenement.target.checked)
            }
          />
          {textes.afficher}
        </label>
      )}
      <p className="photo-aide">{textes.aide}</p>
      {/* Conteneur toujours présent : les lecteurs d'écran annoncent le message quand il apparaît. */}
      <p role="alert" className="photo-erreur">
        {erreur && textes.erreurs[erreur]}
      </p>
    </div>
  )
}

export default ChampPhoto
