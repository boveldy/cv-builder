import './Moderne.css'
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
  Modèle « moderne » : bandeau latéral coloré + colonne principale.

  Le composant reçoit tout le CV dans la prop `cv` (l'objet JSON du schéma)
  et ne contient aucun texte du CV : c'est une fonction données -> page.

  Placement des sections selon leur TYPE, pas leur nom, pour que les sections
  créées par l'utilisateur trouvent aussi leur place :
  - text et entries (récits, expériences...)  -> colonne principale
  - groups, levels et tags (listes courtes)   -> bandeau latéral
*/

const TYPES_DU_BANDEAU = ['groups', 'levels', 'tags']

// Une entrée : une expérience, une formation, un projet, une certification...
function Entree({ element }) {
  const lieu = [element.subtitle, element.place].filter(Boolean).join(', ')
  const detail = [lieu, formaterPeriode(element)].filter(Boolean).join(' · ')
  const puces = textesNonVides(element.bullets)
  const technologies = textesNonVides(element.tags)

  return (
    <div className="cv-entree">
      <p className="cv-poste">{element.title}</p>
      {detail && <p className="cv-detail">{detail}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cv-tags">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cv-lien">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

function SectionPrincipale({ cle, section }) {
  return (
    <section>
      <h2 className="cv-section">{titreSection(cle, section)}</h2>
      {section.type === 'text' && <p>{section.content}</p>}
      {section.type === 'entries' &&
        elementsVisibles(section).map((element) => (
          <Entree key={element.id} element={element} />
        ))}
    </section>
  )
}

function SectionBandeau({ cle, section }) {
  const elements = elementsVisibles(section)

  return (
    <section>
      <h2>{titreSection(cle, section)}</h2>

      {section.type === 'groups' &&
        elements.map((groupe) => (
          <p key={groupe.id} className="cv-groupe">
            <strong>{groupe.label}</strong>
            <br />
            {textesNonVides(groupe.values).join(', ')}
          </p>
        ))}

      {section.type === 'levels' && (
        <ul>
          {elements.map((langue) => (
            <li key={langue.id}>
              {langue.level ? `${langue.name} : ${langue.level}` : langue.name}
            </li>
          ))}
        </ul>
      )}

      {section.type === 'tags' && (
        <p>{elements.map((etiquette) => etiquette.value).join(', ')}</p>
      )}
    </section>
  )
}

function Moderne({ cv }) {
  const { person, design } = cv

  const sections = sectionsAffichees(cv)
  const principales = sections.filter(
    ({ section }) => !TYPES_DU_BANDEAU.includes(section.type),
  )
  const bandeau = sections.filter(({ section }) =>
    TYPES_DU_BANDEAU.includes(section.type),
  )

  const avecPhoto = design.showPhoto && person.photo

  return (
    <article
      className="cv-feuille cv-moderne"
      style={{
        '--cv-accent': design.accent,
        '--cv-font': pilePolice(design.font),
      }}
    >
      {/* Des <div>, pas <main> ni <aside> : la page de l'éditeur a déjà ses repères (un seul <main>).
          Ordre dans le HTML = ordre de lecture du PDF (nom, contenu, puis
          bandeau). La grille CSS garde le bandeau visuellement à gauche. */}
      <div className="cv-contenu">
        <h1>{person.name}</h1>
        {person.title && <p className="cv-titre">{person.title}</p>}

        {principales.map(({ cle, section }) => (
          <SectionPrincipale key={cle} cle={cle} section={section} />
        ))}
      </div>

      <div className="cv-bandeau">
        {avecPhoto && <img className="cv-photo" src={person.photo} alt="" />}

        <ContactBandeau person={person} />

        {bandeau.map(({ cle, section }) => (
          <SectionBandeau key={cle} cle={cle} section={section} />
        ))}
      </div>
    </article>
  )
}

// Coordonnées, liens et détails libres (permis, nationalité...).
// Rien n'est imprimé, titre compris, s'il n'y a rien à montrer.
function ContactBandeau({ person }) {
  const coordonnees = [person.email, person.phone, person.location].filter(
    Boolean,
  )
  // Un lien sans adresse ou un détail sans valeur ne s'imprime pas (cas d'un
  // élément tout juste ajouté dans le formulaire, encore vide).
  const liens = (person.links ?? []).filter((lien) => lien.url?.trim())
  const details = (person.details ?? []).filter((detail) =>
    detail.value?.trim(),
  )

  if (coordonnees.length + liens.length + details.length === 0) return null

  return (
    <section>
      <h2>{fr.contact}</h2>
      <ul className="cv-contact">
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

export default Moderne
