# Cahier des charges : CV Builder

Version 0.2 · rédigé le 12 décembre 2026 · statut : **validé le 12/12/2026** (public, périmètre MVP de 9 fonctions «Must» et critère de réussite confirmés)

> Nom « cv-builder » = nom de travail, à remplacer.

## 1. Contexte et objectif

Ce projet part d'un outil construit pour mon propre CV : un fichier de données (JSON), un modèle de CV, un éditeur avec aperçu en direct et un téléchargement en **un seul PDF**. Il m'a permis d'adapter mon CV à une offre en quelques clics.

**Objectif : transformer cet outil en un produit public** où chacun peut choisir un modèle, le personnaliser comme je personnalise le mien, et télécharger un CV propre sans créer de compte.

## 2. Public cible

- Étudiants et jeunes diplômés qui postulent à des stages, emplois, missions freelance
- Chercheurs d'emploi qui veulent plusieurs versions de leur CV selon les offres
- Public francophone en priorité (Afrique francophone, France), puis international

Besoins : rapide, gratuit, sans compte, un résultat professionnel, un CV d'une page.

## 3. Proposition de valeur

1. **Choisir un modèle** parmi plusieurs designs soignés
2. **Personnaliser** : contenu, ordre et visibilité des sections, couleur, photo
3. **Adapter à une offre** : plusieurs versions (profils) d'un même CV, sans tout retaper
4. **Télécharger un seul PDF**, d'une page, propre et lisible par les logiciels de tri (ATS)
5. **Garder ses données** : tout reste chez l'utilisateur

## 4. Périmètre

### MVP (première version publique)
- 2 à 3 modèles originaux, dont un sobre compatible ATS
- Formulaire complet : infos personnelles, résumé, expériences, formations, projets, compétences, langues, certifications
- Aperçu en direct, avec alerte si le CV dépasse une page
- Réglages : couleur, police, photo (affichée ou non), ordre et visibilité des sections
- Plusieurs versions d'un même CV (profils)
- Export du PDF, export et import des données (JSON)
- Sauvegarde automatique dans le navigateur
- Interface en français, utilisable sur mobile

### Hors MVP (plus tard)
- Version anglaise de l'interface et des modèles
- Comptes utilisateurs et synchronisation
- Import depuis LinkedIn
- Lettre de motivation
- Fonctions IA (voir 5)

## 5. Fonctionnalités (priorités MoSCoW)

