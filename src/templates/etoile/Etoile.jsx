import './Etoile.css'
import Contact from '../Contact.jsx'
import Lien from '../Lien.jsx'
import {
  detailsEntree,
  lignesContact,
  photoAffichee,
  repartirSections,
  styleFeuille,
  texteNiveau,
} from '../briques.js'
import { fr } from '../../textes/fr.js'
import {
  elementsVisibles,
  sectionsAffichees,
  textesNonVides,
  titreSection,
} from '../../cv/contenu.js'

/*
  Modèle « étoile » : colonne latérale teintée avec la photo et le contact,
  grand nom, trait vertical avec un repère devant chaque titre, compétences
  en étiquettes.

  Ordre dans le HTML = ordre de lecture (nom, contenu, puis colonne latérale) ;
  la grille CSS place la colonne latérale à gauche.
*/

const TYPES_DU_COTE = ['levels', 'tags']

function Entree({ element }) {
  const { ligneDetail, puces, technologies } = detailsEntree(element)

  return (
    <div className="ce-entree">
      <p className="ce-poste">{element.title}</p>
      {ligneDetail && <p className="ce-detail">{ligneDetail}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="ce-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="ce-detail">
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
    <section className="ce-section">
      <h2 className="ce-rubrique">{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'entries' &&
        elements.map((element) => (
          <Entree key={element.id} element={element} />
        ))}

      {section.type === 'groups' &&
        elements.map((groupe) => (
          <div key={groupe.id} className="ce-groupe">
            {groupe.label && <p className="ce-poste">{groupe.label}</p>}
            <ul className="ce-etiquettes">
              {textesNonVides(groupe.values).map((valeur, i) => (
                <li key={i}>{valeur}</li>
              ))}
            </ul>
          </div>
        ))}

      {section.type === 'levels' && (
        <ul className="ce-liste">
          {elements.map((langue) => (
            <li key={langue.id}>{texteNiveau(langue)}</li>
          ))}
        </ul>
      )}

      {section.type === 'tags' && (
        <ul className="ce-liste">
          {elements.map((etiquette) => (
            <li key={etiquette.id}>{etiquette.value}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Etoile({ cv }) {
  const { person } = cv
  const { principales, cote } = repartirSections(
    sectionsAffichees(cv),
    TYPES_DU_COTE,
  )
  const photo = photoAffichee(cv)
  const lignes = lignesContact(person)

  return (
    <article className="cv-feuille cv-etoile" style={styleFeuille(cv.design)}>
      <header className="ce-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="ce-titre">{person.title}</p>}
      </header>

      <div className="ce-contenu">
        {principales.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>

      <div className="ce-cote">
        {photo && <img className="ce-photo" src={photo} alt="" />}
        {lignes.length > 0 && (
          <section className="ce-section">
            <h2 className="ce-rubrique">{fr.contact}</h2>
            <Contact lignes={lignes} className="ce-liste" />
          </section>
        )}
        {cote.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>
    </article>
  )
}

export default Etoile
