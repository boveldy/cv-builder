import { fr } from '../textes/fr.js'
import { nouvelId } from '../cv/modifier.js'
import Champ from './Champ.jsx'
import DialogueConfirmation from './DialogueConfirmation.jsx'
import { useState } from 'react'

/*
  Une liste d'éléments à plusieurs champs, avec ajout et suppression.
  Sert pour les liens, les détails, et plus tard les compétences, les langues...

  - chemin   : où se trouve la liste dans le CV, ex. ['person', 'links']
  - champs   : les champs de chaque élément, ex. [{ cle: 'label', libelle: '...' }]
  - prefixe  : début des `id` des nouveaux éléments, ex. 'lien'
  - actions  : { changer, ajouter, retirer }, fournies par App
*/

function aDuContenu(element, champs) {
  return champs.some(({ cle }) => String(element[cle] ?? '').trim() !== '')
}

function ListeDeChamps({
  titre,
  chemin,
  elements = [],
  champs,
  prefixe,
  libelleAjout,
  actions,
}) {
  const [aSupprimer, setASupprimer] = useState(null)
  const [brouillons, setBrouillons] = useState({})
  function supprimer(element) {
    actions.retirer(chemin, element.id)
    setASupprimer(null)
  }

  function ajouter() {
    const vide = Object.fromEntries(
      champs.map(({ cle, format }) => [cle, format === 'liste' ? [] : '']),
    )
    actions.ajouter(chemin, { id: nouvelId(prefixe, elements), ...vide })
  }

  return (
    <section className="liste">
      <h3>{titre}</h3>

      {elements.map((element, index) => (
        <div className="liste-element" key={element.id}>
          {champs.map((champ) => {
            const { cle, libelle } = champ
            return (
              <Champ
                key={cle}
                id={`${element.id}-${cle}`}
                libelle={libelle}
                valeur={champ.format === 'liste'
                  ? (brouillons[`${element.id}-${cle}`] ?? (element[cle] ?? []).join(', '))
                  : element[cle]}
                onChange={(valeur) => {
                  if (champ.format === 'liste') {
                    setBrouillons((anciens) => ({ ...anciens, [`${element.id}-${cle}`]: valeur }))
                    actions.changer(
                      [...chemin, index, cle],
                      valeur.split(',').map((v) => v.trim()).filter(Boolean),
                    )
                  } else {
                    actions.changer([...chemin, index, cle], valeur)
                  }
                }}
              />
            )
          })}
          <button
            type="button"
            className="bouton-supprimer"
            aria-label={fr.editeur.supprimerElement(titre, index + 1)}
            onClick={() => aDuContenu(element, champs) ? setASupprimer(element) : supprimer(element)}
          >
            {fr.editeur.supprimer}
          </button>
        </div>
      ))}

      <button type="button" className="bouton-secondaire" onClick={ajouter}>
        {libelleAjout}
      </button>
      <DialogueConfirmation
        ouvert={Boolean(aSupprimer)}
        message={fr.editeur.confirmerSuppression}
        onAnnuler={() => setASupprimer(null)}
        onConfirmer={() => supprimer(aSupprimer)}
      />
    </section>
  )
}

export default ListeDeChamps
