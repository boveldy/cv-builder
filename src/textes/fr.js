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

  // Boutons de la barre et messages d'erreur de l'import.
  fichier: {
    exporter: 'Exporter (JSON)',
    importer: 'Importer (JSON)',
    importeOk: 'CV importé.',
    tropGros: 'Ce fichier est trop volumineux (5 Mo au maximum).',
    illisible: "Ce fichier n'est pas du JSON valide.",
    pasUnCv: "Ce fichier n'a pas la forme d'un CV de cet outil.",
    versionInconnue: "Ce fichier vient d'une version plus récente de l'outil.",
    champ: (nom) => `Champ manquant ou invalide : ${nom}.`,
  },

  // Panneau de l'éditeur (formulaire à gauche de l'aperçu).
  editeur: {
    titrePanneau: 'Mon CV',
    infosPersonnelles: 'Informations personnelles',
    nom: 'Nom',
    titre: 'Titre ou poste recherché',
    email: 'Email',
    telephone: 'Téléphone',
    lieu: 'Ville, pays',
    liens: 'Liens',
    lienNom: 'Nom du lien',
    lienAdresse: 'Adresse (https://...)',
    ajouterLien: 'Ajouter un lien',
    details: 'Détails',
    detailNom: 'Intitulé',
    detailValeur: 'Valeur',
    ajouterDetail: 'Ajouter un détail',
    supprimer: 'Supprimer',
    supprimerElement: (liste, numero) =>
      `Supprimer l'élément ${numero} de la liste « ${liste} »`,
    confirmerSuppression: 'Supprimer cet élément ? Cette action est définitive.',
    titreConfirmation: 'Confirmer la suppression',
    annuler: 'Annuler',
    taches: 'Tâches / réalisations',
    tache: 'Tâche',
    ajouterTache: 'Ajouter une tâche',
    technologies: 'Technologies (séparées par des virgules)',
    competences: 'Compétences',
    groupesCompetences: 'Catégories de compétences',
    categorieCompetence: 'Catégorie',
    valeursCompetence: 'Compétences (séparées par des virgules)',
    ajouterGroupeCompetences: 'Ajouter une catégorie',
    langues: 'Langues',
    nomLangue: 'Langue',
    niveauLangue: 'Niveau',
    ajouterLangue: 'Ajouter une langue',
    centresInteret: "Centres d'intérêt",
    interet: "Centre d'intérêt",
    ajouterInteret: "Ajouter un centre d'intérêt",
    resume: 'Résumé',
    experiences: 'Expériences',
    formation: 'Formation',
    projets: 'Projets',
    certifications: 'Certifications',
    ajouterExperience: 'Ajouter une expérience',
    ajouterFormation: 'Ajouter une formation',
    ajouterProjet: 'Ajouter un projet',
    ajouterCertification: 'Ajouter une certification',
    entreeTitre: 'Titre ou poste',
    entreeSousTitre: 'Entreprise ou établissement',
    entreeLieu: 'Lieu',
    entreeDebut: 'Date de début',
    entreeFin: 'Date de fin',
    entreeDescription: 'Description',
    entreeLien: 'Lien (https://...)',
    entreeEnCours: "J'occupe encore ce poste / cette formation est en cours",
  },
}
