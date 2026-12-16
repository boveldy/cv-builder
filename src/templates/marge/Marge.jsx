import './Marge.css'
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
  Modèle « marge » : une seule colonne de lecture, sans photo. Chaque titre de
  section est placé dans la marge gauche, à côté de son contenu.
  L'ordre des balises = l'ordre visuel (adapté aux logiciels de tri).
*/

function Entree({ element }) {
  const { ligneDetail, puces, technologies } = detailsEntree(element)

  return (
    <div className="cg-entree">
      <p className="cg-poste">{element.title}</p>
      {ligneDetail && <p className="cg-detail">{ligneDetail}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cg-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cg-detail">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

function Section({ cle, section }) {
  const elements = section.type === 'text' ? [] : elementsVisibles(section)

  return (
    <section className="cg-section">
      <h2>{titreSection(cle, section)}</h2>
      <div>
        {section.type === 'text' && <p>{section.content}</p>}

        {section.type === 'entries' &&
          elements.map((element) => (
            <Entree key={element.id} element={element} />
          ))}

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
          <p>{elements.map((etiquette) => etiquette.value).join(' · ')}</p>
        )}
      </div>
    </section>
  )
}

function Marge({ cv }) {
  const { person } = cv

  return (
    <article className="cv-feuille cv-marge" style={styleFeuille(cv.design)}>
      <header className="cg-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="cg-titre">{person.title}</p>}
        <Contact lignes={lignesContact(person)} className="cg-contact" />
      </header>

      {sectionsAffichees(cv).map(({ cle, section }) => (
        <Section key={cle} cle={cle} section={section} />
      ))}
    </article>
  )
}

export default Marge
