/*
  Numéro du schéma de données (champ `version` du fichier JSON).
  Dans son propre fichier pour que `fichier.js` et `structure.js` le partagent
  sans s'importer l'un l'autre.

  Historique :
  1 : première version (12/12/2026).
  2 : profils actifs (14/12/2026). `profiles` contient toujours au moins un
      profil, et `meta.activeProfile` désigne celui qui est affiché.
      Voir docs/SCHEMA_DONNEES.md.
*/
export const VERSION_ACTUELLE = 2
