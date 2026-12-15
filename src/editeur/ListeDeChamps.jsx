import { fr } from '../textes/fr.js'
import { aDuContenu } from '../cv/contenu.js'
import { nouvelId } from '../cv/modifier.js'
import Champ from './Champ.jsx'
import CaseVersion from './CaseVersion.jsx'
import ChampListe from './ChampListe.jsx'
import DialogueConfirmation from './DialogueConfirmation.jsx'
import { useFocusAjout } from './useFocusAjout.js'
import { useState } from 'react'

/*
  Une liste d'éléments à plusieurs champs, avec ajout et suppression.
  Sert pour les liens, les détails, les compétences, les langues et les centres d'intérêt.

  - chemin          : où se trouve la liste dans le CV, ex. ['person', 'links']
  - champs          : les champs de chaque élément, ex. [{ cle: 'label', libelle: '...' }]
                      (format: 'liste' pour un texte séparé par des virgules)
  - prefixe         : début des `id` des nouveaux éléments, ex. 'lien'
  - avecVisibilite  : ajoute `visible: true` aux nouveaux éléments (éléments de section)
  - selection       : (facultatif) { nom, coche(id), basculer(id) } : ajoute la case « Dans la version … »
                      à chaque élément (voir CaseVersion)
  - aide            : (facultatif) phrase d'aide affichée sous le titre de la liste
  - champs[].exemple: (facultatif) exemple grisé dans le champ vide
  - actions         : { changer, ajouter, retirer }, fournies par App
*/

function ListeDeChamps({
  titre,
  chemin,
  elements = [],
  champs,
  prefixe,
  libelleAjout,
  avecVisibilite = false,
  aide = null,
  selection = null,
  actions,
}) {
  const [aSupprimer, setASupprimer] = useState(null)
  const { boutonAjout, rendreLeFocus } = useFocusAjout()

  function supprimer(element) {
    actions.retirer(chemin, element.id)
    setASupprimer(null)
    rendreLeFocus()
  }

  function ajouter() {
    const vide = Object.fromEntries(
      champs.map(({ cle, format }) => [cle, format === 'liste' ? [] : '']),
    )
    actions.ajouter(chemin, {
      id: nouvelId(prefixe, elements),
      ...(avecVisibilite ? { visible: true } : {}),
      ...vide,
    })
  }

  return (
    <section className="liste">
      <h3>{titre}</h3>
      {aide && <p className="reglage-aide">{aide}</p>}

      {elements.map((element, index) => (
        <div className="liste-element" key={element.id}>
          {selection && (
            <CaseVersion
              selection={selection}
              id={element.id}
              element={element.label || `${titre} ${index + 1}`}
            />
          )}
          {champs.map(({ cle, libelle, format, exemple }) => {
            const id = `${element.id}-${cle}`
            const changer = (valeur) =>
              actions.changer([...chemin, index, cle], valeur)

            return format === 'liste' ? (
              <ChampListe
                key={cle}
                id={id}
                libelle={libelle}
                exemple={exemple}
                valeur={element[cle]}
                onChange={changer}
              />
            ) : (
              <Champ
                key={cle}
                id={id}
                libelle={libelle}
                exemple={exemple}
                valeur={element[cle]}
                onChange={changer}
              />
            )
          })}
          <button
            type="button"
            className="bouton-supprimer"
            aria-label={fr.editeur.supprimerElement(titre, index + 1)}
            onClick={() => (aDuContenu(element) ? setASupprimer(element) : supprimer(element))}
          >
            {fr.editeur.supprimer}
          </button>
        </div>
      ))}

      <button
        ref={boutonAjout}
        type="button"
        className="bouton-secondaire"
        onClick={ajouter}
      >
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
