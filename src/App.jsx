import cv from '../exemples/cv-exemple.json'
import Moderne from './templates/moderne/Moderne.jsx'
import './App.css'

function App() {
  return (
    <div className="espace">
      <header className="barre no-print">
        <strong>CV Builder</strong>
        <button
          type="button"
          className="bouton-principal"
          onClick={() => window.print()}
        >
          Télécharger en PDF
        </button>
      </header>

      <main className="zone-apercu">
        <Moderne cv={cv} />
      </main>
    </div>
  )
}

export default App
