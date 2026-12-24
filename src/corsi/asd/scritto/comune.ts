import type { Rng, TreeView, View } from '../../../lib/types'
import type { Buco, Nodo, Passo, Svolgimento } from '../../../scritto/tipi'
import type { BNode } from '../algorithms/trees'

/** Mescola le alternative. La prima è quella giusta. */
export function mescola(r: Rng, opz: string[]): { opz: string[]; ok: number } {
  const x = r.shuffle([...new Set(opz)])
  return { opz: x, ok: x.indexOf(opz[0]) }
}
export function molte(r: Rng, giuste: string[], sbagliate: string[]): { opz: string[]; ok: number[] } {
  const x = r.shuffle([...giuste, ...sbagliate])
  return { opz: x, ok: x.flatMap((o, i) => (giuste.includes(o) ? [i] : [])) }
}
/** Un buco nel codice, con la risposta giusta per prima. */
export const buco = (...opz: string[]) => opz

/** Un esercizio in cui bisogna progettare un algoritmo. */
export interface Progetto {
  titolo: string
  testo: string
  figura?: View
  idea: { t: string; opz: string[]; perche: string; aiuto?: string }
  prove: Passo[] // l'algoritmo eseguito a mano su un esempio
  righe: string[] // pseudocodice, con [[0]], [[1]]… al posto dei buchi
  buchi: string[][]
  spiega: string // perché i buchi si riempiono così
  aiuto?: string
  costi: { t: string; opz: string[]; perche: string }[]
  racconto: string // la spiegazione a parole, come la si scriverebbe sul foglio
}
export const riempi = (righe: string[], buchi: { opz: string[]; ok: number }[]) => righe.map((x) => x.replace(/\[\[(\d+)\]\]/g, (_, i) => buchi[Number(i)].opz[buchi[Number(i)].ok]))
export function progetto(r: Rng, p: Progetto): Svolgimento {
  const buchi: Buco[] = p.buchi.map((b) => mescola(r, b))
  const puntiProve = p.prove.length ? 2 : 0
  const passi: Passo[] = [
    { k: 'scelta', t: p.idea.t, ...mescola(r, p.idea.opz), punti: 1.5, perche: p.idea.perche, aiuto: p.idea.aiuto },
    ...p.prove.map((x) => ({ ...x, punti: puntiProve / p.prove.length })),
    { k: 'codice', t: 'Completa lo pseudocodice.', righe: p.righe, buchi, punti: 5 - puntiProve, perche: p.spiega, aiuto: p.aiuto },
    ...p.costi.map((c) => ({ k: 'scelta' as const, t: c.t, ...mescola(r, c.opz), punti: 1.5 / p.costi.length, perche: c.perche })),
  ]
  return { titolo: p.titolo, testo: p.testo, figura: p.figura, passi, soluzione: `${p.racconto}\n\n\`\`\`\n${riempi(p.righe, buchi).join('\n')}\n\`\`\`\n\n${p.costi.map((c) => c.perche).join(' ')}` }
}

/* -------------------------------------------------- alberi */
export const daBst = (n: BNode | null): Nodo | undefined => (n ? { k: n.key, ...(n.left ? { s: daBst(n.left) } : {}), ...(n.right ? { d: daBst(n.right) } : {}) } : undefined)
export function vista(n: Nodo | undefined, title?: string): TreeView {
  const nodes: TreeView['nodes'] = {}
  let i = 0
  const giro = (x?: Nodo): string | null => {
    if (!x) return null
    const id = `n${i++}`
    nodes[id] = { id, label: x.k, children: [] }
    nodes[id].children = [giro(x.s), giro(x.d)]
    return id
  }
  const radice = giro(n)
  return { kind: 'tree', title, nodes, roots: radice ? [radice] : [], binary: true, emptyText: 'Albero vuoto' }
}
/** Un albero binario di forma casuale con le chiavi date, messe in ordine di visita. */
export function forma(r: Rng, chiavi: (number | string)[]): Nodo | undefined {
  if (!chiavi.length) return undefined
  const resto = chiavi.slice(1)
  const sx = resto.length < 2 ? (r.next() < 0.5 ? resto.length : 0) : r.int(Math.floor(resto.length * 0.25), Math.ceil(resto.length * 0.75))
  const s = forma(r, resto.slice(0, sx))
  const d = forma(r, resto.slice(sx))
  return { k: chiavi[0], ...(s ? { s } : {}), ...(d ? { d } : {}) }
}
export const alto = (n?: Nodo): number => (n ? 1 + Math.max(alto(n.s), alto(n.d)) : -1)
export const quanti = (n?: Nodo): number => (n ? 1 + quanti(n.s) + quanti(n.d) : 0)
/** L'albero scritto con le parentesi, per dirlo in una riga. */
export const riga = (n?: Nodo): string => (!n ? '/' : !n.s && !n.d ? String(n.k) : `${n.k} (${riga(n.s)}, ${riga(n.d)})`)
export const elenco = (a: (number | string)[]) => a.join(', ')
/** Un array dentro una formula. Può andare a capo dopo ogni virgola. */
export const q = (a: (number | string)[]) => `[${a.join(',\\allowbreak ')}]`
