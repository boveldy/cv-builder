import './Classique.css'
import Lien from '../Lien.jsx'
import { pilePolice } from '../../cv/polices.js'
import { formaterPeriode } from '../../cv/dates.js'
import {
  elementsVisibles,
  sectionsAffichees,
  textesNonVides,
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
*/

// Une entrée : une expérience, une formation, un projet, une certification...
function Entree({ element }) {
  const periode = formaterPeriode(element)
  const detail = [element.subtitle, element.place].filter(Boolean).join(', ')
  const puces = textesNonVides(element.bullets)
  const technologies = textesNonVides(element.tags)

  return (
    <div className="cl-entree">
      <div className="cl-ligne">
        <p className="cl-poste">{element.title}</p>
        {periode && <p className="cl-periode">{periode}</p>}
      </div>
      {detail && <p className="cl-detail">{detail}</p>}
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
            {textesNonVides(groupe.values).join(', ')}
          </p>
        ))}

      {section.type === 'levels' && (
        <p>
          {elements
            .map((langue) =>
              langue.level ? `${langue.name} : ${langue.level}` : langue.name,
            )
            .join(' · ')}
        </p>
      )}

      {section.type === 'tags' && (
        <p>{elements.map((etiquette) => etiquette.value).join(', ')}</p>
      )}
    </section>
  )
}

// Coordonnées, liens et détails libres (permis, nationalité...) sur une ligne.
// Un lien sans adresse ou un détail sans valeur ne s'imprime pas.
function Contact({ person }) {
  const items = [
    ...[person.email, person.phone, person.location]
      .filter(Boolean)
      .map((texte, i) => ({ cle: `contact-${i}`, noeud: texte })),
    ...(person.links ?? [])
      .filter((lien) => lien.url?.trim())
      .map((lien) => ({
        cle: lien.id,
        noeud: (
          <>
            {lien.label && `${lien.label} : `}
            <Lien url={lien.url} />
          </>
        ),
      })),
    ...(person.details ?? [])
      .filter((detail) => detail.value?.trim())
      .map((detail) => ({
        cle: detail.id,
        noeud: (
          <>
            {detail.label && `${detail.label} : `}
            {detail.value}
          </>
        ),
      })),
  ]

  if (items.length === 0) return null

  return (
    <ul className="cl-contact">
      {items.map(({ cle, noeud }) => (
        <li key={cle}>{noeud}</li>
      ))}
    </ul>
  )
}

function Classique({ cv }) {
  const { person, design } = cv

  return (
    <article
      className="cv-feuille cv-classique"
      style={{
        '--cv-accent': design.accent,
        '--cv-font': pilePolice(design.font),
      }}
    >
      <header>
        <h1>{person.name}</h1>
        {person.title && <p className="cl-titre">{person.title}</p>}
        <Contact person={person} />
      </header>

      {sectionsAffichees(cv).map(({ cle, section }) => (
        <Section key={cle} cle={cle} section={section} />
      ))}
    </article>
  )
}

export default Classique
