import './Classique.css'
import Contact from '../Contact.jsx'
import Lien from '../Lien.jsx'
import {
  detailsEntree,
  lignesContact,
  styleFeuille,
  texteNiveau,
  valeursGroupe,
} from '../briques.js'
import {
  elementsVisibles,
  sectionsAffichees,
  titreSection,
} from '../../cv/contenu.js'

/*
  Modèle « classique » : une seule colonne, sobre, pensé pour les logiciels de tri (ATS).

  - Ordre de lecture = ordre visuel : nom, titre, contact, puis les sections
    dans l'ordre choisi par l'utilisateur (design.sections), sans colonne ni bandeau.
  - Pas de photo (design.showPhoto n'a pas d'effet ici).
  - Chaque section s'affiche selon son TYPE, donc les sections créées par
    l'utilisateur trouvent aussi leur place.
  - Dates sur la même ligne que le titre, en texte simple.
  - Les règles communes (quoi afficher, liens sûrs, police, couleur) viennent
    de `../briques.js`, `../Contact.jsx` et `../Lien.jsx`.
*/

// Une entrée : une expérience, une formation, un projet, une certification...
function Entree({ element }) {
  const { lieu, periode, puces, technologies } = detailsEntree(element)

  return (
    <div className="cl-entree">
      <div className="cl-ligne">
        <p className="cl-poste">{element.title}</p>
        {periode && <p className="cl-periode">{periode}</p>}
      </div>
      {lieu && <p className="cl-detail">{lieu}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cl-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cl-detail">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

function Section({ cle, section }) {
  const elements = section.type === 'text' ? [] : elementsVisibles(section)

  return (
    <section>
      <h2>{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'entries' &&
        elements.map((element) => <Entree key={element.id} element={element} />)}

      {section.type === 'groups' &&
        elements.map((groupe) => (
          <p key={groupe.id}>
            <strong>{groupe.label}</strong>
            {groupe.label && ' : '}
            {valeursGroupe(groupe)}
          </p>
        ))}

      {section.type === 'levels' && (
        <p>{elements.map(texteNiveau).join(' · ')}</p>
      )}

      {section.type === 'tags' && (
        <p>{elements.map((etiquette) => etiquette.value).join(', ')}</p>
      )}
    </section>
  )
}

function Classique({ cv }) {
  const { person } = cv

  return (
    <article
      className="cv-feuille cv-classique"
      style={styleFeuille(cv.design)}
    >
      <header>
        <h1>{person.name}</h1>
        {person.title && <p className="cl-titre">{person.title}</p>}
        <Contact lignes={lignesContact(person)} className="cl-contact" />
      </header>

      {sectionsAffichees(cv).map(({ cle, section }) => (
        <Section key={cle} cle={cle} section={section} />
      ))}
    </article>
  )
}

export default Classique
