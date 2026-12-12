/*
  Textes français qui ne font pas partie des données du CV :
  titres par défaut des sections, mots fixes des modèles, noms des mois.

  Un champ `title` à null dans les données veut dire « utiliser le titre d'ici ».
  Pour ajouter l'anglais plus tard, on créera un fichier `en.js` de même forme.
*/

export const fr = {
  aujourdhui: "aujourd'hui",
  contact: 'Contact',

  titresSections: {
    summary: 'Profil',
    experiences: 'Expériences',
    education: 'Formation',
    projects: 'Projets',
    certifications: 'Certifications',
    skills: 'Compétences',
    languages: 'Langues',
    interests: "Centres d'intérêt",
  },

  mois: [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.',
  ],
}
