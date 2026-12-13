import { titreSection } from '../cv/contenu.js'
import { basculerSection, deplacerSection, PALETTE } from '../cv/reglages.js'
import { cleDuModele } from '../templates/index.js'
import { fr } from '../textes/fr.js'
import ChoixModele from './ChoixModele.jsx'
import Repliable from './Repliable.jsx'

/*
  Réglages du CV : modèle, couleur, puis affichage et ordre des sections.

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
      <ChoixModele
        cv={cv}
        valeur={cleDuModele(cv)}
        nom="modele-cv"
        onChoisir={(cle) => actions.changer(['design', 'template'], cle)}
      />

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
