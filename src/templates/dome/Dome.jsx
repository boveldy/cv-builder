import './Dome.css'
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
  Modèle « dôme » : colonne latérale avec le nom dans un bloc coloré arrondi en
  bas, la photo cerclée, le contact, puis un bloc coloré arrondi en haut.
  Titres de la colonne principale précédés d'une pastille.

  Ordre dans le HTML = ordre de lecture (nom, contenu, puis colonne latérale) ;
  la grille CSS place la colonne latérale à gauche.
*/

const TYPES_DU_COTE = ['groups', 'levels', 'tags']

function Entree({ element }) {
  const { lieu, periode, puces, technologies } = detailsEntree(element)

  return (
    <div className="cd-entree">
      <div className="cd-tete">
        <p className="cd-poste">{element.title}</p>
        {periode && <p className="cd-detail">{periode}</p>}
      </div>
      {lieu && <p className="cd-detail">{lieu}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cd-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cd-detail">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

// Les cinq types de sections ; la colonne et le style du titre viennent du parent.
function Section({ cle, section }) {
  const elements = section.type === 'text' ? [] : elementsVisibles(section)

  return (
    <section className="cd-section">
      <h2 className="cd-rubrique">{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'entries' &&
        elements.map((element) => (
          <Entree key={element.id} element={element} />
        ))}

      {section.type === 'groups' &&
        elements.map((groupe) => (
          <p key={groupe.id} className="cd-groupe">
            <strong>{groupe.label}</strong>
            {groupe.label && ' : '}
            {valeursGroupe(groupe)}
          </p>
        ))}

      {section.type === 'levels' && (
        <ul className="cd-liste">
          {elements.map((langue) => (
            <li key={langue.id}>{texteNiveau(langue)}</li>
          ))}
        </ul>
      )}

      {section.type === 'tags' && (
        <ul className="cd-liste">
          {elements.map((etiquette) => (
            <li key={etiquette.id}>{etiquette.value}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Dome({ cv }) {
  const { person } = cv
  const { principales, cote } = repartirSections(
    sectionsAffichees(cv),
    TYPES_DU_COTE,
  )
  const photo = photoAffichee(cv)
  const lignes = lignesContact(person)

  return (
    <article className="cv-feuille cv-dome" style={styleFeuille(cv.design)}>
      <header className="cd-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="cd-titre">{person.title}</p>}
        {photo && <img className="cd-photo" src={photo} alt="" />}
      </header>

      <div className="cd-contenu">
        {principales.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>

      <div className="cd-cote">
        {lignes.length > 0 && (
          <section className="cd-contact">
            <h2 className="cd-titre-contact">{fr.contact}</h2>
            <Contact lignes={lignes} className="cd-liste" />
          </section>
        )}

        {cote.length > 0 && (
          <div className="cd-bas">
            {cote.map(({ cle, section }) => (
              <Section key={cle} cle={cle} section={section} />
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

export default Dome