| # | Fonctionnalité | Priorité |
|---|---|---|
| F1 | Choix du modèle avec aperçu | Must |
| F2 | Formulaire de saisie complet | Must |
| F3 | Aperçu en direct A4 | Must |
| F4 | Alerte de dépassement d'une page | Must |
| F5 | Téléchargement PDF unique | Must |
| F6 | Sauvegarde locale automatique | Must |
| F7 | Export et import JSON | Must |
| F8 | Couleur d'accent personnalisable | Must |
| F9 | Photo : téléversement, recadrage rond, option « sans photo » | Must |
| F10 | Profils (versions d'un CV) | Should |
| F11 | Réordonner et masquer les sections et éléments | Should |
| F12 | Choix de police | Should |
| F13 | Exemple de CV pré-rempli pour démarrer | Should |
| F14 | Interface et modèles en anglais | Could |
| F15 | **Adaptation à une offre (IA)** : coller une offre, obtenir un score de correspondance et les mots-clés manquants | Could |
| F16 | Suggestions de reformulation des lignes du CV (IA) | Could |
| F17 | Comptes et synchronisation | Won't (MVP) |
| F18 | Lancement en ligne de commande (`npx`), l'application tourne en local sur l'ordinateur de l'utilisateur ; même code que la version web | Should (après le MVP) |
| F19 | Second mode d'édition : modifier le texte directement sur l'aperçu, l'utilisateur choisit son mode (formulaire ou direct) | Should (après le MVP) |

## 6. Exigences non fonctionnelles

- **Confidentialité** : par défaut, aucune donnée personnelle n'est envoyée à un serveur. Si une fonction IA en exige, l'utilisateur est prévenu avant.
- **Compatibilité ATS** : le texte du PDF doit être sélectionnable et dans un ordre logique de lecture.
- **Qualité du rendu** : A4 sans débordement, impression fidèle à l'aperçu.
- **Performance** : aperçu mis à jour en moins d'une seconde, première page chargée rapidement sur connexion moyenne.
- **Accessibilité** : navigation au clavier, contrastes suffisants, libellés sur les champs.
- **Responsive** : formulaire utilisable sur téléphone, aperçu adapté à la largeur de l'écran.
- **Navigateurs** : dernières versions de Chrome, Edge, Firefox, Safari.
- **Coût** : hébergement gratuit au départ.

## 7. Modèle de données (brouillon)

> **Dépassé** : le schéma validé est dans [`SCHEMA_DONNEES.md`](SCHEMA_DONNEES.md), qui fait foi. Ce brouillon est gardé pour l'historique.

Un CV = un seul objet JSON, séparé du design. Il part de la structure de mon prototype.

```
{
  "person":   { name, photo, email, phone, location, links[] },
  "summary":  "...",
  "experiences":    [ { title, org, place, start, end, bullets[] } ],
  "education":      [ { title, place, start, end } ],
  "projects":       [ { id, title, text, stack, link } ],
  "skills":         [ { group, items[] } ],
  "languages":      [ { name, level } ],
  "certifications": [ ... ],
  "profiles": {            // versions du CV pour différentes offres
    "<nom>": { title, summary, projects[], skills[] }
  },
  "design": { template, accent, font, showPhoto, sectionsOrder[] }
}
```

## 8. Modèles (templates)

- Au moins **3 modèles originaux** pour le MVP. Aucun ne doit reprendre le design d'un CV existant.
- Chaque modèle reçoit le même objet de données et le même objet `design`.
- Un modèle = un fichier indépendant, pour qu'on puisse en ajouter sans toucher au reste.
- Un modèle sobre à une colonne, pensé pour les logiciels de tri.

## 9. Architecture proposée (à valider)

Application **100 % dans le navigateur**, site statique hébergé sur GitHub Pages :
- les données vivent dans le navigateur de l'utilisateur
- aucun serveur à payer ni à sécuriser
- le PDF est produit côté navigateur

Alternative à étudier plus tard : un petit serveur avec Chromium headless, pour un PDF plus fidèle, au prix d'un hébergement et de données personnelles côté serveur.

**Choix techniques** (tranchés le 12/12) : React, PDF par impression du navigateur, photo stockée dans le JSON (réduite et compressée à l'import).

## 10. Contraintes

- Développement en solo, en parallèle des études (L3 Informatique, Big Data)
- Budget : zéro au départ
- Aucune donnée personnelle réelle dans le dépôt Git
- Licence à choisir avant la publication

## 11. Critères de réussite

- Un inconnu crée un CV complet en moins de 10 minutes, sans aide
- Le PDF tient sur une page, avec un texte sélectionnable
- Le même CV passe d'un modèle à un autre sans perte de contenu
- Le site est utilisable sur téléphone
- Le projet est présentable dans mon portfolio (README, démo, code propre)

## 12. Risques

| Risque | Piste |
|---|---|
| Le PDF produit par le navigateur diffère de l'aperçu | Tester tôt, prévoir des styles d'impression dédiés |
| Les photos alourdissent les données locales | Redimensionner et compresser au téléversement |
| Trop de fonctionnalités avant une première version | S'en tenir au MVP du chapitre 4 |
| Concurrence de nombreux outils de CV | Se différencier : gratuit, sans compte, confidentiel, adaptation à une offre |
| Manque de temps pendant les études | Découper en petites étapes livrables (voir `ETAPES.md`) |

## 13. Questions ouvertes

Toutes tranchées le 12/12/2026, sauf le nom (voir `memoire.md` pour le détail) :

- Nom définitif du projet : **encore ouvert**, à choisir en dernier
- Licence : MIT
- Stack technique : React
- Génération du PDF : impression du navigateur (`@page` A4 et `@media print`), test validé
- Fonctions IA : après le lancement
- Langue de la première version : français seul, textes d'interface dans un fichier séparé
