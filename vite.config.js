/* global process */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// BASE_PATH : sous-dossier du site en ligne (GitHub Pages : /cv-builder/).
// Sans la variable, le site est à la racine : développement, aperçu et test PDF ne changent pas.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
})
