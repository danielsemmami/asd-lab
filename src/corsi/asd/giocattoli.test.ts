import { describe, expect, it } from 'vitest'
import * as L from './giocattoli/logica'
import { makeRng } from '../../lib/rng'

const semi = Array.from({ length: 60 }, (_, i) => i * 7919 + 3)

describe('giocattoli', () => {
  it('fila: seguendo gli aiuti si arriva in fondo con gli scambi minimi', () => {
    for (const s of semi) {
      const a = L.nuovaFila(makeRng(s))
      expect(L.inOrdine(a)).toBe(false)
      let k = 0
      for (let m = L.mossaFila(a); m; m = L.mossaFila(a)) {
        ;[a[m[0]], a[m[1]]] = [a[m[1]], a[m[0]]]
        k++
      }
      expect(k).toBeLessThanOrEqual(6)
      expect(L.inOrdine(a)).toBe(true)
    }
    expect(L.scambiMinimi([2, 1, 4, 3])).toBe(2)
    expect(L.scambiMinimi([2, 3, 4, 1])).toBe(3)
  })
  it('porte: aprendo quella in mezzo bastano sempre quattro tentativi', () => {
    for (const s of semi) {
      const p = L.nuovePorte(makeRng(s))
      for (const cercato of p.numeri) {
        const q = { ...p, cercato }
        const aperte: number[] = []
        while (!aperte.some((i) => q.numeri[i] === cercato)) {
          const [a, b] = L.rimaste(q, aperte)
          expect(a).toBeLessThanOrEqual(b)
          aperte.push((a + b) >> 1)
        }
        expect(aperte.length).toBeLessThanOrEqual(L.tentativi(p.numeri.length))
      }
    }
    expect(L.tentativi(15)).toBe(4)
  })
  it('strada: Dijkstra coincide con la ricerca di tutti i cammini', () => {
    for (const s of semi) {
      const m = L.nuovaStrada(makeRng(s))
      let best = Infinity
      const cerca = (u: number, visti: number[], c: number) => {
        if (u === 7) best = Math.min(best, c)
        else for (const [v, w] of L.vicini(m, u)) if (!visti.includes(v)) cerca(v, [...visti, v], c + w)
      }
      cerca(0, [0], 0)
      expect(L.distanze(m, 0).d[7]).toBe(best)
      expect(L.goloso(m, 0, 7)).toBeGreaterThan(best)
    }
  })
  it('ponti: l’albero di Kruskal è il più economico tra tutti quelli possibili', () => {
    for (const s of semi.slice(0, 12)) {
      const m = L.nuoviPonti(makeRng(s))
      const t = L.alberoMinimo(m)
      expect(t).toHaveLength(7)
      let best = Infinity
      for (let k = 0; k < 1 << m.archi.length; k++) {
        const sc = m.archi.map((_, i) => i).filter((i) => k & (1 << i))
        if (sc.length === 7 && new Set(L.componenti(m, sc)).size === 1) best = Math.min(best, L.costo(m, sc))
      }
      expect(L.costo(m, t)).toBe(best)
    }
  })
  it('dischi: l’aiuto finisce in 2^n − 1 mosse, e da ogni posizione arriva in fondo', () => {
    for (const n of [3, 4, 5]) {
      let p = L.pioliIniziali(n)
      let k = 0
      for (let m = L.mossaDischi(p); m; m = L.mossaDischi(p)) {
        const q = L.sposta(p, ...m)
        expect(q).not.toBeNull()
        p = q!
        k++
      }
      expect(p[2]).toHaveLength(n)
      expect(k).toBe(2 ** n - 1)
    }
    for (const s of semi) {
      const r = makeRng(s)
      let p = L.pioliIniziali(4)
      for (let i = 0; i < 30; i++) p = L.sposta(p, r.int(0, 2), r.int(0, 2)) ?? p
      for (let i = 0; i < 16; i++) {
        const m = L.mossaDischi(p)
        if (m) p = L.sposta(p, ...m)!
      }
      expect(p[2]).toHaveLength(4)
    }
    expect(L.sposta([[3, 2], [1], []], 0, 1)).toBeNull()
  })
  it('zaino: la scelta golosa non basta mai e la migliore ci sta', () => {
    for (const s of semi) {
      const z = L.nuovoZaino(makeRng(s))
      const b = L.miglioreZaino(z)
      const scelti = z.oggetti.filter((o) => b.scelti.includes(o.id))
      expect(scelti.reduce((t, o) => t + o.peso, 0)).toBeLessThanOrEqual(z.max)
      expect(scelti.reduce((t, o) => t + o.valore, 0)).toBe(b.valore)
    }
  })
  it('resto: con gli euro la moneta grande è ottima, con le monete strane no', () => {
    for (const s of semi) {
      const e = L.nuovoResto(makeRng(s), false)
      expect(L.monetaGrande(e.monete, e.somma)).toHaveLength(L.minimoMonete(e.monete, e.somma).length)
      const x = L.nuovoResto(makeRng(s), true)
      const m = L.minimoMonete(x.monete, x.somma)
      expect(m.reduce((a, b) => a + b, 0)).toBe(x.somma)
      expect(m.length).toBeLessThan(L.monetaGrande(x.monete, x.somma).length)
    }
  })
  it('tratto: Kadane coincide con la prova di tutti i tratti', () => {
    for (const s of semi) {
      const v = L.nuovoTratto(makeRng(s))
      let best = -Infinity
      for (let i = 0; i < v.length; i++) for (let j = i, t = 0; j < v.length; j++) best = Math.max(best, (t += v[j]))
      const b = L.migliorTratto(v)
      expect(b.somma).toBe(best)
      expect(v.slice(b.da, b.a + 1).reduce((a, x) => a + x, 0)).toBe(best)
    }
  })
  it('albero: letto da sinistra a destra è in ordine', () => {
    const leggi = (t?: L.Ramo): number[] => (t ? [...leggi(t.s), t.v, ...leggi(t.d)] : [])
    for (const s of semi) {
      const n = L.nuoviNumeri(makeRng(s))
      expect(new Set(n).size).toBe(7)
      const t = n.reduce<L.Ramo | undefined>((a, x) => L.innesta(a, x), undefined)
      expect(leggi(t)).toEqual([...n].sort((a, b) => a - b))
    }
  })
  it('Huffman: costo dell’esempio classico', () => {
    expect(L.costoHuffman([45, 13, 12, 16, 9, 5])).toBe(224)
  })
})
