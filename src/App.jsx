import { useState } from 'react'
import Accueil from './Accueil.jsx'
import EcranEditeur from './EcranEditeur.jsx'

// Deux écrans : l'accueil, puis l'éditeur.
// `cvDepart` est null sur l'accueil, sinon le CV avec lequel l'éditeur démarre.
function App() {
  const [cvDepart, setCvDepart] = useState(null)

  if (cvDepart === null) return <Accueil onCommencer={setCvDepart} />

  return (
    <EcranEditeur cvDepart={cvDepart} onAccueil={() => setCvDepart(null)} />
  )
}

export default App
