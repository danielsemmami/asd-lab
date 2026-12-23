import { algoDi, corso } from '../corsi/attivo'
import type { Puzzle } from '../corsi/tipi'
import type { Rng } from '../lib/types'

/* Codice di un algoritmo senza commenti e senza righe vuote. */
export function codeOf(algo: string): string[] {
  const a = algoDi(algo)!
  const p = typeof a.pseudo === 'function' ? a.pseudo(a.defaults) : a.pseudo
  const segno = corso.codice.python ? /\s*(#.*)$/ : /▷.*$/
  return p.map((l) => l.replace(segno, '').trimEnd()).filter((l) => l.trim())
}

export interface Line {
  text: string
  indent: number
}

/** Righe di una funzione: intestazione fissa + corpo da ricomporre (gli "end …" si leggono dal rientro). */
export function bodyOf(algo: string, fn: string): { head: string; body: Line[] } {
  const { rientro, apre } = corso.codice
  const lines = codeOf(algo)
  const at = lines.findIndex((l) => l.startsWith(apre) && l.includes(`${fn}(`))
  if (at < 0) throw new Error(`${algo}: funzione ${fn} non trovata`)
  const body: Line[] = []
  for (const l of lines.slice(at + 1)) {
    if (!/^\s/.test(l)) break
    if (/^\s*end\b/.test(l)) continue
    body.push({ text: l.trim(), indent: Math.max(0, (l.length - l.trimStart().length) / rientro - 1) })
  }
  return { head: lines[at], body }
}

/** Posizione iniziale di ogni gruppo scambiabile nel corpo (−1 se non si trova). */
export function freeStarts(p: Puzzle, body: Line[]): number[] {
  return (p.free ?? []).map((f) => {
    for (let s = 0; s + f.lines.length <= body.length; s++) if (f.lines.every((t, i) => body[s + i].text.startsWith(t))) return s
    return -1
  })
}

/**
 * Prima riga sbagliata (indice), oppure −1 se la ricostruzione è corretta.
 * Le righe si confrontano per testo; nei gruppi scambiabili vale ogni ordine
 * che rispetta i vincoli.
 */
export function firstError(p: Puzzle, body: Line[], got: string[]): number {
  const starts = freeStarts(p, body)
  let i = 0
  while (i < body.length) {
    const g = starts.indexOf(i)
    if (g >= 0) {
      const f = p.free![g]
      const left = f.lines.map((_, k) => body[i + k].text)
      const pos: number[] = left.map(() => -1)
      for (let k = 0; k < f.lines.length; k++) {
        const x = got[i + k]
        const which = left.findIndex((t, q) => pos[q] < 0 && t === x)
        if (which < 0) return i + k
        if ((f.before ?? []).some(([a, b]) => b === which && pos[a] < 0)) return i + k
        pos[which] = k
      }
      i += f.lines.length
      continue
    }
    if (got[i] !== body[i].text) return i
    i++
  }
  return got.length > body.length ? body.length : -1
}

export interface Piece {
  id: string
  text: string
  fake?: string // spiegazione, se la riga è un'intrusa
}

/** Tessere mescolate; dal livello 2 ci sono anche righe intruse prese dagli errori noti. */
export function makePieces(p: Puzzle, r: Rng, intruders: number): Piece[] {
  const { body } = bodyOf(p.algo, p.fn)
  const texts = new Set(body.map((l) => l.text))
  const real: Piece[] = body.map((l, i) => ({ id: `r${i}`, text: l.text }))
  const fakes = corso.bugs.filter((b) => b.algo === p.algo)
    .map((b) => {
      const src = body.find((l) => l.text.includes(b.ok))
      return src ? { text: src.text.replace(b.ok, b.ko), why: b.why } : null
    })
    .filter((x): x is { text: string; why: string } => !!x && !texts.has(x.text))
  const chosen = r.sample(fakes, intruders).map((f, i) => ({ id: `f${i}`, text: f.text, fake: f.why }))
  let out = r.shuffle([...real, ...chosen])
  // mai già in ordine
  for (let k = 0; k < 50 && firstError(p, body, out.filter((x) => !x.fake).map((x) => x.text)) < 0; k++) out = r.shuffle(out)
  return out
}
