# Étapes du projet

Chaque étape produit quelque chose qui **fonctionne**, pour pouvoir s'arrêter à n'importe quel moment avec un projet présentable. L'effort est indiqué en ordre de grandeur : S = quelques heures, M = quelques jours, L = une à deux semaines.

Mise à jour : cocher les cases au fur et à mesure.

## Étape 0 : Cadrage (S)
- [x] Relire et valider le cahier des charges (12/12)
- [ ] Choisir le nom définitif du projet
- [x] Choisir la licence (MIT)
- [x] Choisir la stack technique (React)
- [x] Tester 2 ou 3 méthodes de génération du PDF dans le navigateur et garder la plus fidèle (12/12 : impression navigateur + styles `@page` / `@media print` retenue, test dans `experiences/test-pdf/`, rendu fidèle à l'aperçu ; autres méthodes écartées car texte non sélectionnable)
- [x] Dessiner rapidement les écrans (12/12 : accueil C, éditeur A puis C plus tard, téléchargement C sur ordinateur / A sur mobile ; voir `docs/ECRANS.md`)

## Étape 1 : Socle (M)
- [x] Définir l'identité visuelle (12/12 : ambiance 1 « sobre et professionnelle », voir `docs/IDENTITE_VISUELLE.md`)
- [x] Définir le schéma de données JSON (12/12 : voir `docs/SCHEMA_DONNEES.md`, cinq types de sections, champ `version`)
- [x] Un fichier d'exemple pré-rempli, **avec des données fictives** (12/12 : `exemples/cv-exemple.json`)
- [x] Créer le projet React (avec Vite) et y poser les jetons de design (12/12 : projet Vite + React + ESLint ; jetons dans `src/tokens.css`, styles globaux dans `src/index.css`, page de démo de Vite supprimée)
- [x] Un premier modèle de CV en HTML/CSS, A4, une page : modèle « moderne », deux colonnes avec bandeau latéral (12/12 : composant `src/templates/moderne/` avec du texte fixe, CSS d'impression commun dans `src/impression.css` ; aperçu et PDF d'une page validés)
- [x] Rendu du modèle à partir des données (12/12 : `Moderne` reçoit le CV en prop et affiche `exemples/cv-exemple.json` ; logique commune dans `src/cv/`, textes français dans `src/textes/fr.js` ; aperçu validé)
- [x] Export et import JSON (12/12 : `src/cv/fichier.js` avec validation de la structure, migration par `version`, champs inconnus conservés, limite de 5 Mo ; boutons provisoires dans la barre ; testé dans le navigateur)

**Livrable** : une page qui affiche un CV à partir d'un fichier JSON.

## Étape 2 : Éditeur (L)
- [x] Formulaire complet (infos, expériences, formations, projets, compétences, langues, certifications). Fait en 3 temps : (1) infos personnelles, liens et détails : fait le 12/12 ; (2) résumé et sections en entrées (expériences, formations, projets, certifications) : fait le 12/12 ; (3) compétences, langues, centres d'intérêt : fait le 13/12. Relecture sécurité et conformité du 13/12 faite, avec 5 corrections (contenu vide, validation de l'import, sections manquantes, dates en deux listes, charte et dialogue : voir `memoire.md`). Repère « Masquée dans le CV » sur les blocs dont la section n'est pas visible dans le design (13/12)
- [x] Aperçu en direct (12/12 : le CV est un seul objet dans l'état de `App` ; `src/cv/modifier.js` change un champ sans toucher à l'original ; `src/editeur/Formulaire.jsx` demande les changements ; testé avec le champ « Nom »)
- [x] Alerte de dépassement d'une page (13/12 : `src/editeur/AlertePage.jsx` compare la hauteur du contenu à celle de la feuille `.cv-feuille` (A4, `overflow: hidden`, définie dans `src/impression.css`), sans connaître la mise en page du modèle ; `src/cv/page.js` pour le calcul, tolérance de 3 px ; hors impression, jetons `--warning`, textes dans `fr.js` ; testée avec un vrai PDF ; vaut pour des modèles d'une page)
- [x] Sauvegarde automatique dans le navigateur (13/12 : validée par moi dans le navigateur ; `src/cv/stockage.js` (`enregistrerCv`, `chargerCv`, CV stocké sous la forme du JSON exporté et relu par `lireCv`), `src/editeur/useSauvegardeAuto.js` (écriture 400 ms après la dernière modification, et à la fermeture de l'onglet), indicateur « Enregistré dans ce navigateur » dans la barre, message d'échec si le stockage est plein ou refusé ; au démarrage, le CV enregistré remplace l'exemple)
- [x] Écran d'accueil (13/12 : variante C, validée par moi dans le navigateur ; `src/Accueil.jsx` et `Accueil.css`, `App.jsx` alterne accueil et éditeur (`src/EcranEditeur.jsx`), `cvVide()` dans `src/cv/structure.js` ; promesses, 4 entrées (continuer mon CV si un CV est enregistré, partir de zéro, d'un exemple, importer un JSON), confirmation avant de remplacer un CV enregistré, nom de l'application cliquable pour revenir à l'accueil. Reporté : le choix du modèle (un seul modèle pour l'instant, à l'étape 3) et les textes grisés du CV vide dans l'aperçu)
- [x] Photo (13/12 : validée par moi dans le navigateur ; `src/cv/photo.js` (vérification du fichier, recadrage carré centré, réduction à 400 px, JPEG en data URL ; fond blanc pour les PNG transparents) avec tests, `src/editeur/ChampPhoto.jsx` dans les informations personnelles : choisir, changer, retirer (= « sans photo »), case « Afficher la photo dans le CV » (`design.showPhoto`) ; PNG, JPEG ou WebP, 10 Mo au maximum avant réduction. Pas de recadrage manuel : le rond vient du CSS du modèle)
- [x] Réglages : couleur, ordre et visibilité des sections (13/12 : validés par moi dans le navigateur ; bloc « Réglages du CV » en haut du formulaire (src/editeur/Reglages.jsx) : palette de 8 couleurs au contraste vérifié par test (design.accent), et une liste des sections avec case « afficher » et flèches haut/bas (design.sections) ; logique et tests dans src/cv/reglages.js. Choix : la visibilité est dans cette liste et non sur chaque bloc ; le repère « Masquée dans le CV » reste sur les blocs. Couleur libre non proposée, pour garantir la lisibilité)

**Livrable** : un utilisateur peut remplir son CV de A à Z et le retrouver à sa prochaine visite.

## Étape 3 : PDF et modèles (L)
- [x] Téléchargement d'un PDF unique, texte sélectionnable (la fenêtre d'impression du navigateur est inévitable avec cette méthode : libellé « Enregistrer en PDF » et petite aide « choisir *Enregistrer au format PDF* » ; nom de fichier proposé à partir du nom du CV). Fait le 13/12, validé par moi dans le navigateur : bouton « Enregistrer en PDF » avec son aide dessous (`fr.application.aidePdf`, reliée au bouton par `aria-describedby`) ; `enregistrerPdf(cv)` dans `src/EcranEditeur.jsx` règle `document.title` sur `titreDuPdf(cv)` (`src/cv/fichier.js`, ex. `cv-elodie-ndiaye`) le temps de l'impression, puis le remet à `afterprint` ; 1 test de plus
- [x] Vérifier que le PDF correspond à l'aperçu (13/12 : test automatique avec Edge sans interface, réglages d'impression par défaut (sans graphiques d'arrière-plan), sur 5 CV : exemple, autre couleur, avec photo, trop long, vide. Résultat : toujours 1 page A4, même mise en page que l'aperçu, couleurs de fond et photo imprimées, texte sélectionnable ; écart de 0,13 à 0,14 % des pixels (finesse du texte), 1,18 % pour le CV trop long (texte dense), coupe identique en bas de page. Pas testé : Firefox et Safari, voir l'étape 5)
- [x] Écran de téléchargement sur ordinateur : panneau latéral (variante C de `docs/ECRANS.md`) avec deux onglets, PDF et Mes données (JSON) ; nom du fichier, vérifications simples (une page ou plus, texte sélectionnable), rappel de garder le fichier JSON ; reprend `enregistrerPdf` et `titreDuPdf` de la case 1 et remplace les boutons PDF et Exporter de la barre. La version mobile (fenêtre modale, variante A) est faite à l'étape 5. Fait et validé par moi dans le navigateur le 13/12 : `src/editeur/PanneauExport.jsx` (onglets ARIA, vérifications une page / A4 / texte sélectionnable, nom du PDF modifiable nettoyé par `nomPdfValide` dans `src/cv/fichier.js`, onglet JSON avec export, import et rappel), `src/editeur/useDepassement.js` (mesure partagée avec `AlertePage`), un seul bouton « Exporter » dans la barre ; Importer est passé dans l'onglet JSON ; textes dans `fr.export`
- [x] 2e modèle « classique » : sobre, une colonne, compatible ATS (le 1er modèle est le « moderne » à bandeau latéral, voir l'étape 1). Fait et validé par moi le 13/12 : `src/templates/classique/` (`Classique.jsx`, `Classique.css`), une colonne, ordre de lecture = ordre visuel (nom, titre, contact sur une ligne, puis sections dans l'ordre choisi), dates à droite du titre, pas de photo ; `src/templates/index.js` (registre `MODELES`, `cleDuModele` : un nom inconnu retombe sur « moderne ») ; `src/templates/Lien.jsx` (lien sûr, partagé avec `Moderne`) ; `EcranEditeur` choisit le modèle selon `design.template`. Test PDF automatique (Edge) : 1 page A4 sur l'exemple et un CV vide, alerte de dépassement déclenchée sur un CV trop long, texte extrait dans le bon ordre (nom, titre, contact, profil...). Pas encore de sélecteur dans l'interface (case « Choix du modèle ») : pour l'essayer, exporter le JSON, mettre `"template": "classique"` dans `design`, puis réimporter
- [x] 3e modèle original « pilules ». Fait et validé par moi dans le navigateur le 13/12 : `src/templates/pilules/` (`Pilules.jsx`, `Pilules.css`), inspiré de la disposition d'un CV de référence (colonne latérale colorée, grand en-tête coloré à droite, titres en pilules, langues avec trait de niveau, outils en étiquettes) sans reprendre ses données, textes, photo ni éléments graphiques ; sections placées selon leur type (text, levels, tags dans la colonne latérale ; entries et groups dans la colonne principale) ; ordre dans le HTML = ordre de lecture (nom, contenu, puis colonne latérale), la grille CSS place la colonne à gauche, ce qui règle aussi le point d'ordre de lecture du PDF pour ce modèle ; inscrit dans `MODELES` (`src/templates/index.js`) et `fr.modeles`. Lint, 79 tests et build OK ; test PDF Edge pas encore fait
- [x] Choix du modèle avec aperçu (aussi sur l'écran d'accueil, reporté de l'étape 2). Fait et validé par moi dans le navigateur le 13/12 : `src/editeur/ChoixModele.jsx` et `.css` (une carte par modèle de `MODELES`, boutons radio, miniature dessinée par le vrai composant du modèle réduit par CSS `scale`, `inert` et `aria-hidden` sur la miniature), placé d'abord en tête du bloc « Réglages du CV », puis retiré de l'éditeur à ma demande (13/12) : il ne reste que sur l'accueil, au-dessus des points de départ (CV d'exemple) ; sur l'accueil, le modèle s'applique à « Partir de zéro » et « Partir d'un exemple » (`avecModele` dans `src/cv/structure.js`), un CV repris ou importé garde le sien ; `useDepassement` mesure maintenant `.zone-apercu .cv-feuille` (les miniatures portent aussi `.cv-feuille`) ; textes dans `fr.modeles`. Avatar illustré sur le CV d'exemple (13/12, à ma demande) : dessin original `exemples/avatar-exemple.svg`, converti en PNG et embarqué dans `src/cv/avatarExemple.js` (data URL), posé par `exemplePourModele(cle)` (`src/cv/exemple.js`) seulement pour les modèles qui affichent une photo (`src/templates/photo.js` : moderne et pilules, pas classique) et jamais par-dessus une photo déjà présente ; `exemples/cv-exemple.json` non modifié ; `ChoixModele` reçoit `cvPour(cle)` au lieu de `cv` ; 4 tests de plus (83). Test automatique (Edge) : choix sur l'accueil appliqué, changement dans l'éditeur appliqué, une seule feuille à l'impression, 1 page de PDF, aucune erreur console
- [x] Choix de police (13/12 : décision V1 = polices du système avec repli, 6 polices : Arial, Verdana, Trebuchet MS, Georgia, Times New Roman, Courier New ; fait et validé par moi dans le navigateur le 13/12 : `src/cv/polices.js` (`POLICES`, `cleDePolice`, `pilePolice` : une valeur inconnue n'est jamais effacée, le rendu retombe sur Arial) avec `polices.test.js` (87 tests au total), les 3 modèles lisent la variable `--cv-font` posée en ligne sur leur feuille, sélecteur (boutons radio, chaque police affichée dans sa police) dans « Réglages du CV », texte d'aide « le rendu peut varier d'un appareil à l'autre » ; lint et build OK. Test PDF avec les 6 polices reporté à l'étape 5 (décision du 13/12). Amélioration possible plus tard : polices hébergées avec le site, voir l'étape 8)

**Livrable** : un CV complet, dans 3 modèles, téléchargeable en PDF.

## Étape 4 : Versions du CV (M)
- [ ] Profils : plusieurs versions d'un même CV. Fait le 14/12, validé par moi le 14/12 pour le modèle de données (la case reste ouverte tant qu'il n'y a pas d'interface) : modèle de données (schéma version 2, voir `docs/SCHEMA_DONNEES.md`) : `profiles` toujours non vide, `meta.activeProfile`, profil « Principal » créé par la migration 1 → 2 (`migrerCv` dans `src/cv/fichier.js`, `src/cv/version.js`) et par `completerCv` ; import qui valide la forme des profils ; `src/cv/profils.js` (`profilActif`, `cvDuProfil` : titre, résumé et sélection) branché sur l'aperçu et le PDF dans `EcranEditeur`. Pas encore d'interface : le profil actif ne se change qu'en éditant le JSON (cases suivantes)
- [x] Choisir quels projets et compétences apparaissent pour chaque version. Fait et validé par moi dans le navigateur le 14/12 : bloc « Version du CV » en tête du formulaire (`src/editeur/ChoixVersion.jsx` : choisit le profil actif, donc la version montrée par l'aperçu et le PDF) ; case « Dans la version … » sur chaque projet et chaque groupe de compétences (`src/editeur/CaseVersion.jsx`, nom accessible avec le nom de l'élément) ; logique dans `src/cv/profils.js` (`estDansProfil`, `basculerDansProfil` : décocher crée la liste des autres éléments dans `selection`, tout recocher la retire ; `choisirProfil`) avec tests. Décocher ne supprime rien : le contenu reste dans le formulaire et dans les autres versions. Limites : un élément ajouté dans une version qui a une liste n'y apparaît pas tant qu'on ne le coche pas ; la sélection se fait par groupe de compétences, pas par compétence ; `overrides` (titre, résumé) pas encore modifiables
- [ ] Dupliquer, renommer, supprimer une version
- [ ] Sections créées par l'utilisateur (« Publications », « Bénévolat »...) : clé `custom-…`, titre libre et l'un des cinq types de sections ; ajout, renommage et suppression avec confirmation (voir `docs/SCHEMA_DONNEES.md`)

## Étape 5 : Finitions (M)
- [ ] Interface utilisable sur téléphone (dont l'écran de téléchargement en fenêtre modale, variante A de `docs/ECRANS.md`, et les onglets Formulaire / Aperçu)
- [ ] Adaptation à différentes tailles d'écran d'ordinateur (petit portable, écran standard, grand écran) : l'éditeur paraît « bizarre » sur mon PC (13/12) ; relever d'abord le problème avec une capture et la largeur de l'écran, puis corriger la grille formulaire / aperçu, le panneau d'export (l'aperçu défile horizontalement sous environ 1540 px quand il est ouvert) et la taille de la feuille A4 affichée. Constat du 13/12 (capture à 100 %) : la feuille A4 s'affiche en taille réelle (794 px), elle tient tout juste sur mon écran et est coupée à droite avec un zoom du navigateur ou une fenêtre étroite. À faire : « ajuster à la largeur » (l'aperçu rétrécit la feuille pour tenir dans la zone, par CSS, sans toucher au PDF ni à `useDepassement`), éventuellement un réglage de zoom de l'aperçu (ajuster / 100 %)
- [ ] Accessibilité (clavier, contrastes, libellés)
- [ ] Tests sur Chrome, Edge, Firefox, Safari
- [ ] Test PDF automatique (Edge sans interface) avec les 6 polices sur les 3 modèles : 1 page A4, texte sélectionnable, alerte de dépassement avec les polices larges (Verdana, Courier New) ; test PDF du modèle « pilules » à faire aussi
- [ ] Messages d'aide et exemples dans le formulaire
- [ ] Test avec 3 à 5 personnes qui n'ont jamais vu l'outil, puis corrections

## Étape 6 : Lancement (S)
- [ ] README complet avec captures d'écran
- [ ] Licence ajoutée au dépôt
- [ ] Vérifier qu'**aucune donnée personnelle** n'est dans le dépôt ni dans son historique
- [ ] Publication sur GitHub Pages
- [ ] Rendre le dépôt public
- [ ] Présenter le projet sur mon portfolio, LinkedIn et GitHub

## Étape 7 : Version en ligne de commande (S à M)
Pour les développeurs : installer et lancer l'outil en local avec une commande (fonction F18). Même code que la version web, seule la façon de le livrer change.
- [ ] Ajouter la commande dans `package.json` (champ `bin`) : un petit programme qui lance un serveur local
- [ ] Ce serveur sert le dossier produit par le « build » (les mêmes fichiers que ceux de GitHub Pages)
- [ ] Port fixé par défaut, ouverture automatique du navigateur, message clair dans le terminal
- [ ] Vérifier que la sauvegarde automatique et l'export JSON marchent aussi en local
- [ ] Tester `npx` dans un dossier vide, sur une machine ou un compte propre
- [ ] Publier sur npm (nom libre, version, fichiers inclus)
- [ ] Ajouter au README la section « Installation et lancement en ligne de commande », avec la version de Node.js nécessaire
- [ ] Vérifier que le paquet publié ne contient aucune donnée personnelle

**Livrable** : un développeur tape une commande, et l'outil s'ouvre dans son navigateur.

## Étape 8 : Après le lancement
- [ ] Mode d'édition directe sur l'aperçu (F19), au choix de l'utilisateur
- [ ] Version anglaise (interface et modèles)
- [ ] Adaptation à une offre : coller une offre, score de correspondance, mots-clés manquants
- [ ] Suggestions de reformulation (IA)
- [ ] Nouveaux modèles
- [ ] Polices hébergées avec le site (fichiers `.woff2` sous licence libre, type SIL OFL) pour un rendu identique sur tous les ordinateurs, à la place ou en complément des polices du système de la V1
- [ ] Lettre de motivation
