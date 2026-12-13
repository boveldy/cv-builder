import { MODELES } from '../templates/index.js'
import { fr } from '../textes/fr.js'
import './ChoixModele.css'

/*
  Choix du modèle : une carte par modèle, avec une miniature du CV dessinée
  par le vrai modèle (le même composant que l'aperçu, réduit par CSS).

  Sert sur l'écran d'accueil. `cvPour(cle)` donne le CV à dessiner dans la
  miniature du modèle `cle` (le CV d'exemple, avec ou sans photo selon le modèle).
  Il ne garde rien : `valeur` vient du parent, `onChoisir(cle)` demande le changement.
  `nom` : nom du groupe de boutons radio, unique par endroit où il est utilisé.

  Les miniatures sont masquées aux lecteurs d'écran et au clavier (`inert`) : le choix
  se fait avec les boutons radio, qui portent le nom et la description du modèle.
*/
function ChoixModele({ cvPour, valeur, onChoisir, nom }) {
  return (
    <fieldset className="choix-modele">
      <legend>{fr.modeles.titre}</legend>
      <div className="modeles">
        {Object.entries(MODELES).map(([cle, Modele]) => (
          <div
            key={cle}
            className={`modele-carte${valeur === cle ? ' modele-choisi' : ''}`}
          >
            {/* Un clic sur la miniature choisit le modèle (confort à la souris). */}
            <div
              className="modele-miniature"
              aria-hidden="true"
              onClick={() => onChoisir(cle)}
            >
              <div className="modele-echelle" inert>
                <Modele cv={cvPour(cle)} />
              </div>
            </div>
            <div className="modele-choix">
              <input
                type="radio"
                id={`${nom}-${cle}`}
                name={nom}
                checked={valeur === cle}
                aria-describedby={`${nom}-${cle}-description`}
                onChange={() => onChoisir(cle)}
              />
              <label htmlFor={`${nom}-${cle}`}>{fr.modeles[cle].nom}</label>
            </div>
            <p id={`${nom}-${cle}-description`} className="modele-description">
              {fr.modeles[cle].description}
            </p>
          </div>
        ))}
      </div>
    </fieldset>
  )
}

export default ChoixModele
