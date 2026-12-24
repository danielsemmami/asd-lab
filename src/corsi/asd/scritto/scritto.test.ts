import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { makeRng } from '../../../lib/rng'
import { correggi, post, pre } from '../../../scritto/correggi'
import { componiProva, crea, semeDi } from '../../../scritto/genera'
import type { Nodo, Passo, Risposta, Svolgimento } from '../../../scritto/tipi'
import { BST, avlInsert } from '../algorithms/trees'
import { toGraph } from '../algorithms/graphs'
import { attiva } from '../../attivo'
import { asd } from '..'
import { scritto } from '.'
import { daBst } from './comune'
import { bellmanDa, bfsDa, dijkstraDa, kruskalDi } from './grafi'
import { bilanciato, eseguiHash, operaAvl } from './strutture'
import { inserisci, sistema, tabella, togliMassimo } from './tecniche'

attiva(asd)
const TEX = /\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g

/** La risposta giusta, scritta come la scriverebbe chi svolge. */
export function giusta(p: Passo): Risposta {
  switch (p.k) {
    case 'scelta':
      return String(p.ok)
    case 'molte':
      return p.ok.map(String)
    case 'numero':
      return p.ok === Infinity ? '∞' : String(p.ok).replace('.', ',')
    case 'fila':
      return p.ok.join(', ')
    case 'celle':
      return p.righe.map((r) => r.ok.map((x, j) => (r.dati?.[j] ? '' : x)))
    case 'liste':
      return p.ok.map((x) => x.join(', ')) as unknown as Risposta
    case 'albero':
      return p.ok
    case 'codice':
      return p.buchi.map((b) => String(b.ok))
    case 'ricorrenza':
      return [...p.ok]
  }
}
function testi(s: Svolgimento): string[] {
  const passi = s.passi.flatMap((p) => [p.t, p.aiuto ?? '', p.perche, ...('opz' in p && p.opz && p.k !== 'celle' ? p.opz : []), ...(p.k === 'celle' ? [...p.righe.map((r) => r.nome), ...(p.colonne ?? []), p.angolo ?? ''] : [])])
  return [s.titolo, s.testo, s.soluzione, ...passi]
}
function controlla(s: Svolgimento, chi: string) {
  expect(s.passi.length, chi).toBeGreaterThan(1)
  expect(s.passi.reduce((t, p) => t + p.punti, 0), `${chi}: punti`).toBeCloseTo(8, 5)
  for (const [i, p] of s.passi.entries()) {
    const q = `${chi}, passo ${i + 1} (${p.k}): ${p.t}`
    expect(correggi(p, giusta(p)).quota, q).toBe(1)
    expect(p.punti, q).toBeGreaterThan(0)
    expect(p.perche.length, q).toBeGreaterThan(3)
    if (p.k === 'scelta' || p.k === 'molte') {
      expect(new Set(p.opz).size, q).toBe(p.opz.length)
      expect(p.opz.length, q).toBeGreaterThan(1)
      for (const k of [p.ok].flat()) expect(p.opz[k], q).toBeTruthy()
    }
    if (p.k === 'scelta') expect(correggi(p, String((p.ok + 1) % p.opz.length)).quota, q).toBe(0)
    if (p.k === 'numero') expect(Number.isNaN(p.ok), q).toBe(false)
    if (p.k === 'fila') expect(p.ok.length, q).toBeGreaterThan(0)
    if (p.k === 'celle') {
      const n = p.righe[0].ok.length
      expect(p.righe.every((r) => r.ok.length === n && (!p.colonne || p.colonne.length === n)), q).toBe(true)
      expect(p.righe.flatMap((r) => r.ok).some((x) => /undefined|NaN/.test(x)), q).toBe(false)
      expect(p.righe.some((r) => r.ok.some((x, j) => x && !r.dati?.[j])), q).toBe(true)
      if (p.opz) expect(p.righe.every((r) => r.ok.every((x) => p.opz!.includes(x))), q).toBe(true)
      expect(correggi(p, p.righe.map((r) => r.ok.map(() => '77'))).quota, q).toBeLessThan(1)
    }
    if (p.k === 'codice') {
      const usati = new Set(p.righe.join('\n').match(/\[\[\d+\]\]/g))
      expect([...usati].sort(), q).toEqual(p.buchi.map((_, k) => `[[${k}]]`))
      for (const b of p.buchi) {
        expect(new Set(b.opz).size, `${q} ${b.opz}`).toBe(b.opz.length)
        expect(b.opz.length, `${q} ${b.opz}`).toBeGreaterThan(1)
      }
    }
    if (p.k === 'ricorrenza') {
      expect(p.argomenti, q).toContain(p.ok[1])
      expect(p.resti, q).toContain(p.ok[2])
      expect(new Set(p.resti).size, q).toBe(p.resti.length)
    }
  }
  for (const t of testi(s)) {
    expect(t, `${chi}: ${t}`).not.toMatch(/undefined|NaN|\[object|—|null\b|\bInfinity|\[\[\d/)
    const fuori = t.replace(/```[\s\S]*?```/g, '')
    expect((fuori.match(/\$/g) ?? []).length % 2, `${chi}, dollari dispari: ${t}`).toBe(0)
    for (const m of fuori.matchAll(TEX)) expect(() => katex.renderToString(m[1] ?? m[2], { throwOnError: true, strict: false }), `${chi}: ${m[0]}`).not.toThrow()
    // fuori dalle formule niente comandi TeX rimasti soli
    expect(fuori.replace(TEX, '').replace(/`[^`]*`/g, ''), `${chi}: ${t}`).not.toMatch(/\\[a-z]+|\^\{|_\{/)
  }
}

describe('esercizi dello scritto', () => {
  for (const f of scritto.famiglie)
    it.each(f.varianti.map((_, i) => i))(`${f.id}, variante %i`, (v) => {
      for (let seme = 1; seme <= 25; seme++) controlla(crea(scritto, f, seme * 7919, v).s, `${f.id}:${v} seme ${seme * 7919}`)
    })
  it('lo stesso numero dà sempre lo stesso esercizio', () => {
    for (const f of scritto.famiglie) expect(JSON.stringify(crea(scritto, f, 42).s)).toBe(JSON.stringify(crea(scritto, f, 42).s))
  })
  it('le prove pronte hanno quattro esercizi dei quattro tipi, e usano varianti che esistono', () => {
    expect(scritto.prove.length).toBe(22)
    for (const p of scritto.prove) expect(componiProva(scritto, semeDi(p), p).map((x) => x.fam.tipo)).toEqual([1, 2, 3, 4])
    for (let i = 0; i < 30; i++) expect(componiProva(scritto, i).map((x) => x.fam.tipo)).toEqual([1, 2, 3, 4])
  })
})

/* Risultati presi da compiti ed esercizi già corretti, per controllare i motori. */
describe('confronto con soluzioni note', () => {
  const QUAD = { nome: '', tex: '', h: (k: number, i: number, m: number) => ((k % m) + i * i) % m }
  const op = (t: 'insert' | 'delete', k: number) => ({ t, k })
  it('tabella hash con ispezione quadratica e cancellazione', () => {
    const e = eseguiHash([op('insert', 39), op('insert', 15), op('insert', 18), op('insert', 17), op('insert', 28), op('delete', 17), op('insert', 6)], 11, QUAD)
    expect(e.T).toEqual([28, null, null, null, 15, null, 39, 18, null, null, 6])
    expect(e.passi.map((p) => p.dove)).toEqual([6, 4, 7, 10, 0, 10, 10])
    expect(e.L[6]).toEqual([6, 28, 39])
    expect(eseguiHash([17, 4, 7, 6, 28, 39].map((k) => op('insert', k)), 11, QUAD).T).toEqual([28, null, null, null, 4, null, 17, 7, null, 39, 6])
  })
  it('tabella hash a passi di 3', () => {
    const TRE = { nome: '', tex: '', h: (k: number, i: number, m: number) => ((k % m) + 3 * i) % m }
    const e = eseguiHash([op('insert', 17), op('insert', 4), op('insert', 10), op('insert', 25), op('insert', 46), op('delete', 17), op('insert', 11), op('delete', 25), op('insert', 39)], 7, TRE)
    expect(e.T).toEqual([39, null, 46, 11, 4, null, 10])
  })
  const daNodi = (n: Nodo): BST => {
    const T = new BST()
    const giro = (x?: Nodo, p: BST['root'] = null): BST['root'] => {
      if (!x) return null
      const y = T.make(Number(x.k))
      y.parent = p
      y.left = giro(x.s, y)
      y.right = giro(x.d, y)
      y.height = Math.max(y.left?.height ?? -1, y.right?.height ?? -1) + 1
      return y
    }
    T.root = giro(n)
    return T
  }
  const L = (k: number, s?: Nodo, d?: Nodo): Nodo => ({ k, ...(s ? { s } : {}), ...(d ? { d } : {}) })
  it('AVL, inserimento e cancellazione', () => {
    const T = daNodi(L(8, L(5, L(3, L(2, L(1)), L(4)), L(7, L(6))), L(16, L(13, L(11, L(10, L(9)), L(12)), L(15, L(14))), L(19, L(18, L(17)), L(20)))))
    const a = operaAvl(T, op('insert', 0))
    expect(a.passaggi).toEqual([{ u: 2, v: 1, tipo: 'SS' }])
    expect(a.dopo.s!.s).toEqual(L(3, L(1, L(0), L(2)), L(4)))
    const b = operaAvl(T, op('delete', 4))
    expect(b.passaggi[0]).toEqual({ u: 3, v: 1, tipo: 'SS' })
    expect(b.dopo.s!.s).toEqual(L(1, L(0), L(3, L(2))))
  })
  it('AVL, rimozione con rotazioni a cascata', () => {
    const T = daNodi(L(13, L(8, L(5, L(3, L(2, L(1)), L(4)), L(7, L(6))), L(11, L(10, L(9)), L(12))), L(18, L(16, L(15, L(14)), L(17)), L(20, L(19)))))
    const b = operaAvl(T, op('delete', 18))
    expect(b.pred).toBe(17)
    expect(b.passaggi.length).toBe(2)
    expect(b.dopo.k).toBe(8)
    expect(bilanciato(b.dopo)).toBe(true)
  })
  it('AVL, dopo ogni operazione l’albero resta ordinato e bilanciato', () => {
    const r = makeRng(5)
    for (let i = 0; i < 60; i++) {
      const T = new BST()
      const ch = new Set<number>()
      while (ch.size < 14) ch.add(r.int(1, 60))
      ch.forEach((k) => avlInsert(T, k))
      const via = r.pick([...ch])
      const e = operaAvl(T, op('delete', via))
      const io = (n?: Nodo): number[] => (n ? [...io(n.s), Number(n.k), ...io(n.d)] : [])
      expect(io(e.dopo)).toEqual([...ch].filter((k) => k !== via).sort((a, b) => a - b))
      expect(io(e.grezzo)).toEqual(io(e.dopo))
      expect(bilanciato(e.dopo)).toBe(true)
      expect(bilanciato(e.grezzo)).toBe(!e.passaggi.length)
      expect(daBst(T.root)).toEqual(e.dopo)
    }
  })
  it('heap', () => {
    const hp = (a: number[]) => {
      for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) sistema(a, a.length, i)
      return a
    }
    expect(hp([1, 9, 2, 16, 12, 11, 10])).toEqual([16, 12, 11, 9, 1, 2, 10])
    expect(hp([14, 29, 6, 24, 15, 2, 18])).toEqual([29, 24, 18, 14, 15, 2, 6])
    expect(hp([7, 1, 3, 9, 4, 8, 12])).toEqual([12, 9, 8, 1, 4, 7, 3])
    const a = [32, 12, 16, 11, 6, 10, 2, 9, 1]
    togliMassimo(a)
    expect(a).toEqual([16, 12, 10, 11, 6, 1, 2, 9])
    togliMassimo(a)
    expect(a).toEqual([12, 11, 10, 9, 6, 1, 2])
    inserisci(a, 13)
    expect(a).toEqual([13, 12, 10, 11, 6, 1, 2, 9])
  })
  it('zaino, le due tabelle', () => {
    expect(tabella('valore', [2, 1, 7, 6], [43.2, 65.4, 98.3, 96.3], 8)[3].map((x) => Math.round(Number(x) * 10) / 10)).toEqual([0, 65.4, 65.4, 108.6, 108.6, 108.6, 108.6, 161.7, 163.7])
    expect(tabella('valore', [2, 7, 6, 4], [2.7, 1.4, 1.5, 0.3], 10)[3].map((x) => Math.round(Number(x) * 10) / 10)).toEqual([0, 0, 2.7, 2.7, 2.7, 2.7, 3, 3, 4.2, 4.2, 4.2])
  })
  it('programmazione dinamica contro tutti i sottoinsiemi', () => {
    const r = makeRng(9)
    for (let i = 0; i < 80; i++) {
      const p = Array.from({ length: 4 }, () => r.int(1, 6))
      const v = Array.from({ length: 4 }, () => r.int(1, 9))
      const K = 9
      const tutti = Array.from({ length: 16 }, (_, s) => [0, 1, 2, 3].filter((k) => (s >> k) & 1))
      const peso = (c: number[]) => c.reduce((t, k) => t + p[k], 0)
      for (let j = 0; j <= K; j++) {
        const es = tutti.filter((c) => peso(c) === j)
        expect(tabella('valore', p, v, K)[3][j]).toBe(Math.max(...tutti.filter((c) => peso(c) <= j).map((c) => c.reduce((t, k) => t + v[k], 0))))
        expect(tabella('esiste', p, v, K)[3][j]).toBe(es.length > 0)
        expect(tabella('massimo', p, v, K)[3][j]).toBe(Math.max(-Infinity, ...es.map((c) => c.length)))
        expect(tabella('minimo', p, v, K)[3][j]).toBe(Math.min(Infinity, ...es.map((c) => c.length)))
      }
    }
  })
  it('Bellman-Ford, Dijkstra e la visita in ampiezza', () => {
    const g = toGraph({ n: 6, directed: 'yes', edges: '1-2:2 1-3:1 1-5:4 1-6:0 2-4:2 2-5:0 3-2:-1 3-6:-2 5-4:-1 6-5:2' })
    const b = bellmanDa(g, 1)
    expect(b.giri).toEqual([[0, 0, 1, 1, 1, -1], [0, 0, 1, -1, 0, -1]])
    expect(b.pred.slice(1)).toEqual([0, 3, 1, 5, 2, 3])
    const h = toGraph({ n: 6, directed: 'yes', edges: '1-2:3 1-3:1 1-5:4 1-6:0 2-4:3 3-2:1 3-6:1 2-5:0 5-4:1 6-5:4' })
    expect(dijkstraDa(h, 1).ordine).toEqual([1, 6, 3, 2, 5, 4])
    expect(dijkstraDa(h, 1).D.slice(1)).toEqual([0, 2, 1, 3, 2, 0])
    const t = toGraph({ n: 8, directed: 'no', edges: '1-2 1-4 2-3 3-4 3-5 4-5 4-6 5-8 6-7 7-8' })
    expect(bfsDa(t, 1).d[8]).toBe(3)
    expect(bfsDa(t, 1).ordine.slice(0, 6)).toEqual([1, 2, 4, 3, 5, 6])
  })
  it('Kruskal trova il minimo fra tutti gli alberi di copertura', () => {
    const r = makeRng(3)
    for (let i = 0; i < 25; i++) {
      const e: string[] = []
      for (let a = 1; a <= 5; a++) for (let b = a + 1; b <= 5; b++) if (r.next() < 0.75) e.push(`${a}-${b}:${r.int(1, 20)}`)
      const g = toGraph({ n: 5, directed: 'no', edges: e.join(' ') })
      let best = Infinity
      for (let s = 0; s < 1 << g.edges.length; s++) {
        const c = g.edges.filter((_, k) => (s >> k) & 1)
        if (c.length !== 4) continue
        if (bfsDa({ ...g, edges: c }, 1).ordine.length === 5) best = Math.min(best, c.reduce((t, x) => t + x.w, 0))
      }
      if (best < Infinity) expect(kruskalDi(g).tot).toBe(best)
    }
  })
  it('un albero ricostruito dalle visite va bene in qualsiasi forma compatibile', () => {
    const p: Passo = { k: 'albero', t: '', ok: L(1, L(2)), chiavi: [1, 2], visite: { pre: [1, 2], post: [2, 1] }, punti: 1, perche: '' }
    expect(correggi(p, L(1, undefined, L(2))).quota).toBe(1)
    expect(correggi({ ...p, ricerca: true } as Passo, L(1, L(2))).quota).toBe(0)
    expect(correggi({ ...p, ricerca: true } as Passo, L(1, undefined, L(2))).quota).toBe(1)
    expect(pre(L(5, L(3), L(8)))).toEqual([5, 3, 8])
    expect(post(L(5, L(3), L(8)))).toEqual([3, 8, 5])
  })
})
