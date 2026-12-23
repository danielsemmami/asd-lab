import katex from 'katex'
import type { Frame, View } from '../../lib/types'

/* Controlli comuni ai test del corso. */
const MACRO = { '\\ink': '\\htmlClass{ink ink-#1}{#2}', '\\N': '\\mathbb{N}', '\\R': '\\mathbb{R}', '\\nil': '\\mathrm{NIL}', '\\alg': '\\mathrm{#1}', '\\br': '\\;' }
const visti = new Set<string>()
/** Dà un errore se KaTeX non sa comporre la formula. */
export function tex(t: string, dove = ''): void {
  if (visti.has(t)) return
  if (/undefined|NaN|\[object|Infinity/.test(t)) throw new Error(`${dove}: formula sbagliata ${t}`)
  try {
    katex.renderToString(t, { throwOnError: true, strict: false, trust: true, macros: { ...MACRO }, displayMode: true })
  } catch (e) {
    throw new Error(`${dove}: KaTeX non legge «${t}» (${(e as Error).message})`)
  }
  visti.add(t)
}
/** Un testo con $…$, ~codice~ e **grassetto**. */
export function testo(s: string, dove = ''): void {
  if (/undefined|NaN|\[object/.test(s.replace(/~[^~]*~|```[\s\S]*?```/g, ''))) throw new Error(`${dove}: ${s}`)
  if (/—/.test(s)) throw new Error(`${dove}: lineetta lunga in «${s}»`)
  const p = s.replace(/```[\s\S]*?```/g, '').replace(/\$\$([\s\S]*?)\$\$/g, (_, t: string) => {
    tex(t, dove)
    return ''
  })
  const code = p.replace(/~[^~]*~/g, '')
  if ((code.match(/\$/g) ?? []).length % 2) throw new Error(`${dove}: dollari spaiati in «${s}»`)
  if ((p.match(/~/g) ?? []).length % 2) throw new Error(`${dove}: tilde spaiate in «${s}»`)
  for (const m of code.matchAll(/\$([^$]+)\$/g)) tex(m[1], dove)
}
export function vista(v: View, dove = ''): void {
  if (v.kind === 'stack') return v.views.forEach((x) => vista(x, dove))
  if (v.kind === 'formula') return v.righe.forEach((r) => tex(r, dove))
  if (v.kind === 'matrix' && v.tex) return v.cells.flat().concat(v.colHeads ?? [], v.rowHeads ?? []).forEach((c) => c !== null && tex(String(c), dove))
  if (v.kind === 'plot') {
    if (![...v.x, ...v.y].every(Number.isFinite) || v.x[0] >= v.x[1] || v.y[0] >= v.y[1]) throw new Error(`${dove}: finestra del grafico sbagliata ${v.x} ${v.y}`)
    v.punti?.forEach((p) => {
      if (p.tex) tex(p.tex, dove)
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) throw new Error(`${dove}: punto senza coordinate`)
    })
  }
}
export function pickIds(v: View, out = new Set<string>()): Set<string> {
  if (v.kind === 'stack') v.views.forEach((x) => pickIds(x, out))
  if (v.kind === 'array') v.cells.forEach((_, i) => out.add(`${v.key ?? 'A'}:${i}`))
  if (v.kind === 'matrix') v.cells.forEach((r, i) => r.forEach((_, j) => out.add(`${v.key ? `${v.key}:` : ''}${i},${j}`)))
  return out
}
export function fotogramma(f: Frame, dove: string): void {
  testo(f.msg, dove)
  vista(f.view, dove)
  const a = f.ask
  if (!a) return
  testo(a.prompt, dove)
  if (a.hint) testo(a.hint, dove)
  if (a.type === 'pick') {
    const ids = pickIds(f.view)
    if (!a.answer.length) throw new Error(`${dove}: nessuna risposta in «${a.prompt}»`)
    for (const x of a.answer) if (!ids.has(String(x))) throw new Error(`${dove}: risposta ${x} non toccabile in «${a.prompt}»`)
  }
  if (a.type === 'choice') {
    a.options.forEach((o) => testo(o, dove))
    if (new Set(a.options).size !== a.options.length) throw new Error(`${dove}: opzioni uguali in «${a.prompt}» ${a.options.join(' | ')}`)
    if (!(a.answer >= 0 && a.answer < a.options.length)) throw new Error(`${dove}: risposta fuori posto`)
  }
  if (a.type === 'number' && !Number.isFinite(a.answer)) throw new Error(`${dove}: risposta non numerica`)
}
/** Tutte le stringhe dentro un oggetto, con il percorso per ritrovarle. */
export function* stringhe(o: unknown, dove = ''): Generator<[string, string]> {
  if (typeof o === 'string') yield [o, dove]
  else if (Array.isArray(o)) for (let i = 0; i < o.length; i++) yield* stringhe(o[i], `${dove}[${i}]`)
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) yield* stringhe(v, `${dove}.${k}`)
}
