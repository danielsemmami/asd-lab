import { describe, expect, it } from 'vitest'
import { makeRng } from '../../../lib/rng'
import { FORMATI } from '../content/formati'
import { convolvi } from '../num/immagini'
import * as L from './logica'

const semi = (n: number) => Array.from({ length: n }, (_, i) => makeRng(1000 + i * 7919))

describe('golf in discesa', () => {
  it('ogni buca si finisce nel par, con le forze scritte o cercandole', () => {
    for (const b of L.BUCHE) {
      const p = L.paesaggio(b.id)
      if (b.via.length) {
        let q = b.da
        for (const alfa of b.via) {
          const m = L.mira(p, q)!
          // la forza scritta si aggiusta di poco, come fa chi gioca con il cursore
          const s = Math.min(m.max, alfa * m.g)
          q = L.colpo(q, m, s)
        }
        if (b.id !== 'due') expect(L.dentro(b, q), b.id).toBe(true)
        expect(b.via.length).toBeLessThanOrEqual(b.par)
      }
      // ricerca in larghezza: il minimo di colpi non supera il par
      let fronte: L.P2[] = [b.da]
      let k = 0
      let fatto = false
      const visti = new Set<string>()
      while (!fatto && k < b.par) {
        k++
        const nuovo: L.P2[] = []
        for (const q of fronte) {
          const m = L.mira(p, q)
          if (!m || fatto) continue
          for (let i = 1; i <= 300 && !fatto; i++) {
            const z = L.colpo(q, m, (m.max * i) / 300)
            fatto = L.dentro(b, z)
            const c = z.map((v) => Math.round(v * 40)).join()
            if (!visti.has(c)) {
              visti.add(c)
              nuovo.push(z)
            }
          }
        }
        fronte = nuovo
      }
      expect(fatto, b.id).toBe(true)
    }
  })
  it('un colpo resta sempre dentro la mappa e la partenza non è in buca', () => {
    const g = makeRng(5)
    for (const b of L.BUCHE) {
      const p = L.paesaggio(b.id)
      expect(L.dentro(b, b.da)).toBe(false)
      let q = b.da
      for (let k = 0; k < 300; k++) {
        const m = L.mira(p, q)
        if (!m) {
          q = b.da
          continue
        }
        q = L.colpo(q, m, m.max * g.next())
        expect(q[0]).toBeGreaterThanOrEqual(p.x[0] - 1e-9)
        expect(q[0]).toBeLessThanOrEqual(p.x[1] + 1e-9)
        expect(q[1]).toBeGreaterThanOrEqual(p.y[0] - 1e-9)
        expect(q[1]).toBeLessThanOrEqual(p.y[1] + 1e-9)
      }
    }
  })
  it('i punti premiano chi sta sotto il par', () => {
    expect(L.puntiBuca(1, 2, false)).toBe(125)
    expect(L.puntiBuca(2, 2, false)).toBe(100)
    expect(L.puntiBuca(2, 2, true)).toBe(80)
    expect(L.puntiBuca(12, 2, true)).toBe(10)
  })
})

describe('domino di matrici', () => {
  it('ogni mano ha una soluzione lunga almeno quanto il livello', () => {
    for (const g of semi(60))
      for (let l = 0; l < 5; l++) {
        const m = L.manoDomino(g, l)
        expect(m.tessere.length).toBeLessThanOrEqual(9)
        expect(m.migliore).toBeGreaterThanOrEqual(L.LUNGHEZZE[l])
        for (const t of m.tessere) expect(t.a).not.toBe(t.b)
        const via = L.catenaLunga(m.tessere, m.r, m.c)
        expect(new Set(via).size).toBe(via.length)
        let qui = m.r
        for (const i of via) {
          const t = m.tessere[i]
          expect([t.a, t.b]).toContain(qui)
          qui = t.a === qui ? t.b : t.a
        }
        expect(qui).toBe(m.c)
      }
  })
  it('la catena più lunga vale 125 punti', () => {
    expect(L.puntiCatena(4, 4)).toBe(125)
    expect(L.puntiCatena(2, 4)).toBe(50)
  })
})

describe('caccia allo zero', () => {
  it('la curva cambia segno una volta sola e la bisezione la trova in sei o sette prove', () => {
    for (const g of semi(80))
      for (let l = 0; l < 5; l++) {
        const c = L.curvaNascosta(g, l)
        expect(Math.sign(c.f(c.a))).toBe(-Math.sign(c.f(c.b)))
        let cambi = 0
        for (let i = 1; i <= 400; i++) if (Math.sign(c.f(c.a + ((c.b - c.a) * i) / 400)) * Math.sign(c.f(c.a + ((c.b - c.a) * (i - 1)) / 400)) < 0) cambi++
        expect(cambi).toBeLessThanOrEqual(1)
        expect(Math.abs(c.f(c.z))).toBeLessThan(1e-12)
        expect(c.bisezione).toBeGreaterThanOrEqual(6)
        expect(c.bisezione).toBeLessThanOrEqual(7)
      }
  })
})

