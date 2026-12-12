import './App.css'

function App() {
  return (
    <main className="page">
      <section className="carte">
        <h1>CV Builder</h1>
        <p className="aide">
          Test des jetons de design : les couleurs, rayons et espacements
          viennent de <code>tokens.css</code>.
        </p>
        <div className="actions">
          <button type="button" className="bouton-principal">
            Bouton principal
          </button>
          <button type="button" className="bouton-contour">
            Bouton secondaire
          </button>
        </div>
        <p className="alerte alerte-attention">
          Attention : ton CV dépasse une page.
        </p>
      </section>
    </main>
  )
}

export default App
