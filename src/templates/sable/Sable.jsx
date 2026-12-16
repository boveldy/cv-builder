import './Sable.css'
import Contact from '../Contact.jsx'
import Lien from '../Lien.jsx'
import {
  detailsEntree,
  lignesContact,
  photoAffichee,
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
  Modèle « sable » : en-tête avec photo ronde et profil, coordonnées en ligne,
  puis un bloc principal teinté et une colonne à droite.

  Placement selon le type et l'ordre choisi, jamais le nom :
    - le premier texte va dans l'en-tête ;
    - les sections à entrées alternent : 1re à gauche, 2e à droite, etc. ;
    - les autres textes à gauche, les listes à droite.
*/

function repartir(sections) {
  const profil = sections.find(({ section }) => section.type === 'text')
  const gauche = []
  const droite = []
  let rangEntrees = 0

  for (const element of sections) {
    if (element === profil) continue
    const { type } = element.section
    if (type === 'text') gauche.push(element)
    else if (type === 'entries') {
      ;(rangEntrees % 2 === 0 ? gauche : droite).push(element)
      rangEntrees += 1
    } else droite.push(element)
  }

  return { profil, gauche, droite }
}

function Entree({ element }) {
  const { lieu, periode, puces, technologies } = detailsEntree(element)

  return (
    <div className="cs-entree">
      {periode && <p className="cs-detail">{periode}</p>}
      <p className="cs-poste">{element.title}</p>
      {lieu && <p className="cs-poste">{lieu}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cs-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cs-detail">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

function Section({ cle, section }) {
  const elements = section.type === 'text' ? [] : elementsVisibles(section)

  return (
    <section className="cs-section">
      <h2>{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'entries' &&
        elements.map((element) => (
          <Entree key={element.id} element={element} />
        ))}

      {section.type === 'groups' && (
        <ul>
          {elements.map((groupe) => (
            <li key={groupe.id}>
              <strong>{groupe.label}</strong>
              {groupe.label && ' : '}
              {valeursGroupe(groupe)}
            </li>
          ))}
        </ul>
      )}

      {section.type === 'levels' && (
        <ul>
          {elements.map((langue) => (
            <li key={langue.id}>{texteNiveau(langue)}</li>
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

function Sable({ cv }) {
  const { person } = cv
  const { profil, gauche, droite } = repartir(sectionsAffichees(cv))
  const photo = photoAffichee(cv)
  const lignes = lignesContact(person)

  return (
    <article className="cv-feuille cv-sable" style={styleFeuille(cv.design)}>
      <header className="cs-entete">
        {photo && <img className="cs-photo" src={photo} alt="" />}
        <div>
          <h1>{person.name}</h1>
          {person.title && <p className="cs-titre">{person.title}</p>}
          {profil && (<><h2>{titreSection(profil.cle, profil.section)}</h2><p>{profil.section.content}</p></>)}
        </div>
      </header>

      <Contact lignes={lignes} className="cs-contact" />

      <div className="cs-corps">
        <div className="cs-gauche">
          {gauche.map(({ cle, section }) => (
            <Section key={cle} cle={cle} section={section} />
          ))}
        </div>
        <div className="cs-droite">
          {droite.map(({ cle, section }) => (
            <Section key={cle} cle={cle} section={section} />
          ))}
        </div>
      </div>
    </article>
  )
}

export default Sable
