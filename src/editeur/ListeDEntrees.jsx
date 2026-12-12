import { fr } from '../textes/fr.js'
import { nouvelId } from '../cv/modifier.js'
import Champ from './Champ.jsx'
import DialogueConfirmation from './DialogueConfirmation.jsx'
import { useState } from 'react'

const CHAMPS_ENTREE = [
  { cle: 'title', libelle: fr.editeur.entreeTitre },
  { cle: 'subtitle', libelle: fr.editeur.entreeSousTitre },
  { cle: 'place', libelle: fr.editeur.entreeLieu },
  { cle: 'start', libelle: fr.editeur.entreeDebut, type: 'month' },
  { cle: 'end', libelle: fr.editeur.entreeFin, type: 'month' },
  { cle: 'link', libelle: fr.editeur.entreeLien, type: 'url' },
  { cle: 'text', libelle: fr.editeur.entreeDescription, multiline: true },
]

const ENTREE_VIDE = {
  visible: true,
  title: '',
  subtitle: '',
  place: '',
  start: '',
  end: '',
  current: false,
  text: '',
  bullets: [],
  tags: [],
  link: '',
}

function aDuContenu(element) {
  return Object.entries(element).some(
    ([cle, valeur]) => cle !== 'id' && valeur !== false && String(valeur ?? '').trim() !== '',
  )
}

function ListeDEntrees({ titre, chemin, elements = [], prefixe, libelleAjout, actions }) {
  const [aSupprimer, setASupprimer] = useState(null)
  function ajouterEntree() {
    actions.ajouter(chemin, { id: nouvelId(prefixe, elements), ...ENTREE_VIDE })
  }

  function supprimerEntree(element) {
    actions.retirer(chemin, element.id)
    setASupprimer(null)
  }

  return (
    <section className="liste liste-entrees">
      <h3>{titre}</h3>
      {elements.map((element, index) => (
        <fieldset className="liste-element" key={element.id}>
          <legend>{`${titre} ${index + 1}`}</legend>
          {CHAMPS_ENTREE.map(({ cle, libelle, type, multiline }) => (
            <Champ
              key={cle}
              id={`${element.id}-${cle}`}
              libelle={libelle}
              type={type}
              multiline={multiline}
              valeur={element[cle]}
              onChange={(valeur) => actions.changer([...chemin, index, cle], valeur)}
            />
          ))}
          <div className="liste-puces">
            <h4>{fr.editeur.taches}</h4>
            {(element.bullets ?? []).map((puce, indexPuce) => (
              <div className="puce-edition" key={`${element.id}-puce-${indexPuce}`}>
                <Champ
                  id={`${element.id}-puce-${indexPuce}`}
                  libelle={`${fr.editeur.tache} ${indexPuce + 1}`}
                  valeur={puce}
                  multiline
                  onChange={(valeur) => actions.changer([...chemin, index, 'bullets', indexPuce], valeur)}
                />
                <button
                  type="button"
                  className="bouton-supprimer"
                  aria-label={`${fr.editeur.supprimer} ${fr.editeur.tache} ${indexPuce + 1}`}
                  onClick={() => actions.changer([...chemin, index, 'bullets'], element.bullets.filter((_, i) => i !== indexPuce))}
                >
                  {fr.editeur.supprimer}
                </button>
              </div>
            ))}
            <button
              type="button"
              className="bouton-secondaire"
              onClick={() => actions.changer([...chemin, index, 'bullets'], [...(element.bullets ?? []), ''])}
            >
              {fr.editeur.ajouterTache}
            </button>
          </div>
          {prefixe === 'projet' && (
            <Champ
              id={`${element.id}-tags`}
              libelle={fr.editeur.technologies}
              valeur={(element.tags ?? []).join(', ')}
              onChange={(valeur) => actions.changer(
                [...chemin, index, 'tags'],
                valeur.split(',').map((tag) => tag.trim()).filter(Boolean),
              )}
            />
          )}
          <label className="case-a-cocher">
            <input
              type="checkbox"
              checked={element.current === true}
              onChange={(e) => actions.changer([...chemin, index, 'current'], e.target.checked)}
            />
            {fr.editeur.entreeEnCours}
          </label>
          <button type="button" className="bouton-supprimer" onClick={() => aDuContenu(element) ? setASupprimer(element) : supprimerEntree(element)}>
            {fr.editeur.supprimer}
          </button>
        </fieldset>
      ))}
      <button type="button" className="bouton-secondaire" onClick={ajouterEntree}>
        {libelleAjout}
      </button>
      <DialogueConfirmation
        ouvert={Boolean(aSupprimer)}
        message={fr.editeur.confirmerSuppression}
        onAnnuler={() => setASupprimer(null)}
        onConfirmer={() => supprimerEntree(aSupprimer)}
      />
    </section>
  )
}

export default ListeDEntrees
