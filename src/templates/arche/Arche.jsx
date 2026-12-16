import './Arche.css'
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
  Modèle « arche » : en-tête gris, colonne latérale grise avec la photo et le
  contact dans un bloc arrondi en haut, titres de section en bandeaux.

  Ordre dans le HTML = ordre de lecture (nom, contenu, puis colonne latérale) ;
  la grille CSS place la colonne latérale à gauche.
*/

const TYPES_DU_COTE = ['groups', 'levels', 'tags']

function Entree({ element }) {
  const { ligneDetail, puces, technologies } = detailsEntree(element)

  return (
    <div className="ca-entree">
      <p className="ca-poste">{element.title}</p>
      {ligneDetail && <p className="ca-detail">{ligneDetail}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="ca-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="ca-detail">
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
    <section className="ca-section">
      <h2 className="ca-bandeau">{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'entries' &&
        elements.map((element) => (
          <Entree key={element.id} element={element} />
        ))}

      {section.type === 'groups' &&
        elements.map((groupe) => (
          <p key={groupe.id} className="ca-groupe">
            <strong>{groupe.label}</strong>
            {groupe.label && ' : '}
            {valeursGroupe(groupe)}
          </p>
        ))}

      {section.type === 'levels' && (
        <ul className="ca-liste">
          {elements.map((langue) => (
            <li key={langue.id}>{texteNiveau(langue)}</li>
          ))}
        </ul>
      )}

      {section.type === 'tags' && (
        <ul className="ca-liste">
          {elements.map((etiquette) => (
            <li key={etiquette.id}>{etiquette.value}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Arche({ cv }) {
  const { person } = cv
  const { principales, cote } = repartirSections(
    sectionsAffichees(cv),
    TYPES_DU_COTE,
  )
  const photo = photoAffichee(cv)
  const lignes = lignesContact(person)

  return (
    <article className="cv-feuille cv-arche" style={styleFeuille(cv.design)}>
      <header className="ca-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="ca-titre">{person.title}</p>}
      </header>

      <div className="ca-contenu">
        {principales.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>

      <div className="ca-cote">
        {(photo || lignes.length > 0) && (
          <div className="ca-arc">
            {photo && <img className="ca-photo" src={photo} alt="" />}
            {lignes.length > 0 && (
              <section>
                <h2 className="ca-titre-contact">{fr.contact}</h2>
                <Contact lignes={lignes} className="ca-liste" />
              </section>
            )}
          </div>
        )}

        <div className="ca-bas">
          {cote.map(({ cle, section }) => (
            <Section key={cle} cle={cle} section={section} />
          ))}
        </div>
      </div>
    </article>
  )
}

export default Arche
