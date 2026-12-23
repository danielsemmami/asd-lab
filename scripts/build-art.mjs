// Genera public/arte/rilassamento.html, la pagina che funziona da sola
// con dentro lo stesso algoritmo usato dall'app.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const core = readFileSync(resolve(root, 'src/corsi/asd/art/relaxCore.js'), 'utf8').replace(/^export /gm, '')
const tpl = readFileSync(resolve(root, 'arte/viewer.template.html'), 'utf8')
if (!tpl.includes('/*__RELAX_CORE__*/')) throw new Error('segnaposto mancante nel template')
const out = tpl.replace('/*__RELAX_CORE__*/', core)
mkdirSync(resolve(root, 'public/arte'), { recursive: true })
writeFileSync(resolve(root, 'public/arte/rilassamento.html'), out)
console.log('arte: public/arte/rilassamento.html', out.length, 'byte')
