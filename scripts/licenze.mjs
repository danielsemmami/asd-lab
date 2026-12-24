// Plugin Vite: nel build scrive licenze.txt con le licenze delle librerie che finiscono dentro l'app.
import { existsSync, readFileSync, readdirSync } from 'node:fs'

const radice = new URL('../', import.meta.url)

export function licenze() {
  return {
    name: 'mathsterclass-licenze',
    apply: 'build',
    generateBundle() {
      const { packages } = JSON.parse(readFileSync(new URL('package-lock.json', radice), 'utf8'))
      const pezzi = []
      for (const [via, p] of Object.entries(packages)) {
        if (!via || p.dev || p.devOptional) continue
        const dir = new URL(`${via}/`, radice)
        if (!existsSync(dir)) continue
        const nome = via.replace(/^.*node_modules\//, '')
        const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f))
        const testo = file ? readFileSync(new URL(file, dir), 'utf8').trim() : 'Il testo della licenza è nel pacchetto originale.'
        pezzi.push(`${nome} ${p.version}\nLicenza ${p.license ?? 'indicata sotto'}\nhttps://www.npmjs.com/package/${nome}\n\n${testo}`)
      }
      const source = `Librerie di altri autori usate in Mathsterclass\n\n${pezzi.join(`\n\n${'-'.repeat(80)}\n\n`)}\n`
      this.emitFile({ type: 'asset', fileName: 'licenze.txt', source })
    },
  }
}
