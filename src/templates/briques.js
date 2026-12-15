import { formaterPeriode } from '../cv/dates.js'
import { textesNonVides } from '../cv/contenu.js'
import { pilePolice } from '../cv/polices.js'

/*
  Briques communes à tous les modèles (sans JSX, donc testables).

  Un modèle décide du DESSIN (balises, classes CSS, placement) ; ces fonctions
  décident de ce qu'on montre : quels textes, dans quel ordre, avec quelles
  règles (éléments vides, liens sûrs, police...). Un nouveau modèle les appelle
  au lieu de refaire ce travail (voir « Créer un modèle » dans docs/).
*/

// Variables CSS posées sur la feuille de chaque modèle : couleur et police choisies.
export function styleFeuille(design) {
  return {
    '--cv-accent': design.accent,
    '--cv-font': pilePolice(design.font),
  }
}

// La photo à montrer, ou null (case « Afficher la photo » décochée, ou pas de photo).
export function photoAffichee(cv) {
  return cv.design.showPhoto && cv.person.photo ? cv.person.photo : null
}

// Ce qu'un modèle affiche pour une entrée (expérience, formation, projet, certification...).
// `ligneDetail` : lieu et période sur une seule ligne, pour les modèles qui ne
// mettent pas la période à part (comme « classique »).
export function detailsEntree(element) {
  const lieu = [element.subtitle, element.place].filter(Boolean).join(', ')
  const periode = formaterPeriode(element)
  return {
    lieu,
    periode,
    ligneDetail: [lieu, periode].filter(Boolean).join(' · '),
    puces: textesNonVides(element.bullets),
    technologies: textesNonVides(element.tags),
  }
}

// Coordonnées, liens et détails libres (permis, nationalité...), dans cet ordre.
// Un lien sans adresse ou un détail sans valeur est écarté (élément tout juste
// ajouté dans le formulaire, encore vide). `lien: true` : la valeur est une adresse.
export function lignesContact(person) {
  return [
    ...[person.email, person.phone, person.location]
      .filter(Boolean)
      .map((valeur, i) => ({ cle: `contact-${i}`, valeur })),
    ...(person.links ?? [])
      .filter((lien) => lien.url?.trim())
      .map((lien) => ({
        cle: lien.id,
        etiquette: lien.label,
        valeur: lien.url,
        lien: true,
      })),
    ...(person.details ?? [])
      .filter((detail) => detail.value?.trim())
      .map((detail) => ({
        cle: detail.id,
        etiquette: detail.label,
        valeur: detail.value,
      })),
  ]
}

// « Français : courant », ou « Français » sans niveau.
export function texteNiveau(langue) {
  return langue.level ? `${langue.name} : ${langue.level}` : langue.name
}

// Les valeurs d'un groupe de compétences, séparées par des virgules.
export function valeursGroupe(groupe) {
  return textesNonVides(groupe.values).join(', ')
}

// Répartit les sections entre colonne principale et colonne latérale selon leur TYPE
// (jamais leur nom : les sections créées par l'utilisateur trouvent ainsi leur place).
export function repartirSections(sections, typesDuCote) {
  return {
    principales: sections.filter(
      ({ section }) => !typesDuCote.includes(section.type),
    ),
    cote: sections.filter(({ section }) => typesDuCote.includes(section.type)),
  }
}
