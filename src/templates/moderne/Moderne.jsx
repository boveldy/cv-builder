import './Moderne.css'
import Contact from '../Contact.jsx'
import Lien from '../Lien.jsx'
import {
  detailsEntree,
  lignesContact,
  photoAffichee,
  repartirSections,
  styleFeuille,
  texteNiveau,
  valeursGroupe,
} from '../briques.js'
import { fr } from '../../textes/fr.js'
import {
  elementsVisibles,
  sectionsAffichees,
  titreSection,
} from '../../cv/contenu.js'

/*
  Modèle « moderne » : bandeau latéral coloré + colonne principale.

  Le composant reçoit tout le CV dans la prop `cv` (l'objet JSON du schéma)
  et ne contient aucun texte du CV : c'est une fonction données -> page.
  Les règles communes (quoi afficher, liens sûrs, police, couleur) viennent
  de `../briques.js`, `../Contact.jsx` et `../Lien.jsx`.

  Placement des sections selon leur TYPE, pas leur nom, pour que les sections
  créées par l'utilisateur trouvent aussi leur place :
  - text et entries (récits, expériences...)  -> colonne principale
  - groups, levels et tags (listes courtes)   -> bandeau latéral
*/

const TYPES_DU_BANDEAU = ['groups', 'levels', 'tags']

// Une entrée : une expérience, une formation, un projet, une certification...
function Entree({ element }) {
  const { ligneDetail, puces, technologies } = detailsEntree(element)

  return (
    <div className="cv-entree">
      <p className="cv-poste">{element.title}</p>
      {ligneDetail && <p className="cv-detail">{ligneDetail}</p>}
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
            {valeursGroupe(groupe)}
          </p>
        ))}

      {section.type === 'levels' && (
        <ul>
          {elements.map((langue) => (
            <li key={langue.id}>{texteNiveau(langue)}</li>
          ))}
        </ul>
      )}

      {section.type === 'tags' && (
        <p>{elements.map((etiquette) => etiquette.value).join(', ')}</p>
      )}
    </section>
  )
}

// Coordonnées, liens et détails libres (permis, nationalité...).
// Rien n'est imprimé, titre compris, s'il n'y a rien à montrer.
function ContactBandeau({ person }) {
  const lignes = lignesContact(person)
  if (lignes.length === 0) return null

  return (
    <section>
      <h2>{fr.contact}</h2>
      <Contact lignes={lignes} className="cv-contact" />
    </section>
  )
}

function Moderne({ cv }) {
  const { person } = cv

  const { principales, cote: bandeau } = repartirSections(
    sectionsAffichees(cv),
    TYPES_DU_BANDEAU,
  )
  const photo = photoAffichee(cv)

  return (
    <article
      className="cv-feuille cv-moderne"
      style={styleFeuille(cv.design)}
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
        {photo && <img className="cv-photo" src={photo} alt="" />}

        <ContactBandeau person={person} />

        {bandeau.map(({ cle, section }) => (
          <SectionBandeau key={cle} cle={cle} section={section} />
        ))}
      </div>
    </article>
  )
}

export default Moderne
