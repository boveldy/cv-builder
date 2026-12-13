import './Pilules.css'
import Lien from '../Lien.jsx'
import { pilePolice } from '../../cv/polices.js'
import { fr } from '../../textes/fr.js'
import { formaterPeriode } from '../../cv/dates.js'
import {
  elementsVisibles,
  sectionsAffichees,
  textesNonVides,
  titreSection,
} from '../../cv/contenu.js'

/*
  Modèle « pilules » : colonne latérale colorée, grand en-tête coloré à droite,
  titres de section dans des pilules arrondies.

  - Placement des sections selon leur TYPE, pas leur nom (les sections créées
    par l'utilisateur trouvent aussi leur place) :
      text, levels et tags  -> colonne latérale
      entries et groups     -> colonne principale
  - Ordre dans le HTML = ordre de lecture voulu (nom, contenu, puis colonne
    latérale). La grille CSS place la colonne latérale à gauche à l'écran :
    l'ordre visuel et l'ordre du texte du PDF ne sont donc pas liés.
*/

const TYPES_DU_COTE = ['text', 'levels', 'tags']

// Une entrée : une expérience, une formation, un projet, une certification...
function Entree({ element }) {
  const lieu = [element.subtitle, element.place].filter(Boolean).join(', ')
  const detail = [lieu, formaterPeriode(element)].filter(Boolean).join(' · ')
  const puces = textesNonVides(element.bullets)
  const technologies = textesNonVides(element.tags)

  return (
    <div className="cp-entree">
      <p className="cp-poste">{element.title}</p>
      {detail && <p className="cp-detail">{detail}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cp-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cp-detail">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

function SectionPrincipale({ cle, section }) {
  return (
    <section className="cp-section">
      <h2 className="cp-pilule">{titreSection(cle, section)}</h2>

      {section.type === 'entries' &&
        elementsVisibles(section).map((element) => (
          <Entree key={element.id} element={element} />
        ))}

      {section.type === 'groups' &&
        elementsVisibles(section).map((groupe) => (
          <p key={groupe.id} className="cp-groupe">
            <strong>{groupe.label}</strong>
            {groupe.label && ' : '}
            {textesNonVides(groupe.values).join(', ')}
          </p>
        ))}
    </section>
  )
}

function SectionCote({ cle, section }) {
  const elements = section.type === 'text' ? [] : elementsVisibles(section)

  return (
    <section className="cp-section">
      <h2 className="cp-pilule">{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'levels' && (
        <ul className="cp-niveaux">
          {elements.map((langue) => (
            <li key={langue.id}>
              <span>{langue.name}</span>
              {langue.level && (
                <>
                  <span className="cp-trait" aria-hidden="true" />
                  <span>{langue.level}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {section.type === 'tags' && (
        <ul className="cp-etiquettes">
          {elements.map((etiquette) => (
            <li key={etiquette.id}>{etiquette.value}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

// Coordonnées, liens et détails libres (permis, nationalité...).
// Rien n'est imprimé, titre compris, s'il n'y a rien à montrer.
function Contact({ person }) {
  const coordonnees = [person.email, person.phone, person.location].filter(
    Boolean,
  )
  const liens = (person.links ?? []).filter((lien) => lien.url?.trim())
  const details = (person.details ?? []).filter((detail) =>
    detail.value?.trim(),
  )

  if (coordonnees.length + liens.length + details.length === 0) return null

  return (
    <section className="cp-section">
      <h2 className="cp-pilule">{fr.contact}</h2>
      <ul className="cp-contact">
        {coordonnees.map((ligne, i) => (
          <li key={i}>{ligne}</li>
        ))}
        {liens.map((lien) => (
          <li key={lien.id}>
            {lien.label && `${lien.label} : `}
            <Lien url={lien.url} />
          </li>
        ))}
        {details.map((detail) => (
          <li key={detail.id}>
            {detail.label && `${detail.label} : `}
            {detail.value}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Pilules({ cv }) {
  const { person, design } = cv

  const sections = sectionsAffichees(cv)
  const principales = sections.filter(
    ({ section }) => !TYPES_DU_COTE.includes(section.type),
  )
  const cote = sections.filter(({ section }) =>
    TYPES_DU_COTE.includes(section.type),
  )
  // Les textes (profil) passent avant le contact, les listes courtes après.
  const coteTextes = cote.filter(({ section }) => section.type === 'text')
  const coteListes = cote.filter(({ section }) => section.type !== 'text')

  const avecPhoto = design.showPhoto && person.photo

  return (
    <article
      className="cv-feuille cv-pilules"
      style={{
        '--cv-accent': design.accent,
        '--cv-font': pilePolice(design.font),
      }}
    >
      <header className="cp-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="cp-titre">{person.title}</p>}
      </header>

      <main className="cp-contenu">
        {principales.map(({ cle, section }) => (
          <SectionPrincipale key={cle} cle={cle} section={section} />
        ))}
      </main>

      <aside className="cp-cote">
        {avecPhoto && <img className="cp-photo" src={person.photo} alt="" />}

        {coteTextes.map(({ cle, section }) => (
          <SectionCote key={cle} cle={cle} section={section} />
        ))}

        <Contact person={person} />

        {coteListes.map(({ cle, section }) => (
          <SectionCote key={cle} cle={cle} section={section} />
        ))}
      </aside>
    </article>
  )
}

export default Pilules
