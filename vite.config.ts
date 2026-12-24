import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { licenze } from './scripts/licenze.mjs'
import { offline } from './scripts/offline.mjs'
import { protezioni } from './scripts/protezioni.mjs'

// base './' + HashRouter: funziona su GitHub Pages con qualunque nome di repository
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), protezioni(), licenze(), offline()],
  // p5 (~1 MB) viene caricato solo quando serve la tavola generativa
  build: { chunkSizeWarningLimit: 1100 },
})
