import { titreSection } from '../cv/contenu.js'
import { cleDePolice, POLICES } from '../cv/polices.js'
import { basculerSection, deplacerSection, PALETTE } from '../cv/reglages.js'
import { fr } from '../textes/fr.js'
import Repliable from './Repliable.jsx'

/*
  Réglages du CV : couleur, police, puis affichage et ordre des sections.
  (Le choix du modèle se fait sur l'écran d'accueil.)

  Comme le reste du formulaire, ce bloc ne garde rien : il lit `cv.design`
  et demande les changements par `actions.changer`.
*/
function Reglages({ cv, actions }) {
  const textes = fr.editeur.reglages
  const reglages = cv.design.sections

  function changerSections(nouvelleListe) {
    actions.changer(['design', 'sections'], nouvelleListe)
  }

  return (
    <Repliable titre={textes.titre}>
      <fieldset className="reglage-couleurs">
        <legend>{textes.couleur}</legend>
        <div className="couleurs">
          {PALETTE.map(({ cle, valeur }) => (
            <label key={cle} className="couleur">
              <input
                type="radio"
                name="couleur-cv"
                checked={cv.design.accent === valeur}
                onChange={() => actions.changer(['design', 'accent'], valeur)}
              />
              <span
                className="couleur-pastille"
                style={{ background: valeur }}
                aria-hidden="true"
              />
              {textes.couleurs[cle]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="reglage-polices">
        <legend>{textes.police}</legend>
        <p className="reglage-aide">{textes.policeAide}</p>
        <div className="polices">
          {POLICES.map(({ cle, pile }) => (
            <label key={cle} className="police" style={{ fontFamily: pile }}>
              <input
                type="radio"
                name="police-cv"
                checked={cleDePolice(cv.design.font) === cle}
                onChange={() => actions.changer(['design', 'font'], cle)}
              />
              {cle}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="reglage-sections">
        <legend>{textes.sections}</legend>
        <p className="reglage-aide">{textes.sectionsAide}</p>
        <ul>
          {reglages.map((reglage, index) => {
            const titre = titreSection(
              reglage.key,
              Object.hasOwn(cv.sections, reglage.key)
                ? cv.sections[reglage.key]
                : {},
            )
            return (
              <li key={reglage.key}>
                <label className="case-a-cocher">
                  <input
                    type="checkbox"
                    checked={reglage.visible}
                    onChange={() =>
                      changerSections(basculerSection(reglages, reglage.key))
                    }
                  />
                  {titre}
                </label>
                <span className="reglage-fleches">
                  <button
                    type="button"
                    className="bouton-fleche"
                    aria-label={textes.monter(titre)}
                    disabled={index === 0}
                    onClick={() =>
                      changerSections(deplacerSection(reglages, reglage.key, -1))
                    }
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="bouton-fleche"
                    aria-label={textes.descendre(titre)}
                    disabled={index === reglages.length - 1}
                    onClick={() =>
                      changerSections(deplacerSection(reglages, reglage.key, 1))
                    }
                  >
                    ↓
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
      </fieldset>
    </Repliable>
  )
}

export default Reglages
