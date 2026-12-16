import './Menthe.css'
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
import { fr } from '../../textes/fr.js'
import {
  elementsVisibles,
  sectionsAffichees,
  titreSection,
} from '../../cv/contenu.js'

/*
  Modèle « menthe » : nom en haut, profil dans un bandeau teinté, colonne droite
  teintée sur toute la hauteur avec la photo et le contact.

  Placement selon le type et l'ordre choisi, jamais le nom :
    - le premier texte va dans le bandeau ;
    - les sections à entrées alternent : 1re à gauche, 2e à droite, etc. ;
    - catégories et autres textes à gauche, niveaux et listes à droite.
*/

function repartir(sections) {
  const profil = sections.find(({ section }) => section.type === 'text')
  const gauche = []
  const droite = []
  let rangEntrees = 0

  for (const element of sections) {
    if (element === profil) continue
    const { type } = element.section
    if (type === 'entries') {
      ;(rangEntrees % 2 === 0 ? gauche : droite).push(element)
      rangEntrees += 1
    } else if (type === 'levels' || type === 'tags') droite.push(element)
    else gauche.push(element)
  }

  return { profil, gauche, droite }
}

function Entree({ element }) {
  const { ligneDetail, puces, technologies } = detailsEntree(element)

  return (
    <div className="cm-entree">
      <p className="cm-poste">{element.title}</p>
      {ligneDetail && <p className="cm-detail">{ligneDetail}</p>}
      {element.text && <p>{element.text}</p>}
      {puces.length > 0 && (
        <ul>
          {puces.map((puce, i) => (
            <li key={i}>{puce}</li>
          ))}
        </ul>
      )}
      {technologies.length > 0 && (
        <p className="cm-detail">{technologies.join(' · ')}</p>
      )}
      {element.link && (
        <p className="cm-detail">
          <Lien url={element.link} />
        </p>
      )}
    </div>
  )
}

function Section({ cle, section }) {
  const elements = section.type === 'text' ? [] : elementsVisibles(section)

  return (
    <section className="cm-section">
      <h2>{titreSection(cle, section)}</h2>

      {section.type === 'text' && <p>{section.content}</p>}

      {section.type === 'entries' &&
        elements.map((element) => (
          <Entree key={element.id} element={element} />
        ))}

      {section.type === 'groups' && (
        <div className="cm-groupes">
          {elements.map((groupe) => (
            <div key={groupe.id} className="cm-groupe">
              <p className="cm-poste">{groupe.label}</p>
              <p>{valeursGroupe(groupe)}</p>
            </div>
          ))}
        </div>
      )}

      {section.type === 'levels' && (
        <ul className="cm-simple">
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

function Menthe({ cv }) {
  const { person } = cv
  const { profil, gauche, droite } = repartir(sectionsAffichees(cv))
  const photo = photoAffichee(cv)
  const lignes = lignesContact(person)

  return (
    <article className="cv-feuille cv-menthe" style={styleFeuille(cv.design)}>
      <header className="cm-entete">
        <h1>{person.name}</h1>
        {person.title && <p className="cm-titre">{person.title}</p>}
      </header>

      {profil && (
        <div className="cm-bande cm-section">
          <h2>{titreSection(profil.cle, profil.section)}</h2><p>{profil.section.content}</p>
        </div>
      )}

      <div className="cm-gauche">
        {gauche.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>

      <div className="cm-droite">
        {photo && <img className="cm-photo" src={photo} alt="" />}

        {lignes.length > 0 && (
          <section className="cm-section">
            <h2>{fr.contact}</h2>
            <Contact lignes={lignes} className="cm-simple" />
          </section>
        )}

        {droite.map(({ cle, section }) => (
          <Section key={cle} cle={cle} section={section} />
        ))}
      </div>
    </article>
  )
}

export default Menthe
