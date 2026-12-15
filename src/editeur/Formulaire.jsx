import { useEffect, useState } from 'react'
import { fr } from '../textes/fr.js'
import { sectionMasquee } from '../cv/contenu.js'
import { estSectionPerso } from '../cv/sectionsPerso.js'
import { aUnRemplacement, estDansProfil, profilActif } from '../cv/profils.js'
import AjoutSection from './AjoutSection.jsx'
import Champ from './Champ.jsx'
import ChampPhoto from './ChampPhoto.jsx'
import ChoixVersion from './ChoixVersion.jsx'
import ListeDeChamps from './ListeDeChamps.jsx'
import ListeDEntrees from './ListeDEntrees.jsx'
import Reglages from './Reglages.jsx'
import Repliable from './Repliable.jsx'
import SectionPerso from './SectionPerso.jsx'

/*
  Panneau de saisie, à gauche de l'aperçu.

  Il ne garde aucune donnée à lui : il affiche le CV reçu et, quand
  l'utilisateur tape, il appelle les `actions` (changer, ajouter, retirer).
  C'est App qui remplace l'objet. Ainsi le formulaire et l'aperçu lisent
  toujours le même objet, et l'édition directe pourra s'y brancher plus tard.
*/

function InfosPersonnelles({ person, design, actions, titreRemplace }) {
  const champ = (cle, libelle, type, aide) => (
    <Champ
      id={`champ-${cle}`}
      libelle={libelle}
      type={type}
      aide={aide}
      exemple={fr.editeur.exemples[cle]}
      valeur={person[cle]}
      onChange={(valeur) => actions.changer(['person', cle], valeur)}
    />
  )

  return (
    <Repliable titre={fr.editeur.infosPersonnelles} ouvert>
      {champ('name', fr.editeur.nom)}
      {champ('title', fr.editeur.titre, undefined, fr.editeur.aides.titre)}
      {titreRemplace && <p className="reglage-aide">{titreRemplace}</p>}
      {champ('email', fr.editeur.email, 'email')}
      {champ('phone', fr.editeur.telephone, 'tel')}
      {champ('location', fr.editeur.lieu)}

      <ChampPhoto
        photo={person.photo}
        afficher={Boolean(design.showPhoto)}
        actions={actions}
      />

      <ListeDeChamps
        titre={fr.editeur.liens}
        chemin={['person', 'links']}
        elements={person.links}
        champs={[
          { cle: 'label', libelle: fr.editeur.lienNom, exemple: fr.editeur.exemples.lienNom },
          { cle: 'url', libelle: fr.editeur.lienAdresse, exemple: fr.editeur.exemples.lienAdresse },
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
          { cle: 'label', libelle: fr.editeur.detailNom, exemple: fr.editeur.exemples.detailNom },
          { cle: 'value', libelle: fr.editeur.detailValeur, exemple: fr.editeur.exemples.detailValeur },
        ]}
        prefixe="detail"
        libelleAjout={fr.editeur.ajouterDetail}
        actions={actions}
      />
    </Repliable>
  )
}

