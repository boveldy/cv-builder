/*
  Textes français qui ne font pas partie des données du CV :
  titres par défaut des sections, mots fixes des modèles, noms des mois.

  Un champ `title` à null dans les données veut dire « utiliser le titre d'ici ».
  Pour ajouter l'anglais plus tard, on créera un fichier `en.js` de même forme.
*/

// Libellés communs aux quatre sections « entrées » ; chaque section ajoute ou remplace les siens.
const libellesEntreeCommuns = {
  lieu: 'Lieu',
  debut: 'Date de début',
  fin: 'Date de fin',
  description: 'Description',
  lien: 'Lien (https://...)',
  technologies: null, // pas de champ « technologies » sauf si la section en définit un
}

export const fr = {
  aujourdhui: "aujourd'hui",
  contact: 'Contact',

  // Profils (versions d'un même CV). Le nom du profil créé par défaut ; la personne peut le renommer.
  profils: {
    principal: 'Principal',
    sansNom: 'Sans nom',
    // Nom proposé à une version dupliquée ; la personne le change ensuite.
    copie: (nom) => `${nom} (copie)`,
  },

  // Barre du haut et messages de l'application.
  application: {
    nom: 'CV Builder',
    // Le PDF passe par la fenêtre d'impression du navigateur : on le dit sous le bouton.
    telechargerPdf: 'Enregistrer en PDF',
    aidePdf: 'Dans la fenêtre qui s’ouvre, choisissez « Enregistrer au format PDF ».',
    fermerMessage: 'Fermer le message',
  },

  // Modèles de CV : nom et courte description (clé = clé de `MODELES` dans src/templates/index.js).
  modeles: {
    titre: 'Modèle',
    // Filtres de la galerie (affichés quand il y a beaucoup de modèles) ; clé = famille du manifeste.
    filtre: 'Afficher les modèles',
    familles: {
      toutes: 'Tous',
      sobre: 'Sobres',
      colonnes: 'Deux colonnes',
      creatif: 'Créatifs',
    },
    moderne: {
      nom: 'Moderne',
      description: 'Bandeau coloré à gauche, deux colonnes',
    },
    classique: {
      nom: 'Classique',
      description: 'Une colonne sobre, pour les logiciels de tri',
    },
    pilules: {
      nom: 'Pilules',
      description: 'Colonne latérale, en-tête coloré, titres en pilules',
    },
    arche: {
      nom: 'Arche',
      description: 'Deux colonnes, photo et contact dans une arche',
    },
    sable: {
      nom: 'Sable',
      description: 'Photo en en-tête, bloc teinté et colonne à droite',
    },
    menthe: {
      nom: 'Menthe',
      description: 'Profil en bandeau, colonne droite teintée avec photo',
    },
    marge: {
      nom: 'Marge',
      description: 'Une colonne, titres dans la marge, pour les logiciels de tri',
    },
    plume: {
      nom: 'Plume',
      description: 'Nom manuscrit, photo et colonne séparée par un trait',
    },
    dome: {
      nom: 'Dôme',
      description: 'Deux colonnes, blocs arrondis et photo cerclée',
    },
    etoile: {
      nom: 'Étoile',
      description: 'Grand nom, colonne teintée et repères en étoile',
    },
    accueilAide:
      "S'applique à un CV vide ou à l'exemple. Un CV repris ou importé garde son modèle, modifiable ensuite dans l'éditeur.",
  },

  informationsPersonnelles: 'Informations personnelles',

  // Panneau d'export (ordinateur) : onglets PDF et Mes données (JSON).
  export: {
    ouvrir: 'Exporter',
    titre: 'Exporter',
    fermer: "Fermer le panneau d'export",
    formats: "Format d'export",
    ongletPdf: 'PDF',
    ongletJson: 'Mes données (JSON)',
    verifications: 'Vérifications',
    unePage: 'Le CV tient sur 1 page',
    plusDUnePage: 'Le CV dépasse 1 page : ce qui dépasse sera coupé',
    formatA4: 'Format A4',
    texteSelectionnable: 'Texte sélectionnable',
    nomFichier: 'Nom du fichier',
    aideNom: 'Le navigateur ajoute .pdf à la fin.',
    jsonExplication:
      'Le fichier JSON contient toutes vos informations. Il permet de reprendre votre CV plus tard, de le copier sur un autre ordinateur ou d’en garder une copie de sécurité.',
    jsonRappel:
      'Gardez-le : si les données de ce navigateur sont effacées, c’est le seul moyen de retrouver votre CV.',
    exporterJson: 'Exporter mes données',
    importerJson: 'Importer un fichier',
    nomJson: (nom) => `Nom du fichier : ${nom}`,
  },

  // État de la sauvegarde automatique dans le navigateur (barre du haut).
  sauvegarde: {
    ok: 'Enregistré dans ce navigateur',
    echec:
      "Enregistrement impossible dans ce navigateur : exportez votre CV en JSON pour ne rien perdre.",
  },

  // Avertissement affiché au-dessus de l'aperçu quand le CV dépasse une page.
  alertePage: {
    titre: 'Votre CV dépasse une page.',
    aide: 'Ce qui dépasse sera coupé dans le PDF. Raccourcissez des textes ou supprimez des éléments pour que tout tienne.',
  },

  // Écran d'accueil : promesses, puis choix du point de départ.
  accueil: {
    titre: 'Un CV propre en moins de 10 minutes',
    intro:
      'Écrivez votre contenu avec un aperçu en direct, puis téléchargez votre PDF. Rien à installer, rien à créer.',
    promesses: ['Gratuit', 'Sans compte', 'Données gardées chez vous'],
    parOuCommencer: 'Par où commencer ?',
    continuer: {
      titre: 'Continuer mon CV',
      texte: (nom) =>
        nom
          ? `Reprendre le CV de ${nom}, enregistré dans ce navigateur.`
          : 'Reprendre le CV enregistré dans ce navigateur.',
    },
    zero: {
      titre: 'Partir de zéro',
      texte: 'Un CV vide, vous remplissez tout vous-même.',
    },
    exemple: {
      titre: "Partir d'un exemple",
      texte: 'Un CV fictif déjà rempli, pour voir comment ça marche.',
    },
    importer: {
      titre: 'Importer un fichier',
      texte: 'Reprendre un CV exporté avant, au format JSON.',
    },
    remplacerTitre: 'Remplacer le CV enregistré ?',
    remplacerMessage:
      'Un CV est déjà enregistré dans ce navigateur. Il sera remplacé dès que vous modifierez le nouveau. Pour le garder, choisissez « Continuer mon CV » puis exportez-le en JSON.',
    remplacer: 'Remplacer',
    retour: "retour à l'accueil",
  },

  titresSections: {
    summary: 'Profil',
    experiences: 'Expériences',
    education: 'Formation',
    projects: 'Projets',
    certifications: 'Certifications',
    skills: 'Compétences',
    languages: 'Langues',
    interests: "Centres d'intérêt",
    // Titre d'une section créée par l'utilisateur dont il a vidé le titre.
    sansTitre: 'Section sans titre',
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
    importeOk: 'CV importé.',
    tropGros: 'Ce fichier est trop volumineux (5 Mo au maximum).',
    illisible: "Ce fichier n'est pas du JSON valide.",
    pasUnCv: "Ce fichier n'a pas la forme d'un CV de cet outil.",
    versionInconnue: "Ce fichier vient d'une version plus récente de l'outil.",
    champ: (nom) => `Champ manquant ou invalide : ${nom}.`,
    idEnDouble: (nom) => `Identifiant en double : ${nom}.`,
    autresProblemes: (nombre) =>
      nombre === 1 ? 'Et 1 autre problème.' : `Et ${nombre} autres problèmes.`,
  },

  // Affiché à la place d'une partie de l'application qui a planté.
  erreur: {
    titre: "Une erreur est survenue dans cette partie de l'application.",
    aide: "Le CV est toujours en mémoire : exportez-le en JSON pour le garder, ou importez un autre fichier.",
    reessayer: 'Réessayer',
  },

  // Panneau de l'éditeur (formulaire à gauche de l'aperçu).
  editeur: {
    titrePanneau: 'Mon CV',
    // Titre de page pour les lecteurs d'écran (non affiché).
    titreEcran: 'Éditeur de CV',
    // Petit écran : deux onglets pour passer du formulaire à l'aperçu.
    vues: {
      groupe: 'Affichage',
      formulaire: 'Formulaire',
      apercu: 'Aperçu',
      apercuDepasse: 'Dépasse 1 page',
    },
    masqueeDansCv: 'Masquée dans le CV',
    // Choix de la version (profil) affichée dans l'aperçu et le PDF.
    version: {
      titre: 'Version du CV',
      libelle: 'Version affichée',
      nom: 'Nom de la version',
      dupliquer: 'Dupliquer cette version',
      supprimer: 'Supprimer cette version',
      derniereVersion: 'Il faut garder au moins une version : celle-ci ne peut pas être supprimée.',
      confirmerSuppression: (nom) =>
        `Supprimer la version « ${nom} » ? Son choix de projets et de compétences sera perdu. Le contenu de votre CV et les autres versions ne changent pas.`,
      aide: "Une version montre une partie de votre contenu. Dans « Projets » et « Compétences », décochez un élément pour le retirer de cette version : il n'est pas effacé. Pour créer une autre version, dupliquez celle-ci puis renommez-la.",
      // Titre et résumé propres à une version (`overrides`).
      textesPropres: 'Titre et résumé de cette version',
      titrePropre: 'Titre propre à cette version',
      titreDeLaVersion: 'Titre de cette version',
      resumePropre: 'Résumé propre à cette version',
      resumeDeLaVersion: 'Résumé de cette version',
      propreAide:
        'Décoché, le CV utilise le titre et le résumé de votre contenu. Coché, cette version a les siens : le texte du CV, lui, ne change pas.',
      // Affiché sous « Titre » et « Résumé » du formulaire quand la version affichée a son propre texte.
      titreRemplace: (nom) =>
        `La version « ${nom} » a son propre titre : modifiez-le dans « Version du CV » pour changer l'aperçu.`,
      resumeRemplace: (nom) =>
        `La version « ${nom} » a son propre résumé : modifiez-le dans « Version du CV » pour changer l'aperçu.`,
    },
    // Sections créées par l'utilisateur (clé `custom-…`).
    sectionsPerso: {
      titre: 'Ajouter une section',
      aide: 'Créez une section à vous (Publications, Bénévolat...). Elle est ajoutée à la fin du CV ; dans « Réglages du CV », vous pouvez la masquer ou la déplacer.',
      nomDeLaSection: 'Nom de la section',
      exemple: 'Bénévolat',
      type: 'Type de contenu',
      ajouter: 'Ajouter la section',
      types: {
        entries: 'Entrées avec dates (comme les expériences)',
        groups: 'Catégories avec liste (comme les compétences)',
        levels: 'Éléments avec niveau (comme les langues)',
        tags: 'Liste simple (comme les centres d’intérêt)',
        text: 'Paragraphe de texte',
      },
      titreDeLaSection: 'Titre de la section',
      supprimer: 'Supprimer cette section',
      titreConfirmation: 'Supprimer la section ?',
      confirmerSuppression: (nom) =>
        `Supprimer la section « ${nom} » et tout son contenu ? Cette action est définitive. Pour seulement la cacher, décochez-la dans « Réglages du CV ».`,
      texte: 'Texte',
      ajouterElement: 'Ajouter un élément',
      ajouterCategorie: 'Ajouter une catégorie',
      categorie: 'Catégorie',
      valeurs: 'Éléments (séparés par des virgules)',
      nom: 'Nom',
      niveau: 'Niveau',
      valeur: 'Élément',
      // Libellés des champs d'une entrée (même forme que `fr.editeur.entrees`).
      entrees: {
        ...libellesEntreeCommuns,
        entree: 'Élément',
        titre: 'Titre',
        sousTitre: 'Sous-titre',
        enCours: 'En cours',
        technologies: 'Mots-clés (séparés par des virgules)',
      },
    },
    // Case d'un élément : `nom` = nom de la version, `element` = nom de l'élément (lu par les lecteurs d'écran).
    dansLaVersion: (nom) => `Dans la version « ${nom} »`,
    dansLaVersionElement: (nom, element) => `Dans la version « ${nom} » : ${element}`,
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
    libelleMois: 'Mois',
    libelleAnnee: 'Année',

    // Aides sous les champs et exemples grisés dans les champs vides (voir Champ.jsx).
    aides: {
      titre: 'Le poste que vous visez, en quelques mots.',
      resume: 'Deux à quatre phrases : qui vous êtes, ce que vous savez faire, ce que vous cherchez.',
      taches: 'Une phrase par tâche, qui commence par un verbe (« Développé… », « Mis en place… »). Ajoutez un chiffre quand vous en avez un.',
      competences: 'Regroupez par catégories : c’est plus lisible qu’une longue liste.',
    },
    exemples: {
      name: 'Camille Martin',
      title: 'Développeuse web junior',
      email: 'camille.martin@exemple.fr',
      phone: '06 12 34 56 78',
      location: 'Lyon, France',
      lienNom: 'Portfolio',
      lienAdresse: 'https://monsite.exemple.fr',
      detailNom: 'Permis',
      detailValeur: 'B',
      resume: 'Développeuse web junior, diplômée en 2026, à l’aise avec React et les bases de données. Je cherche un premier poste dans une équipe produit.',
      categorieCompetence: 'Langages',
      valeursCompetence: 'JavaScript, Python, SQL',
      nomLangue: 'Anglais',
      niveauLangue: 'Courant (C1)',
      interet: 'Photographie',
    },

    // Réglages : couleur et sections (affichage et ordre).
    reglages: {
      titre: 'Réglages du CV',
      couleur: 'Couleur',
      couleurs: {
        bleu: 'Bleu',
        turquoise: 'Turquoise',
        vert: 'Vert',
        ardoise: 'Ardoise',
        violet: 'Violet',
        bordeaux: 'Bordeaux',
        orange: 'Orange',
        noir: 'Noir',
      },
      police: 'Police',
      policeAide:
        'Polices de votre ordinateur : le rendu peut varier un peu d’un appareil à l’autre.',
      sections: 'Sections du CV',
      sectionsAide:
        'Cochez pour afficher une section, utilisez les flèches pour changer l’ordre. Une section décochée garde son contenu.',
      monter: (titre) => `Monter la section ${titre}`,
      descendre: (titre) => `Descendre la section ${titre}`,
    },

    // Photo du CV (informations personnelles).
    photo: {
      titre: 'Photo',
      choisir: 'Choisir une photo',
      changer: 'Changer la photo',
      retirer: 'Retirer la photo',
      afficher: 'Afficher la photo dans le CV',
      aide: 'PNG, JPEG ou WebP. La photo est recadrée en carré au centre et réduite ; elle reste dans votre navigateur.',
      erreurs: {
        type: 'Format non accepté : choisissez une image PNG, JPEG ou WebP.',
        taille: 'Cette image est trop lourde (10 Mo au maximum).',
        illisible: "Cette image n'a pas pu être lue.",
      },
    },
    aucun: '—',

    // Libellés des champs d'une entrée, selon la section (clé = clé de la section).
    entrees: {
      experiences: {
        ...libellesEntreeCommuns,
        entree: 'Expérience',
        titre: 'Poste',
        sousTitre: 'Entreprise',
        enCours: "J'occupe encore ce poste",
        technologies: 'Outils et technologies (séparés par des virgules)',
        exemples: {
          titre: 'Développeuse web',
          sousTitre: 'Atelier Numérique',
          lieu: 'Lyon',
          description: 'Le contexte et votre rôle, en une ou deux phrases.',
          tache: 'Développé un tableau de bord utilisé par 40 clients',
          technologies: 'React, Node.js, Git',
        },
      },
      education: {
        ...libellesEntreeCommuns,
        entree: 'Formation',
        titre: 'Diplôme ou formation',
        sousTitre: 'Établissement',
        description: 'Description (mention, option, matières...)',
        enCours: 'Cette formation est en cours',
        exemples: {
          titre: 'Licence professionnelle Développement web',
          sousTitre: 'Université Lyon 1',
          lieu: 'Lyon',
          description: 'Mention bien, option cybersécurité',
        },
      },
      projects: {
        ...libellesEntreeCommuns,
        entree: 'Projet',
        titre: 'Nom du projet',
        sousTitre: 'Cadre (école, personnel, stage...)',
        enCours: 'Ce projet est en cours',
        technologies: 'Technologies (séparées par des virgules)',
        exemples: {
          titre: 'Application de suivi de budget',
          sousTitre: 'Projet personnel',
          description: 'Ce que fait le projet, en une phrase.',
          tache: 'Ajouté l’import automatique des relevés bancaires',
          technologies: 'React, SQLite',
        },
      },
      certifications: {
        ...libellesEntreeCommuns,
        entree: 'Certification',
        titre: 'Nom de la certification',
        sousTitre: 'Organisme',
        debut: "Date d'obtention",
        fin: "Date d'expiration",
        enCours: 'Cette certification est toujours valide',
        exemples: {
          titre: 'AWS Cloud Practitioner',
          sousTitre: 'Amazon Web Services',
        },
      },
    },
  },
}
