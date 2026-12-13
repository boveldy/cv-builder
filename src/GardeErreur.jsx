import { Component } from 'react'
import { fr } from './textes/fr.js'

/*
  Attrape une erreur d'affichage dans la partie qu'il entoure, pour qu'un
  problème dans le formulaire ou l'aperçu ne laisse pas une page blanche.
  La barre du haut (importer, exporter) reste utilisable.

  `surveille` : quand cette valeur change (le CV a été modifié ou remplacé),
  on retente l'affichage.

  React n'offre cette fonction que sous forme de classe.
*/
class GardeErreur extends Component {
  state = { erreur: null }

  static getDerivedStateFromError(erreur) {
    return { erreur }
  }

  componentDidUpdate(anciennesProps) {
    if (this.state.erreur && anciennesProps.surveille !== this.props.surveille) {
      this.setState({ erreur: null })
    }
  }

  render() {
    if (!this.state.erreur) return this.props.children

    return (
      <div className="message message-erreur no-print" role="alert">
        <div>
          <p>
            <strong>{fr.erreur.titre}</strong>
          </p>
          <p>{fr.erreur.aide}</p>
          <button
            type="button"
            className="bouton-secondaire"
            onClick={() => this.setState({ erreur: null })}
          >
            {fr.erreur.reessayer}
          </button>
        </div>
      </div>
    )
  }
}

export default GardeErreur
