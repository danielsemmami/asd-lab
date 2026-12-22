import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { offline } from './scripts/offline.mjs'
import { protezioni } from './scripts/protezioni.mjs'

// base './' + HashRouter: funziona su GitHub Pages con qualunque nome di repository
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), protezioni(), offline()],
  // p5 (~1 MB) viene caricato solo quando serve la tavola generativa
  build: { chunkSizeWarningLimit: 1100 },
})
