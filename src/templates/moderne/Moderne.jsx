import './Moderne.css'

/*
  Modèle « moderne » : bandeau latéral coloré + colonne principale.
  Version 1 : texte fixe, pour valider la mise en page.
  Étape suivante : remplacer le texte par les données du CV.
*/
function Moderne() {
  return (
    <article className="cv-moderne" style={{ '--cv-accent': '#1f4e79' }}>
      <aside className="cv-bandeau">
        <div className="cv-photo" />

        <h2>Contact</h2>
        <p>
          prenom.nom@exemple.com
          <br />
          +000 00 000 00 00
          <br />
          Ville, Pays
        </p>

        <h2>Compétences</h2>
        <ul>
          <li>JavaScript, React</li>
          <li>Python, SQL</li>
          <li>Analyse de données</li>
          <li>Git, GitHub</li>
        </ul>

        <h2>Langues</h2>
        <ul>
          <li>Français : langue maternelle</li>
          <li>Anglais : intermédiaire</li>
        </ul>
      </aside>

      <main className="cv-contenu">
        <h1>Prénom Nom</h1>
        <p className="cv-titre">
          Étudiant en informatique, à la recherche d&apos;un stage
        </p>

        <h2 className="cv-section">Profil</h2>
        <p>
          Exemple fictif de résumé. Étudiant motivé, à l&apos;aise avec les
          données et le développement web, qui cherche un stage pour appliquer
          ses connaissances sur un projet concret.
        </p>

        <h2 className="cv-section">Expériences</h2>
        <p className="cv-poste">Stagiaire développeur</p>
        <p className="cv-detail">Entreprise Exemple, Ville · 2026</p>
        <ul>
          <li>
            Développement d&apos;une page de suivi pour une équipe de dix
            personnes.
          </li>
          <li>Nettoyage et analyse d&apos;un jeu de données de 50 000 lignes.</li>
        </ul>

        <h2 className="cv-section">Formation</h2>
        <p className="cv-poste">Licence 3 Informatique, parcours Big Data</p>
        <p className="cv-detail">Université Exemple, Ville · 2024 à 2027</p>

        <h2 className="cv-section">Projets</h2>
        <p className="cv-poste">Générateur de CV</p>
        <ul>
          <li>
            Outil gratuit qui produit un CV en PDF directement dans le
            navigateur.
          </li>
        </ul>
      </main>
    </article>
  )
}

export default Moderne
