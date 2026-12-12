import { fr } from '../textes/fr.js'
import { nouvelId } from '../cv/modifier.js'
import Champ from './Champ.jsx'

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
  function supprimer(element) {
    // Supprimer est définitif (masquer ne l'est pas) : on confirme dès qu'il y a du contenu.
    if (
      aDuContenu(element, champs) &&
      !window.confirm(fr.editeur.confirmerSuppression)
    ) {
      return
    }
    actions.retirer(chemin, element.id)
  }

  function ajouter() {
    const vide = Object.fromEntries(champs.map(({ cle }) => [cle, '']))
    actions.ajouter(chemin, { id: nouvelId(prefixe, elements), ...vide })
  }

  return (
    <section className="liste">
      <h3>{titre}</h3>

      {elements.map((element, index) => (
        <div className="liste-element" key={element.id}>
          {champs.map(({ cle, libelle }) => (
            <Champ
              key={cle}
              id={`${element.id}-${cle}`}
              libelle={libelle}
              valeur={element[cle]}
              onChange={(valeur) =>
                actions.changer([...chemin, index, cle], valeur)
              }
            />
          ))}
          <button
            type="button"
            className="bouton-supprimer"
            aria-label={fr.editeur.supprimerElement(titre, index + 1)}
            onClick={() => supprimer(element)}
          >
            {fr.editeur.supprimer}
          </button>
        </div>
      ))}

      <button type="button" className="bouton-secondaire" onClick={ajouter}>
        {libelleAjout}
      </button>
    </section>
  )
}

export default ListeDeChamps
