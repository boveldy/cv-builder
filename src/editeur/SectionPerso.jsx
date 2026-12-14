import { useState } from 'react'
import { sectionMasquee, titreSection } from '../cv/contenu.js'
import { fr } from '../textes/fr.js'
import Champ from './Champ.jsx'
import DialogueConfirmation from './DialogueConfirmation.jsx'
import ListeDeChamps from './ListeDeChamps.jsx'
import ListeDEntrees from './ListeDEntrees.jsx'
import Repliable from './Repliable.jsx'

/*
  Le bloc du formulaire d'une section créée par l'utilisateur (clé `custom-…`).

  Le titre se modifie ; le contenu se saisit comme celui d'une section standard du même type
  (entrées, catégories, niveaux, liste simple ou texte). On peut supprimer la section, avec
  confirmation : son contenu est alors perdu (contrairement à la masquer, dans les réglages).

  - cle        : la clé de la section dans `cv.sections`
  - selection  : (facultatif) { nom, coche(id), basculer(id) } : cases « Dans la version … »
  - ouvert     : le bloc est ouvert au premier affichage (la section vient d'être créée)
  - onSupprimee: appelée après la suppression (pour replacer le focus)
*/
function SectionPerso({ cv, cle, selection, ouvert, actions, onSupprimee }) {
  const textes = fr.editeur.sectionsPerso
  const [aSupprimer, setASupprimer] = useState(false)
  const section = cv.sections[cle]
  const titre = titreSection(cle, section)
  const chemin = ['sections', cle, 'items']

  function supprimer() {
    setASupprimer(false)
    actions.supprimerSection(cle)
    onSupprimee()
  }

  let contenu = null
  if (section.type === 'text') {
    contenu = (
      <Champ
        id={`champ-texte-${cle}`}
        libelle={textes.texte}
        valeur={section.content}
        multiline
        onChange={(valeur) => actions.changer(['sections', cle, 'content'], valeur)}
      />
    )
  } else if (section.type === 'entries') {
    contenu = (
      <ListeDEntrees
        titre={titre}
        chemin={chemin}
        elements={section.items}
        prefixe="element"
        libelleAjout={textes.ajouterElement}
        libelles={textes.entrees}
        selection={selection}
        actions={actions}
      />
    )
  } else {
    const parType = {
      groups: {
        champs: [
          { cle: 'label', libelle: textes.categorie },
          { cle: 'values', libelle: textes.valeurs, format: 'liste' },
        ],
        libelleAjout: textes.ajouterCategorie,
      },
      levels: {
        champs: [
          { cle: 'name', libelle: textes.nom },
          { cle: 'level', libelle: textes.niveau },
        ],
        libelleAjout: textes.ajouterElement,
      },
      tags: {
        champs: [{ cle: 'value', libelle: textes.valeur }],
        libelleAjout: textes.ajouterElement,
      },
    }[section.type]
    if (parType) {
      contenu = (
        <ListeDeChamps
          titre={titre}
          chemin={chemin}
          elements={section.items}
          champs={parType.champs}
          prefixe="element"
          libelleAjout={parType.libelleAjout}
          avecVisibilite
          selection={section.type === 'groups' ? selection : null}
          actions={actions}
        />
      )
    }
  }

  return (
    <Repliable
      titre={titre}
      ouvert={ouvert}
      repere={sectionMasquee(cv, cle) ? fr.editeur.masqueeDansCv : null}
    >
      <Champ
        id={`champ-titre-${cle}`}
        libelle={textes.titreDeLaSection}
        valeur={section.title}
        onChange={(valeur) => actions.changer(['sections', cle, 'title'], valeur)}
      />
      <p className="reglage-aide">{textes.types[section.type]}</p>

      {contenu}

      <button
        type="button"
        className="bouton-supprimer"
        onClick={() => setASupprimer(true)}
      >
        {textes.supprimer}
      </button>
      <DialogueConfirmation
        ouvert={aSupprimer}
        titre={textes.titreConfirmation}
        message={textes.confirmerSuppression(titre)}
        onAnnuler={() => setASupprimer(false)}
        onConfirmer={supprimer}
      />
    </Repliable>
  )
}

export default SectionPerso
