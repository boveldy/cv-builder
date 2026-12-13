/*
  Photo du CV : vérification du fichier choisi, recadrage en carré et réduction.

  La photo est stockée dans le CV sous forme de texte (data URL JPEG), donc elle
  voyage avec le fichier JSON et la sauvegarde automatique, sans serveur.
  La réduction à 400 px garde le CV léger (quelques dizaines de Ko) ; elle
  supprime aussi les données cachées de l'image d'origine (position GPS...).

  Les calculs sont des fonctions simples, testées seules. Seule `reduirePhoto`
  a besoin du navigateur (canvas).
*/

export const TYPES_PHOTO = ['image/png', 'image/jpeg', 'image/webp']
export const TAILLE_MAX_FICHIER = 10 * 1024 * 1024 // 10 Mo avant réduction
export const COTE_MAX = 400 // pixels, côté de la photo enregistrée

// Renvoie null si le fichier est acceptable, sinon la clé de l'erreur
// (`fr.editeur.photo.erreurs`).
export function verifierFichier(fichier) {
  if (!TYPES_PHOTO.includes(fichier.type)) return 'type'
  if (fichier.size > TAILLE_MAX_FICHIER) return 'taille'
  return null
}

// Le plus grand carré centré dans une image de `largeur` x `hauteur`.
export function carreCentre(largeur, hauteur) {
  const cote = Math.min(largeur, hauteur)
  return {
    x: Math.floor((largeur - cote) / 2),
    y: Math.floor((hauteur - cote) / 2),
    cote,
  }
}

// Côté de la photo enregistrée : jamais agrandie, jamais plus grande que `max`.
export function coteDeSortie(cote, max = COTE_MAX) {
  return Math.min(cote, max)
}

// Fichier image -> { ok: true, photo } (data URL JPEG carrée) ou { ok: false, erreur }.
export async function reduirePhoto(fichier) {
  const probleme = verifierFichier(fichier)
  if (probleme) return { ok: false, erreur: probleme }

  try {
    // L'orientation EXIF est appliquée par le navigateur (photos de téléphone).
    const image = await createImageBitmap(fichier)
    const { x, y, cote } = carreCentre(image.width, image.height)
    if (cote === 0) throw new Error('image vide')

    const sortie = coteDeSortie(cote)
    const toile = document.createElement('canvas')
    toile.width = sortie
    toile.height = sortie
    const dessin = toile.getContext('2d')
    // Fond blanc : le JPEG n'a pas de transparence (sinon un PNG transparent devient noir).
    dessin.fillStyle = '#ffffff'
    dessin.fillRect(0, 0, sortie, sortie)
    dessin.drawImage(image, x, y, cote, cote, 0, 0, sortie, sortie)
    image.close()

    return { ok: true, photo: toile.toDataURL('image/jpeg', 0.85) }
  } catch {
    return { ok: false, erreur: 'illisible' }
  }
}