function ContenuCV({ cv, actions, cleOuverte, onAjoutee, onSupprimee }) {
  const { sections } = cv
  // Texte affiché sur un bloc dont la section n'est pas dans le CV (réglage `design.sections`).
  const repere = (cle) => (sectionMasquee(cv, cle) ? fr.editeur.masqueeDansCv : null)
  // Cases « Dans la version … » des projets et des compétences : elles lisent et changent le profil actif.
  const actif = profilActif(cv)
  const nomVersion = actif ? actif.profil.label || fr.profils.sansNom : ''
  const resumeRemplace = actif && aUnRemplacement(actif.profil, 'summary')
  const selectionPour = (cle) =>
    actif
      ? {
          nom: actif.profil.label || fr.profils.sansNom,
          coche: (id) => estDansProfil(actif.profil, cle, id),
          basculer: (id) => actions.basculerElement(cle, id),
        }
      : null

  return (
    <>
      <Repliable titre={fr.editeur.resume} repere={repere('summary')}>
        <Champ
          id="champ-resume"
          libelle={fr.editeur.resume}
          valeur={sections.summary?.content}
          aide={fr.editeur.aides.resume}
          exemple={fr.editeur.exemples.resume}
          multiline
          onChange={(valeur) => actions.changer(['sections', 'summary', 'content'], valeur)}
        />
        {resumeRemplace && (
          <p className="reglage-aide">{fr.editeur.version.resumeRemplace(nomVersion)}</p>
        )}
      </Repliable>

      {[
        ['experiences', fr.editeur.experiences, 'experience', fr.editeur.ajouterExperience],
        ['education', fr.editeur.formation, 'formation', fr.editeur.ajouterFormation],
        ['projects', fr.editeur.projets, 'projet', fr.editeur.ajouterProjet],
        ['certifications', fr.editeur.certifications, 'certification', fr.editeur.ajouterCertification],
      ].map(([cle, titre, prefixe, libelleAjout]) => (
        <Repliable key={cle} titre={titre} repere={repere(cle)}>
          <ListeDEntrees
            titre={titre}
            chemin={['sections', cle, 'items']}
            elements={sections[cle]?.items}
            prefixe={prefixe}
            libelleAjout={libelleAjout}
            libelles={fr.editeur.entrees[cle]}
            selection={cle === 'projects' ? selectionPour(cle) : null}
            actions={actions}
          />
        </Repliable>
      ))}
      <Repliable titre={fr.editeur.competences} repere={repere('skills')}>
        <ListeDeChamps
          titre={fr.editeur.groupesCompetences}
          chemin={['sections', 'skills', 'items']}
          elements={sections.skills?.items}
          champs={[{ cle: 'label', libelle: fr.editeur.categorieCompetence, exemple: fr.editeur.exemples.categorieCompetence }, { cle: 'values', libelle: fr.editeur.valeursCompetence, format: 'liste', exemple: fr.editeur.exemples.valeursCompetence }]}
          prefixe="competence"
          libelleAjout={fr.editeur.ajouterGroupeCompetences}
          avecVisibilite
          aide={fr.editeur.aides.competences}
          selection={selectionPour('skills')}
          actions={actions}
        />
      </Repliable>
      <Repliable titre={fr.editeur.langues} repere={repere('languages')}>
        <ListeDeChamps
          titre={fr.editeur.langues}
          chemin={['sections', 'languages', 'items']}
          elements={sections.languages?.items}
          champs={[{ cle: 'name', libelle: fr.editeur.nomLangue, exemple: fr.editeur.exemples.nomLangue }, { cle: 'level', libelle: fr.editeur.niveauLangue, exemple: fr.editeur.exemples.niveauLangue }]}
          prefixe="langue"
          libelleAjout={fr.editeur.ajouterLangue}
          avecVisibilite
          actions={actions}
        />
      </Repliable>
      <Repliable titre={fr.editeur.centresInteret} repere={repere('interests')}>
        <ListeDeChamps
          titre={fr.editeur.centresInteret}
          chemin={['sections', 'interests', 'items']}
          elements={sections.interests?.items}
          champs={[{ cle: 'value', libelle: fr.editeur.interet, exemple: fr.editeur.exemples.interet }]}
          prefixe="interet"
          libelleAjout={fr.editeur.ajouterInteret}
          avecVisibilite
          actions={actions}
        />
      </Repliable>
      {Object.keys(sections)
        .filter(estSectionPerso)
        .map((cle) => (
          <SectionPerso
            key={cle}
            cv={cv}
            cle={cle}
            selection={selectionPour(cle)}
            ouvert={cle === cleOuverte}
            actions={actions}
            onSupprimee={onSupprimee}
          />
        ))}
      <AjoutSection actions={actions} onAjoutee={onAjoutee} />
    </>
  )
}

function Formulaire({ cv, actions }) {
  // Section libre qui vient d'être créée : son bloc s'ouvre et le focus va sur son titre.
  // Après une suppression, le focus revient sur « Ajouter une section » (le bloc supprimé n'existe plus).
  const [cleOuverte, setCleOuverte] = useState(null)
  const [focus, setFocus] = useState(null)
  useEffect(() => {
    if (focus) document.getElementById(focus.cible)?.focus()
  }, [focus])

  const actif = profilActif(cv)
  const titreRemplace =
    actif && aUnRemplacement(actif.profil, 'title')
      ? fr.editeur.version.titreRemplace(actif.profil.label || fr.profils.sansNom)
      : null
  return (
    <aside className="panneau no-print" aria-label={fr.editeur.titrePanneau}>
      <ChoixVersion cv={cv} actions={actions} />
      <Reglages cv={cv} actions={actions} />
      <InfosPersonnelles
        person={cv.person}
        design={cv.design}
        actions={actions}
        titreRemplace={titreRemplace}
      />
      <ContenuCV
        cv={cv}
        actions={actions}
        cleOuverte={cleOuverte}
        onAjoutee={(cle) => {
          setCleOuverte(cle)
          setFocus({ cible: `champ-titre-${cle}` })
        }}
        onSupprimee={() => {
          setCleOuverte(null)
          setFocus({ cible: 'resume-ajout-section' })
        }}
      />
    </aside>
  )
}

export default Formulaire
