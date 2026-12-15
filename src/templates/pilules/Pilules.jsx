import './Pilules.css'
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
  Modèle « pilules » : colonne latérale colorée, grand en-tête coloré à droite,
  titres de section dans des pilules arrondies.

  - Placement des sections selon leur TYPE, pas leur nom (les sections créées
    par l'utilisateur trouvent aussi leur place) :
      text, levels et tags  -> colonne latérale
      entries et groups     -> colonne principale
  - Ordre dans le HTML = ordre de lecture voulu (nom, contenu, puis colonne
    latérale). La grille CSS place la colonne latérale à gauche à l'écran :
    l'ordre visuel et l'ordre du texte du PDF ne sont donc pas liés.
  - Les règles communes (quoi afficher, liens sûrs, police, couleur) viennent
    de `../briques.js`, `../Contact.jsx` et `../Lien.jsx`.
*/

const TYPES_DU_COTE = ['text', 'levels', 'tags']

// Une entrée : une expérience, une formation, un projet, une certification...
function Entree({ element }) {
  const { ligneDetail, puces, technologies } = detailsEntree(element)

  return (
    <div className="cp-entree">
      <p className="cp-poste">{element.title}</p>
      {ligneDetail && <p className="cp-detail">{ligneDetail}</p>}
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
            {valeursGroupe(groupe)}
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
function ContactCote({ person }) {
  const lignes = lignesContact(person)
  if (lignes.length === 0) return null

  return (
    <section className="cp-section">
      <h2 className="cp-pilule">{fr.contact}</h2>
      <Contact lignes={lignes} className="cp-contact" />
    </section>
  )
}

function Pilules({ cv }) {
  const { person } = cv

  const { principales, cote } = repartirSections(
    sectionsAffichees(cv),
    TYPES_DU_COTE,
  )
  // Les textes (profil) passent avant le contact, les listes courtes après.
  const coteTextes = cote.filter(({ section }) => section.type === 'text')
  const coteListes = cote.filter(({ section }) => section.type !== 'text')

  const photo = photoAffichee(cv)

  return (
    <article
      className="cv-feuille cv-pilules"
      style={styleFeuille(cv.design)}
    >
      <header className="cp-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="cp-titre">{person.title}</p>}
      </header>

      <div className="cp-contenu">
        {principales.map(({ cle, section }) => (
          <SectionPrincipale key={cle} cle={cle} section={section} />
        ))}
      </div>

      <div className="cp-cote">
        {photo && <img className="cp-photo" src={photo} alt="" />}

        {coteTextes.map(({ cle, section }) => (
          <SectionCote key={cle} cle={cle} section={section} />
        ))}

        <ContactCote person={person} />

        {coteListes.map(({ cle, section }) => (
          <SectionCote key={cle} cle={cle} section={section} />
        ))}
      </div>
    </article>
  )
}

export default Pilules
