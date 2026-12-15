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
- [x] Choix de police (13/12 : décision V1 = polices du système avec repli, 6 polices : Arial, Verdana, Trebuchet MS, Georgia, Times New Roman, Courier New ; fait et validé par moi dans le navigateur le 13/12 : `src/cv/polices.js` (`POLICES`, `cleDePolice`, `pilePolice` : une valeur inconnue n'est jamais effacée, le rendu retombe sur Arial) avec `polices.test.js` (87 tests au total), les 3 modèles lisent la variable `--cv-font` posée en ligne sur leur feuille, sélecteur (boutons radio, chaque police affichée dans sa police) dans « Réglages du CV », texte d'aide « le rendu peut varier d'un appareil à l'autre » ; lint et build OK. Test PDF avec les 6 polices reporté à l'étape 5 (décision du 13/12). Amélioration possible plus tard : polices hébergées avec le site, voir l'étape 11)

**Livrable** : un CV complet, dans 3 modèles, téléchargeable en PDF.

## Étape 4 : Versions du CV (M)
- [x] Profils : plusieurs versions d'un même CV. Fait et validé par moi le 14/12 : modèle de données (schéma version 2, voir `docs/SCHEMA_DONNEES.md`) : `profiles` toujours non vide, `meta.activeProfile`, profil « Principal » créé par la migration 1 → 2 (`migrerCv` dans `src/cv/fichier.js`, `src/cv/version.js`) et par `completerCv` ; import qui valide la forme des profils ; `src/cv/profils.js` (`profilActif`, `cvDuProfil` : titre, résumé et sélection) branché sur l'aperçu et le PDF dans `EcranEditeur`. L'interface est faite dans les trois cases suivantes (choix de la version, sélection des projets et compétences, dupliquer, renommer, supprimer : validées le 14/12) ; enfin, modification du titre et du résumé propres à une version (`overrides`), validée par moi dans le navigateur le 14/12 : dans le bloc « Version du CV », groupe « Titre et résumé de cette version » avec deux cases (titre propre, résumé propre) ; cocher part du texte actuel du CV, décocher revient au texte du CV ; un rappel s'affiche sous « Titre » et « Résumé » du formulaire quand la version affichée a son propre texte ; logique dans `src/cv/profils.js` (`aUnRemplacement`, `definirRemplacement`, `basculerRemplacement`) avec tests (139 au total), lint et build OK
- [x] Choisir quels projets et compétences apparaissent pour chaque version. Fait et validé par moi dans le navigateur le 14/12 : bloc « Version du CV » en tête du formulaire (`src/editeur/ChoixVersion.jsx` : choisit le profil actif, donc la version montrée par l'aperçu et le PDF) ; case « Dans la version … » sur chaque projet et chaque groupe de compétences (`src/editeur/CaseVersion.jsx`, nom accessible avec le nom de l'élément) ; logique dans `src/cv/profils.js` (`estDansProfil`, `basculerDansProfil` : décocher crée la liste des autres éléments dans `selection`, tout recocher la retire ; `choisirProfil`) avec tests. Décocher ne supprime rien : le contenu reste dans le formulaire et dans les autres versions. Limites : un élément ajouté dans une version qui a une liste n'y apparaît pas tant qu'on ne le coche pas ; la sélection se fait par groupe de compétences, pas par compétence ; `overrides` (titre, résumé) pas encore modifiables
- [x] Dupliquer, renommer, supprimer une version. Fait et validé par moi dans le navigateur le 14/12 : dans le bloc « Version du CV » (`src/editeur/ChoixVersion.jsx`), champ « Nom de la version » (renomme le profil affiché ; la clé interne ne change pas), bouton « Dupliquer cette version » (copie titre, résumé et sélection, nommée « X (copie) », devient la version affichée, le focus va sur le nom, déjà sélectionné) et bouton « Supprimer cette version » (confirmation, grisé s'il ne reste qu'une version, la version voisine devient affichée, le focus revient sur la liste) ; logique dans `src/cv/profils.js` (`cleLibre` : clé tirée du nom, jamais déjà prise ni dangereuse ; `dupliquerProfil`, `supprimerProfil`) avec tests. Supprimer une version ne supprime aucun contenu du CV. Pas inclus : modifier le titre et le résumé propres à une version (`overrides`)
- [x] Sections créées par l'utilisateur (« Publications », « Bénévolat »...) : clé `custom-…`, titre libre et l'un des cinq types de sections ; ajout, renommage et suppression avec confirmation (voir `docs/SCHEMA_DONNEES.md`). Faite et validée par moi dans le navigateur le 14/12 : bloc « Ajouter une section » en bas du formulaire (nom + type : entrées avec dates, catégories avec liste, éléments avec niveau, liste simple, paragraphe) ; la section est ajoutée vide à la fin, son bloc s'ouvre et le focus va sur son titre ; chaque section libre a son bloc (titre modifiable, contenu saisi comme celui d'une section standard du même type, cases « Dans la version … » pour les entrées et les catégories, bouton « Supprimer cette section » avec confirmation, focus replacé sur « Ajouter une section ») ; elle figure dans « Réglages du CV » (masquer, déplacer) ; un titre vidé donne « Section sans titre » ; supprimer retire aussi la section de l'ordre d'affichage et de la sélection de chaque version ; logique dans `src/cv/sectionsPerso.js` (`cleSectionLibre`, `ajouterSectionPerso`, `supprimerSectionPerso`) avec tests (150 au total), composants `SectionPerso.jsx` et `AjoutSection.jsx`. Test Edge (`D:\workspace\_verif-pdf\sections.mjs`) : ajout, remplissage, renommage, section texte, masquage, suppression avec annulation, rechargement, aucune erreur console

