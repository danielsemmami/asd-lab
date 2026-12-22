/*
  Una lezione è una sequenza di sezioni, ogni sezione una sequenza di blocchi.
  Nei testi: $TeX$ in linea, **evidenziato**, ~codice~. I testi si scrivono con
  String.raw, così i comandi TeX non hanno bisogno di doppie barre.
*/
export type InkKey = 'a' | 'b' | 'c' | 'd' | 'e'

export type WidgetId =
  | 'limiti' | 'tempi' | 'crescita' | 'ricorsione' | 'master' | 'decisione' | 'stabile' | 'ammortizzata' | 'coda' | 'giro' | 'altezza' | 'rotazione' | 'fibonacci'
  | 'carico' | 'indici' | 'rango' | 'resto' | 'rappresentazioni' | 'strati' | 'parentesi' | 'regole' | 'rilassa'

export type Block =
  | { k: 'p'; t: string }
  | { k: 'def'; name: string; t: string }
  | { k: 'thm'; kind: 'Teorema' | 'Lemma'; name?: string; t: string; proof?: string[] }
  | { k: 'f'; tex: string; ink?: [InkKey, string, string][] } // [inchiostro, simbolo, spiegazione]
  | { k: 'ex'; title: string; ask: string; steps: [string, string?][]; end?: string } // [TeX, nota]
  | { k: 'trap'; t: string }
  | { k: 'q'; q: string; opts: string[]; ok: number; why: string }
  | { k: 'w'; id: WidgetId }
  | { k: 'algo'; ids: string[] }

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
export const w = (id: WidgetId): Block => ({ k: 'w', id })
export const algo = (...ids: string[]): Block => ({ k: 'algo', ids })
