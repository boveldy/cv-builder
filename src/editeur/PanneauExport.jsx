import { useEffect, useRef, useState } from 'react'
import { nomDeFichier } from '../cv/fichier.js'
import { fr } from '../textes/fr.js'
import { useDepassement } from './useDepassement.js'

const ONGLETS = [
  { cle: 'pdf', libelle: fr.export.ongletPdf },
  { cle: 'json', libelle: fr.export.ongletJson },
]

/*
  Panneau d'export (ordinateur) : deux onglets, PDF et Mes données (JSON).
  Il ne fait rien lui-même : il affiche l'état et appelle les actions reçues,
  ce qui permettra de réutiliser le même contenu dans la fenêtre modale du mobile (étape 5).
  Les onglets suivent le modèle ARIA : flèches gauche/droite pour passer de l'un à l'autre.
*/
function PanneauExport({
  cv,
  nomPdf,
  onNomPdf,
  onPdf,
  onExporterJson,
  onImporter,
  onFermer,
}) {
  const [onglet, setOnglet] = useState('pdf')
  const titre = useRef(null)
  const boutons = useRef({})
  const depasse = useDepassement(cv)

  // À l'ouverture, le focus va au titre : le clavier et les lecteurs d'écran arrivent dans le panneau.
  useEffect(() => {
    titre.current?.focus()
  }, [])

  function toucheOnglet(evenement) {
    const pas = { ArrowRight: 1, ArrowLeft: -1 }[evenement.key]
    if (!pas) return
    evenement.preventDefault()
    const position = ONGLETS.findIndex((o) => o.cle === onglet)
    const suivant = ONGLETS[(position + pas + ONGLETS.length) % ONGLETS.length].cle
    setOnglet(suivant)
    boutons.current[suivant]?.focus()
  }

  return (
    <aside
      id="panneau-export"
      className="panneau-export no-print"
      aria-labelledby="export-titre"
      onKeyDown={(evenement) => {
        if (evenement.key === 'Escape') onFermer()
      }}
    >
      <div className="export-tete">
        <h2 id="export-titre" tabIndex={-1} ref={titre}>
          {fr.export.titre}
        </h2>
        <button
          type="button"
          className="export-fermer"
          aria-label={fr.export.fermer}
          onClick={onFermer}
        >
          ×
        </button>
      </div>

      <div
        role="tablist"
        aria-label={fr.export.formats}
        className="export-onglets"
        onKeyDown={toucheOnglet}
      >
        {ONGLETS.map(({ cle, libelle }) => (
          <button
            key={cle}
            ref={(element) => {
              boutons.current[cle] = element
            }}
            type="button"
            role="tab"
            id={`onglet-${cle}`}
            aria-selected={onglet === cle}
            aria-controls={`volet-${cle}`}
            tabIndex={onglet === cle ? 0 : -1}
            onClick={() => setOnglet(cle)}
          >
            {libelle}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="volet-pdf"
        aria-labelledby="onglet-pdf"
        className="export-volet"
        hidden={onglet !== 'pdf'}
      >
        <h3>{fr.export.verifications}</h3>
        <ul className="export-verifs">
          <li className={depasse ? 'verif-alerte' : 'verif-ok'}>
            <span aria-hidden="true">{depasse ? '!' : '✓'}</span>{' '}
            {depasse ? fr.export.plusDUnePage : fr.export.unePage}
          </li>
          <li className="verif-ok">
            <span aria-hidden="true">✓</span> {fr.export.formatA4}
          </li>
          <li className="verif-ok">
            <span aria-hidden="true">✓</span> {fr.export.texteSelectionnable}
          </li>
        </ul>

        <div className="champ">
          <label htmlFor="nom-pdf">{fr.export.nomFichier}</label>
          <input
            id="nom-pdf"
            type="text"
            value={nomPdf}
            autoComplete="off"
            aria-describedby="aide-nom-pdf"
            onChange={(evenement) => onNomPdf(evenement.target.value)}
          />
          <p id="aide-nom-pdf" className="export-aide">
            {fr.export.aideNom}
          </p>
        </div>

        <button
          type="button"
          className="bouton-principal export-bouton"
          aria-describedby="aide-pdf"
          onClick={onPdf}
        >
          {fr.application.telechargerPdf}
        </button>
        <p id="aide-pdf" className="export-aide">
          {fr.application.aidePdf}
        </p>
      </div>

      <div
        role="tabpanel"
        id="volet-json"
        aria-labelledby="onglet-json"
        className="export-volet"
        hidden={onglet !== 'json'}
      >
        <p>{fr.export.jsonExplication}</p>
        <p className="export-rappel">{fr.export.jsonRappel}</p>
        <button
          type="button"
          className="bouton-principal export-bouton"
          onClick={onExporterJson}
        >
          {fr.export.exporterJson}
        </button>
        <p className="export-aide">{fr.export.nomJson(nomDeFichier(cv))}</p>
        <button
          type="button"
          className="bouton-secondaire export-bouton"
          onClick={onImporter}
        >
          {fr.export.importerJson}
        </button>
      </div>
    </aside>
  )
}

export default PanneauExport
