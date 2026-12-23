/*
  Una lezione è una sequenza di sezioni, ogni sezione una sequenza di blocchi.
  Nei testi: $TeX$ in linea, **evidenziato**, ~codice~. I testi si scrivono con
  String.raw, così i comandi TeX non hanno bisogno di doppie barre.
*/
export type InkKey = 'a' | 'b' | 'c' | 'd' | 'e'

export type Block =
  | { k: 'p'; t: string }
  | { k: 'def'; name: string; t: string }
  | { k: 'thm'; kind: 'Teorema' | 'Lemma'; name?: string; t: string; proof?: string[] }
  | { k: 'f'; tex: string; ink?: [InkKey, string, string][] } // [inchiostro, simbolo, spiegazione]
  | { k: 'ex'; title: string; ask: string; steps: [string, string?][]; end?: string } // [TeX, nota]
  | { k: 'trap'; t: string }
  | { k: 'q'; q: string; opts: string[]; ok: number; why: string }
  | { k: 'w'; id: string }
  | { k: 'algo'; ids: string[] }
  | { k: 'code'; t: string; out?: string }

export interface Section {
  title: string
  blocks: Block[]
}

export interface Lesson {
  n: number
  intro: string
  sections: Section[]
  cards: [string, string][] // [domanda, risposta] per le carte da ripassare
}

export const r = String.raw
export const p = (t: string): Block => ({ k: 'p', t })
export const def = (name: string, t: string): Block => ({ k: 'def', name, t })
export const thm = (name: string, t: string, proof?: string[]): Block => ({ k: 'thm', kind: 'Teorema', name, t, proof })
export const lemma = (name: string, t: string, proof?: string[]): Block => ({ k: 'thm', kind: 'Lemma', name, t, proof })
export const f = (tex: string, ink?: [InkKey, string, string][]): Block => ({ k: 'f', tex, ink })
export const ex = (title: string, ask: string, steps: [string, string?][], end?: string): Block => ({ k: 'ex', title, ask, steps, end })
export const trap = (t: string): Block => ({ k: 'trap', t })
export const q = (text: string, opts: string[], ok: number, why: string): Block => ({ k: 'q', q: text, opts, ok, why })
export const w = (id: string): Block => ({ k: 'w', id })
/** Codice da leggere, con quello che stampa. */
export const py = (t: string, out?: string): Block => ({ k: 'code', t: t.replace(/^\n|\n$/g, ''), out: out?.replace(/^\n|\n$/g, '') })
export const algo = (...ids: string[]): Block => ({ k: 'algo', ids })

/** Minuti di lettura stimati: parole a 190 al minuto, più mezzo minuto per ogni cosa da fare. */
export function readingMinutes(l: Lesson): number {
  let words = 0
  let things = 0
  for (const s of l.sections)
    for (const b of s.blocks) {
      if (b.k === 'p' || b.k === 'def' || b.k === 'trap') words += b.t.split(/\s+/).length
      else if (b.k === 'thm') words += [b.t, ...(b.proof ?? [])].join(' ').split(/\s+/).length
      else things++
    }
  return Math.max(5, Math.round(words / 190 + things * 0.6))
}