describe('retta a occhio', () => {
  it('la retta calcolata è davvero la migliore e i punti stanno nel foglio', () => {
    for (const g of semi(60))
      for (let l = 0; l < 5; l++) {
        const n = L.nuvola(g, l)
        for (const [dm, dq] of [[0.02, 0], [-0.02, 0], [0, 0.1], [0, -0.1], [0.03, -0.15]]) expect(L.sse(n.x, n.y, n.m + dm, n.q + dq)).toBeGreaterThan(n.sse)
        expect(L.giustezza(n, n.m, n.q)).toBeCloseTo(100, 6)
        expect(L.giustezza(n, 0, 0)).toBeLessThan(60)
        // le due maniglie della soluzione si raggiungono
        for (const x of [0.4, 9.6]) expect(Math.abs(n.m * x + n.q - 5)).toBeLessThan(6.5)
      }
  })
})

describe('taglia la matrice', () => {
  it('legge le fette come Python', () => {
    const A = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    const p = (s: string) => [...L.prende(A, s)!].sort().join(' ')
    expect(p('A[1]')).toBe('1,0 1,1 1,2')
    expect(p('A[:, -1]')).toBe('0,2 1,2 2,2')
    expect(p('A[1:, :2]')).toBe('1,0 1,1 2,0 2,1')
    expect(p('A[::2]')).toBe('0,0 0,1 0,2 2,0 2,1 2,2')
    expect(p('A[[0, 2]]')).toBe('0,0 0,1 0,2 2,0 2,1 2,2')
    expect(p('A[0, 2]')).toBe('0,2')
    expect(p('A[A > 7]')).toBe('2,1 2,2')
    expect(p('A[A % 2 == 0]')).toBe('0,1 1,0 1,2 2,1')
    expect(p('A[:, [0, 1]]')).toBe('0,0 0,1 1,0 1,1 2,0 2,1')
    expect(L.prende(A, 'A[5]')).toBeNull()
    expect(L.prende(A, 'A[0, 1, 2]')).toBeNull()
  })
  it('quattro risposte diverse, una sola prende le caselle accese', () => {
    for (const g of semi(120))
      for (const l of [0, 2, 4, 6, 8, 12]) {
        const d = L.domandaFetta(g, l)
        expect(new Set(d.opzioni).size).toBe(4)
        const insiemi = d.opzioni.map((o) => [...L.prende(d.A, o)!].sort().join(' '))
        expect(new Set(insiemi).size).toBe(4)
        expect(insiemi.filter((s) => s === [...d.caselle].sort().join(' '))).toHaveLength(1)
        expect(d.opzioni).toContain(d.giusta)
        for (const o of d.opzioni) expect(o).not.toMatch(/undefined|NaN|--|: :/)
      }
  })
})

describe('che cosa è successo', () => {
  it('le quattro risposte danno immagini diverse fra loro', () => {
    for (const g of semi(6)) {
      let ultimo: string | undefined
      for (let i = 0; i < 9; i++) {
        const d = L.domandaImmagine(g, i, ultimo)
        ultimo = d.quadro
        expect(d.opzioni).toHaveLength(4)
        expect(d.opzioni).toContain(d.giusta)
        const R = d.opzioni.map((o) => o.fai(d.prima))
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) expect(L.distanza(R[a], R[b]), `${d.quadro} ${d.opzioni[a].id} ${d.opzioni[b].id}`).toBeGreaterThan(0.012)
        if (d.tipo !== 'rango' && d.giusta.id !== 'fermo') expect(L.distanza(d.giusta.fai(d.prima), d.prima), `${d.quadro} ${d.giusta.id}`).toBeGreaterThan(0.008)
        for (const r of R) for (const v of r.flat()) expect(Number.isFinite(v)).toBe(true)
      }
    }
  })
  it('i nuclei scritti sono quelli usati, con il ribaltamento della convoluzione', () => {
    for (const t of L.NUCLEI) expect(t.K!.flat()).toHaveLength(9)
    // un gradino da scuro a chiaro verso destra: ribaltato, il filtro dei bordi verticali dà valori negativi
    const X = Array.from({ length: 6 }, () => [0, 0, 0, 1, 1, 1])
    expect(L.NUCLEI.find((t) => t.id === 'sobelx')!.fai(X)[2][3]).toBeLessThan(0)
    for (const t of L.NUCLEI) if (t.id !== 'media') expect(t.fai(X)).toEqual(convolvi(X, t.K!, 'replica'))
    expect(L.NUCLEI.find((t) => t.id === 'sobely')!.fai(X)[2][3]).toBeCloseTo(0, 12)
  })
})

describe('interruttori', () => {
  it('il numero si può sempre comporre e non si ripete subito', () => {
    for (const g of semi(40)) {
      let ultimo: number | undefined
      for (let l = 0; l < 14; l++) {
        const b = L.bersaglio(g, l, ultimo)
        expect(b.n).not.toBe(ultimo)
        ultimo = b.n
        let r = b.n
        for (const w of b.pesi) if (r >= w) r -= w
        expect(r).toBe(0)
        expect(b.n).toBeGreaterThan(0)
        if (b.dopoVirgola) expect(Number.isInteger(b.n)).toBe(false)
      }
    }
  })
})

it('ogni gioco del corso ha la sua pagina', async () => {
  const { GIOCHI } = await import('./elenco')
  const { calcolo } = await import('../index')
  const condivisi = ['bug', 'pezzi', 'pila', 'fantasma', 'mistero', 'duello', 'verofalso', 'dimostra']
  for (const f of FORMATI) expect(condivisi.includes(f.id) || f.id in GIOCHI, f.id).toBe(true)
  expect(calcolo.giochi).toBe(GIOCHI)
})