## Étape 5 : Finitions (M)
- [x] Interface utilisable sur téléphone (dont l'écran de téléchargement en fenêtre modale, variante A de `docs/ECRANS.md`, et les onglets Formulaire / Aperçu). Écrit le 14/12, validé par moi dans Edge en mode téléphone le 14/12 : sous 900 px, onglets Formulaire / Aperçu (`EcranEditeur.jsx`, état `vue`, aperçu masqué sans `display: none` pour garder la mesure de dépassement juste, repère « Dépasse 1 page » sur l'onglet Aperçu) ; panneau d'export en fenêtre modale native (`PanneauExport.jsx`, prop `modale`, `<dialog>` et `showModal()`, Échap et fond grisé ferment, page derrière bloquée) ; `src/editeur/useEcranEtroit.js` ; barre et marges adaptées ; règles dans `@media screen` pour ne pas toucher à l'impression. Test Edge en mode téléphone : 28 vérifications bonnes. Autres écrans revus le 14/12 (accueil, 12 blocs du formulaire, confirmation, erreur d'import) : ni débordement ni zone à toucher trop petite ; accueil corrigé (cartes de modèle sur deux colonnes sous 600 px, `src/Accueil.css`). Reste à voir : un vrai téléphone, Safari, marge du bas sur iPhone ; détail mineur : la liste « Type de contenu » de « Ajouter une section » coupe un caractère à 390 px
- [x] Adaptation à différentes tailles d'écran d'ordinateur (petit portable, écran standard, grand écran) : l'éditeur paraît « bizarre » sur mon PC (13/12) ; relever d'abord le problème avec une capture et la largeur de l'écran, puis corriger la grille formulaire / aperçu, le panneau d'export (l'aperçu défile horizontalement sous environ 1540 px quand il est ouvert) et la taille de la feuille A4 affichée. Constat du 13/12 (capture à 100 %) : la feuille A4 s'affiche en taille réelle (794 px), elle tient tout juste sur mon écran et est coupée à droite avec un zoom du navigateur ou une fenêtre étroite. À faire : « ajuster à la largeur » (l'aperçu rétrécit la feuille pour tenir dans la zone, par CSS, sans toucher au PDF ni à `useDepassement`), éventuellement un réglage de zoom de l'aperçu (ajuster / 100 %). Fait et validé par moi dans le navigateur le 14/12 : « ajuster à la largeur » (`src/cv/apercu.js` et ses tests, `src/editeur/useEchelleApercu.js`, `.apercu-cadre` et `.apercu-echelle` dans `src/App.css`, `EcranEditeur.jsx`) ; la feuille garde ses 210 mm, seule sa taille à l'écran est réduite (jamais agrandie, minimum 0,3), taille réelle à l'impression ; le réglage de zoom (ajuster / 100 %) n'est pas fait, laissé comme idée non indispensable
- [ ] Accessibilité (clavier, contrastes, libellés) : première passe faite et validée par moi le 15/12 (bordures des champs à 3,8:1 via `--border-control`, vert de succès à 5,0:1, `<h1>` masqué, `id` unique des fenêtres de confirmation ; contrastes et titres des 3 modèles vérifiés le 15/12, `main` et `aside` retirés de `Moderne` et `Pilules` ; reste : test avec un lecteur d'écran)
- [ ] Tests sur Chrome, Edge, Firefox, Safari
- [ ] Test PDF automatique (Edge sans interface) avec les 6 polices sur les 3 modèles : 1 page A4, texte sélectionnable, alerte de dépassement avec les polices larges (Verdana, Courier New) ; test PDF du modèle « pilules » à faire aussi
- [ ] Messages d'aide et exemples dans le formulaire
- [ ] Test avec 3 à 5 personnes qui n'ont jamais vu l'outil, puis corrections

## Étape 6 : Moteur de modèles (M)
Préparer le terrain pour passer de 3 à 10, puis 20 modèles sans recopier le même code (ajoutée le 14/12).
- [ ] Relever ce que les 3 modèles (`moderne`, `classique`, `pilules`) ont en commun (dates, liens, sections par type, photo, police, couleur) et le factoriser dans des briques réutilisables
- [ ] Un nouveau modèle tient en un dossier (composant + CSS) et s'inscrit en une ligne dans `MODELES` ; modifier `docs/SCHEMA_DONNEES.md` (manifeste d'un modèle) et un guide court « Créer un modèle »
- [ ] Miniature de la galerie produite automatiquement par le vrai composant (déjà le cas sur l'accueil, à généraliser) ; galerie avec familles et filtres quand il y a plus de 6 modèles
- [ ] Test PDF automatique (Edge sans interface) lancé sur **tous** les modèles, avec toutes les polices et un CV long : 1 page A4, texte sélectionnable, ordre de lecture correct
- [ ] Repères de style communs : marges, tailles de texte, contraste minimum de chaque couleur de la palette sur chaque modèle

**Livrable** : créer un 4e modèle prend une séance et il est vérifié automatiquement.

## Étape 7 : Modèles supplémentaires (L)
Par lots de 5, chaque lot validé avec le test PDF avant de passer au suivant (ajoutée le 14/12). Modèles originaux : on reprend des dispositions courantes, jamais les données, textes, photos ni éléments graphiques d'un CV de référence.
- [ ] Lot 1 : 3 → 8 modèles (au moins 2 sobres une colonne pour les logiciels de tri, 2 deux colonnes, 1 créatif)
- [ ] Lot 2 : 8 → 13 modèles (variantes par métier : technique, santé, commerce, étudiant, créatif)
- [ ] Lot 3 : 13 → 20 modèles
- [ ] Pour chaque lot : miniatures, noms et descriptions dans `fr.modeles`, test PDF, test avec un CV long et un CV vide, mise à jour du README
- [ ] Exemples de CV fictifs par métier pour la galerie (données inventées)

**Livrable** : une galerie de 10 à 20 modèles, tous vérifiés.

## Étape 8 : Lancement (S)
- [ ] Choisir le nom définitif du projet (case de l'étape 0, à faire juste avant de rendre le dépôt public)
- [ ] README complet avec captures d'écran
- [ ] Licence ajoutée au dépôt
- [ ] Vérifier qu'**aucune donnée personnelle** n'est dans le dépôt ni dans son historique
- [ ] Publication sur GitHub Pages
- [ ] Rendre le dépôt public
- [ ] Présenter le projet sur mon portfolio, LinkedIn et GitHub

## Étape 9 : Vidéos de promotion avec Remotion (M)
Ajoutée le 14/12 : faire connaître l'outil sur Facebook, YouTube Shorts, TikTok (et Reels si possible).
- [ ] Définir le public, le message en une phrase (« Un CV propre en moins de 10 minutes, gratuit, sans compte ») et 3 à 5 idées de vidéos : démo en 60 secondes, avant / après, la galerie de modèles, un CV par métier, un conseil CV
- [ ] Créer le projet Remotion dans un dossier à part (hors du dossier de l'application, ou dans `promo/` bien séparé) avec des composants réutilisables : titre animé, capture de l'éditeur, galerie qui défile, appel à l'action
- [ ] Format vertical 9:16 (1080 × 1920), 15 à 60 secondes, zone de sécurité pour les boutons des plateformes, sous-titres lisibles (beaucoup regardent sans le son)
- [ ] Captures et enregistrements de l'outil sur des **données fictives** uniquement ; aucun CV réel
- [ ] Musique et polices libres de droits (licence notée pour chacune) ; aucun logo ni extrait d'un tiers
- [ ] Export en MP4, une version par plateforme si nécessaire (durées et formats), titres, descriptions et mots-clés prêts à coller
- [ ] Calendrier de publication (par exemple 2 à 3 vidéos par semaine pendant un mois) et lien vers l'outil dans chaque description
- [ ] Regarder les statistiques après une semaine et refaire les vidéos qui marchent le mieux

**Livrable** : 3 à 5 vidéos publiées sur les trois plateformes, et un projet Remotion pour en refaire facilement.

## Étape 10 : Version en ligne de commande (S à M)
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

## Étape 11 : Après le lancement
Les cinq dernières cases sont des idées notées le 14/12, à trier et à découper avant de les commencer.
- [ ] Mode d'édition directe sur l'aperçu (F19), au choix de l'utilisateur
- [ ] Version anglaise (interface et modèles)
- [ ] Adaptation à une offre : coller une offre, score de correspondance, mots-clés manquants
- [ ] Suggestions de reformulation (IA)
- [ ] Polices hébergées avec le site (fichiers `.woff2` sous licence libre, type SIL OFL) pour un rendu identique sur tous les ordinateurs, à la place ou en complément des polices du système de la V1
- [ ] Lettre de motivation
- [ ] Page de présentation du site (référencement, galerie des modèles, questions fréquentes)
- [ ] Vérificateur de lisibilité pour logiciels de tri (score et conseils)
- [ ] Application installable et utilisable hors ligne (PWA) ; mode sombre de l'éditeur ; ambiances de couleur 2 et 3 (notées à l'étape 0)
- [ ] Import depuis un PDF ou LinkedIn ; aperçu et export sur plusieurs pages
- [ ] Mesure d'audience sans cookies, formulaire de retours, guide de contribution pour proposer des modèles, autres langues
