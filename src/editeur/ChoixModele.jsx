import { useState } from 'react'
import { MANIFESTES, MODELES } from '../templates/index.js'
import {
  TOUTES,
  clesFiltrees,
  famillesPresentes,
  filtresVisibles,
} from '../templates/galerie.js'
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

  Au-delà de quelques modèles (voir `src/templates/galerie.js`), des filtres par
  famille apparaissent. Filtrer ne change pas le modèle choisi : s'il est
  masqué par le filtre, il reste choisi et réapparaît avec « Tous ».
*/
function ChoixModele({ cvPour, valeur, onChoisir, nom }) {
  const [filtre, setFiltre] = useState(TOUTES)
  const avecFiltres = filtresVisibles(MANIFESTES)
  const cles = clesFiltrees(MANIFESTES, avecFiltres ? filtre : TOUTES)

  return (
    <fieldset className="choix-modele">
      <legend>{fr.modeles.titre}</legend>
      {avecFiltres && (
        <div
          className="modeles-filtres"
          role="group"
          aria-label={fr.modeles.filtre}
        >
          {[TOUTES, ...famillesPresentes(MANIFESTES)].map((famille) => (
            <button
              key={famille}
              type="button"
              className="modeles-filtre"
              aria-pressed={filtre === famille}
              onClick={() => setFiltre(famille)}
            >
              {fr.modeles.familles[famille]}
            </button>
          ))}
        </div>
      )}
      <div className="modeles">
        {Object.entries(MODELES)
          .filter(([cle]) => cles.includes(cle))
          .map(([cle, Modele]) => (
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
