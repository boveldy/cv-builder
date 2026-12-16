import './Plume.css'
import Contact from '../Contact.jsx'
import Lien from '../Lien.jsx'
import {
  detailsEntree,
  lignesContact,
  photoAffichee,
  repartirSections,
  styleFeuille,
  valeursGroupe,
} from '../briques.js'
import { fr } from '../../textes/fr.js'
import {
  elementsVisibles,
  sectionsAffichees,
  titreSection,
} from '../../cv/contenu.js'

/*
  Modèle « plume » : nom manuscrit centré, colonne gauche (photo, informations
  personnelles, contact, listes) séparée du contenu par un trait vertical.

  Ordre dans le HTML = ordre de lecture (nom, contenu, puis colonne gauche) ;
  la grille CSS place la colonne à gauche.
*/

const TYPES_DU_COTE = ['tags']

function Entree({ element }) {
  const { lieu, periode, puces, technologies } = detailsEntree(element)

  return (
    <div className="cu-entree">
      {periode && <p className="cu-detail">{periode}</p>}
      <p className="cu-poste">
        {[element.title, lieu].filter(Boolean).join(' – ')}
      </p>
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cu-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cu-detail">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

function Section({ cle, section }) {
  const elements = section.type === 'text' ? [] : elementsVisibles(section)

  return (
    <section className="cu-section">
      <h2>{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'entries' &&
        elements.map((element) => (
          <Entree key={element.id} element={element} />
        ))}

      {section.type === 'groups' && (
        <div className="cu-paires">
          {elements.map((groupe) => (
            <p key={groupe.id}>
              <strong>{groupe.label}</strong>
              {groupe.label && ' : '}
              {valeursGroupe(groupe)}
            </p>
          ))}
        </div>
      )}

      {section.type === 'levels' && (
        <ul className="cu-paires">
          {elements.map((langue) => (
            <li key={langue.id}>
              <strong>{langue.name}</strong>
              {langue.level && ` : ${langue.level}`}
            </li>
          ))}
        </ul>
      )}

      {section.type === 'tags' && (
        <ul>
          {elements.map((etiquette) => (
            <li key={etiquette.id}>{etiquette.value}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function BlocContact({ titre, lignes }) {
  if (lignes.length === 0) return null

  return (
    <section className="cu-section">
      <h2>{titre}</h2>
      <Contact lignes={lignes} />
    </section>
  )
}

function Plume({ cv }) {
  const { person } = cv
  const { principales, cote } = repartirSections(
    sectionsAffichees(cv),
    TYPES_DU_COTE,
  )
  const photo = photoAffichee(cv)

  return (
    <article className="cv-feuille cv-plume" style={styleFeuille(cv.design)}>
      <header className="cu-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="cu-titre">{person.title}</p>}
      </header>

      <div className="cu-contenu">
        {principales.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>

      <div className="cu-cote">
        {photo && <img className="cu-photo" src={photo} alt="" />}

        <BlocContact
          titre={fr.informationsPersonnelles}
          lignes={lignesContact({ details: person.details })}
        />
        <BlocContact
          titre={fr.contact}
          lignes={lignesContact({ ...person, details: [] })}
        />

        {cote.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>
    </article>
  )
}

export default Plume
