import { fr } from '../textes/fr.js'
import Champ from './Champ.jsx'
import ListeDeChamps from './ListeDeChamps.jsx'
import ListeDEntrees from './ListeDEntrees.jsx'
import Repliable from './Repliable.jsx'

/*
  Panneau de saisie, à gauche de l'aperçu.

  Il ne garde aucune donnée à lui : il affiche le CV reçu et, quand
  l'utilisateur tape, il appelle les `actions` (changer, ajouter, retirer).
  C'est App qui remplace l'objet. Ainsi le formulaire et l'aperçu lisent
  toujours le même objet, et l'édition directe pourra s'y brancher plus tard.
*/

function InfosPersonnelles({ person, actions }) {
  const champ = (cle, libelle, type) => (
    <Champ
      id={`champ-${cle}`}
      libelle={libelle}
      type={type}
      valeur={person[cle]}
      onChange={(valeur) => actions.changer(['person', cle], valeur)}
    />
  )

  return (
    <Repliable titre={fr.editeur.infosPersonnelles} ouvert>
      {champ('name', fr.editeur.nom)}
      {champ('title', fr.editeur.titre)}
      {champ('email', fr.editeur.email, 'email')}
      {champ('phone', fr.editeur.telephone, 'tel')}
      {champ('location', fr.editeur.lieu)}

      <ListeDeChamps
        titre={fr.editeur.liens}
        chemin={['person', 'links']}
        elements={person.links}
        champs={[
          { cle: 'label', libelle: fr.editeur.lienNom },
          { cle: 'url', libelle: fr.editeur.lienAdresse },
        ]}
        prefixe="lien"
        libelleAjout={fr.editeur.ajouterLien}
        actions={actions}
      />

      <ListeDeChamps
        titre={fr.editeur.details}
        chemin={['person', 'details']}
        elements={person.details}
        champs={[
          { cle: 'label', libelle: fr.editeur.detailNom },
          { cle: 'value', libelle: fr.editeur.detailValeur },
        ]}
        prefixe="detail"
        libelleAjout={fr.editeur.ajouterDetail}
        actions={actions}
      />
    </Repliable>
  )
}

function ContenuCV({ sections, actions }) {
  return (
    <>
      <Repliable titre={fr.editeur.resume}>
        <Champ
          id="champ-resume"
          libelle={fr.editeur.resume}
          valeur={sections.summary?.content}
          multiline
          onChange={(valeur) => actions.changer(['sections', 'summary', 'content'], valeur)}
        />
      </Repliable>

      {[
        ['experiences', fr.editeur.experiences, 'experience', fr.editeur.ajouterExperience],
        ['education', fr.editeur.formation, 'formation', fr.editeur.ajouterFormation],
        ['projects', fr.editeur.projets, 'projet', fr.editeur.ajouterProjet],
        ['certifications', fr.editeur.certifications, 'certification', fr.editeur.ajouterCertification],
      ].map(([cle, titre, prefixe, libelleAjout]) => (
        <Repliable key={cle} titre={titre}>
          <ListeDEntrees
            titre={titre}
            chemin={['sections', cle, 'items']}
            elements={sections[cle]?.items}
            prefixe={prefixe}
            libelleAjout={libelleAjout}
            actions={actions}
          />
        </Repliable>
      ))}
      <Repliable titre={fr.editeur.competences}>
        <ListeDeChamps
          titre={fr.editeur.groupesCompetences}
          chemin={['sections', 'skills', 'items']}
          elements={sections.skills?.items}
          champs={[{ cle: 'label', libelle: fr.editeur.categorieCompetence }, { cle: 'values', libelle: fr.editeur.valeursCompetence, format: 'liste' }]}
          prefixe="competence"
          libelleAjout={fr.editeur.ajouterGroupeCompetences}
          actions={{
            ...actions,
            changer: actions.changer,
          }}
        />
      </Repliable>
      <Repliable titre={fr.editeur.langues}>
        <ListeDeChamps
          titre={fr.editeur.langues}
          chemin={['sections', 'languages', 'items']}
          elements={sections.languages?.items}
          champs={[{ cle: 'name', libelle: fr.editeur.nomLangue }, { cle: 'level', libelle: fr.editeur.niveauLangue }]}
          prefixe="langue"
          libelleAjout={fr.editeur.ajouterLangue}
          actions={actions}
        />
      </Repliable>
      <Repliable titre={fr.editeur.centresInteret}>
        <ListeDeChamps
          titre={fr.editeur.centresInteret}
          chemin={['sections', 'interests', 'items']}
          elements={sections.interests?.items}
          champs={[{ cle: 'value', libelle: fr.editeur.interet }]}
          prefixe="interet"
          libelleAjout={fr.editeur.ajouterInteret}
          actions={actions}
        />
      </Repliable>
    </>
  )
}

function Formulaire({ cv, actions }) {
  return (
    <aside className="panneau no-print" aria-label={fr.editeur.titrePanneau}>
      <InfosPersonnelles person={cv.person} actions={actions} />
      <ContenuCV sections={cv.sections} actions={actions} />
    </aside>
  )
}

export default Formulaire
