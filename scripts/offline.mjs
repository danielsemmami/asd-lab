// Plugin Vite: dopo il build scrive dist/sw.js con l'elenco dei file da tenere
// sul dispositivo, così l'app si installa e funziona anche senza connessione.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]))

// fuori dall'elenco: formati di carattere vecchi, alfabeti che l'app non usa, anteprime per lo store
const SKIP = [/\.(woff|ttf|map|apk)$/, /(cyrillic|greek|vietnamese)[^/]*\.woff2$/, /^sw\.js$/, /^schermate\//, /^arte\//, /^licenze\.txt$/]

function worker(version, files) {
  return `// generato da scripts/offline.mjs
const CACHE = ${JSON.stringify(version)}
const FILES = ${JSON.stringify(files)}
const ROOT = new URL('./', self.location).href

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(ROOT + f, { cache: 'reload' })))))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      // asd-lab è il nome che l'app aveva prima, allo stesso sito ma in un'altra cartella
      for (const k of await caches.keys()) if (/^(mathsterclass|asd-lab)-/.test(k) && k !== CACHE) await caches.delete(k)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('message', (e) => {
  if (e.data === 'aggiorna') self.skipWaiting()
})
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || !request.url.startsWith(ROOT)) return
  const path = request.url.slice(ROOT.length).split(/[?#]/)[0]
  if (path.endsWith('.apk')) return
  const key = ROOT + (path || 'index.html')
  // nome e icona li chiede il telefono per aggiornare l'app installata: valgono quelli del sito, la copia serve senza rete
  const dalSito = path === 'manifest.webmanifest' || path.startsWith('icone/')
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      if (dalSito) {
        const res = await fetch(key, { cache: 'no-cache' }).catch(() => null)
        if (res && res.ok) return res
      }
      const hit = await cache.match(key)
      if (hit) return hit
      const res = await fetch(request)
      if (res.ok && res.type === 'basic') cache.put(key, res.clone())
      return res
    })(),
  )
})
`
}

export function offline() {
  let out = 'dist'
  return {
    name: 'mathsterclass-offline',
    apply: 'build',
    configResolved(c) {
      out = resolve(c.root, c.build.outDir)
    },
    closeBundle() {
      const files = walk(out)
        .map((f) => relative(out, f).split(sep).join('/'))
        .filter((f) => !SKIP.some((r) => r.test(f)))
        .sort()
      const h = createHash('sha256')
      let bytes = 0
      for (const f of files) {
        const b = readFileSync(join(out, f))
        bytes += b.length
        h.update(f).update(b)
      }
      writeFileSync(join(out, 'sw.js'), worker(`mathsterclass-${h.digest('hex').slice(0, 12)}`, files))
      console.log(`offline: ${files.length} file, ${(bytes / 1e6).toFixed(1)} MB`)
    },
  }
}
