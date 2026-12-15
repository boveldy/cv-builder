import { fr } from '../textes/fr.js'
import { aDuContenu } from '../cv/contenu.js'
import { nouvelId } from '../cv/modifier.js'
import Champ from './Champ.jsx'
import ChampDate from './ChampDate.jsx'
import CaseVersion from './CaseVersion.jsx'
import ChampListe from './ChampListe.jsx'
import DialogueConfirmation from './DialogueConfirmation.jsx'
import { useFocusAjout } from './useFocusAjout.js'
import { useState } from 'react'

/*
  Une liste d'entrées : expériences, formations, projets, certifications.

  - chemin    : où se trouve la liste dans le CV, ex. ['sections', 'projects', 'items']
  - prefixe   : début des `id` des nouvelles entrées, ex. 'projet'
  - libelles  : les mots affichés pour cette section (voir `fr.editeur.entrees`).
                Si `libelles.technologies` est défini, l'entrée a un champ de
                technologies (le champ `tags` du schéma) ; sinon il n'est pas montré.
  - selection : (facultatif) { nom, coche(id), basculer(id) } : ajoute la case « Dans la version … »
                à chaque entrée (voir CaseVersion)
  - actions   : { changer, ajouter, retirer }, fournies par App
*/

// Une fonction et non un objet partagé : chaque entrée reçoit ses propres listes.
function entreeVide() {
  return {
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
}

function ListeDEntrees({
  titre,
  chemin,
  elements = [],
  prefixe,
  libelleAjout,
  libelles,
  selection = null,
  actions,
}) {
  const [aSupprimer, setASupprimer] = useState(null)
  const { boutonAjout, rendreLeFocus } = useFocusAjout()

  const champs = [
    { cle: 'title', libelle: libelles.titre, exemple: libelles.exemples?.titre },
    { cle: 'subtitle', libelle: libelles.sousTitre, exemple: libelles.exemples?.sousTitre },
    { cle: 'place', libelle: libelles.lieu, exemple: libelles.exemples?.lieu },
    { cle: 'start', libelle: libelles.debut, date: true },
    { cle: 'end', libelle: libelles.fin, date: true },
    { cle: 'link', libelle: libelles.lien, type: 'url' },
    { cle: 'text', libelle: libelles.description, multiline: true, exemple: libelles.exemples?.description },
  ]

  function ajouterEntree() {
    actions.ajouter(chemin, { id: nouvelId(prefixe, elements), ...entreeVide() })
  }

  function supprimerEntree(element) {
    actions.retirer(chemin, element.id)
    setASupprimer(null)
    rendreLeFocus()
  }

  return (
    <section className="liste liste-entrees">
      <h3>{titre}</h3>
      {elements.map((element, index) => (
        <fieldset className="liste-element" key={element.id}>
          <legend>{`${libelles.entree} ${index + 1}`}</legend>
          {selection && (
            <CaseVersion
              selection={selection}
              id={element.id}
              element={element.title || `${libelles.entree} ${index + 1}`}
            />
          )}
          {champs.map(({ cle, libelle, type, multiline, date, exemple }) => {
            const id = `${element.id}-${cle}`
            const changer = (valeur) => actions.changer([...chemin, index, cle], valeur)
            return date ? (
              <ChampDate key={cle} id={id} libelle={libelle} valeur={element[cle]} onChange={changer} />
            ) : (
              <Champ
                key={cle}
                id={id}
                libelle={libelle}
                type={type}
                multiline={multiline}
                exemple={exemple}
                valeur={element[cle]}
                onChange={changer}
              />
            )
          })}
          <div className="liste-puces">
            <h4>{fr.editeur.taches}</h4>
            <p className="reglage-aide">{fr.editeur.aides.taches}</p>
            {(element.bullets ?? []).map((puce, indexPuce) => (
              <div className="puce-edition" key={`${element.id}-puce-${indexPuce}`}>
                <Champ
                  id={`${element.id}-puce-${indexPuce}`}
                  libelle={`${fr.editeur.tache} ${indexPuce + 1}`}
                  valeur={puce}
                  exemple={libelles.exemples?.tache}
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
          {libelles.technologies && (
            <ChampListe
              id={`${element.id}-tags`}
              libelle={libelles.technologies}
              valeur={element.tags}
              exemple={libelles.exemples?.technologies}
              onChange={(liste) => actions.changer([...chemin, index, 'tags'], liste)}
            />
          )}
          <label className="case-a-cocher">
            <input
              type="checkbox"
              checked={element.current === true}
              onChange={(e) => actions.changer([...chemin, index, 'current'], e.target.checked)}
            />
            {libelles.enCours}
          </label>
          <button
            type="button"
            className="bouton-supprimer"
            aria-label={fr.editeur.supprimerElement(titre, index + 1)}
            onClick={() => (aDuContenu(element) ? setASupprimer(element) : supprimerEntree(element))}
          >
            {fr.editeur.supprimer}
          </button>
        </fieldset>
      ))}
      <button
        ref={boutonAjout}
        type="button"
        className="bouton-secondaire"
        onClick={ajouterEntree}
      >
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
