import { describe, expect, it } from 'vitest'
import { makeRng } from '../../../lib/rng'
import { cardinalita, divisioni, frazioneTex, inBase, moltiplicazioni, positivi, valore } from './binario'
import { cifre, dec, esp, fl, mantissaA, meno, normaTex, per, somma, testo } from './decimale'
import { convolvi, gaussiano } from './immagini'
import { autoSim, cholesky, cond2, det, inversa, lu, mat, mv, norma1, norma2, normaFro, normaInf, normaP, rango, rangoK, risolvi, svd, tr, type Mat } from './matrici'
import { adatta, minimi, poli, potenze, rettaL1 } from './modelli'
import { eulero, euleroImplicito } from './ode'
import { PAESAGGI, armijo, discesa, gradiente } from './ottimo'
import { bisezione, newton, passiBisezione, puntoFisso } from './radici'

const vicine = (A: Mat, B: Mat, p = 9) => A.forEach((r, i) => r.forEach((v, j) => expect(v).toBeCloseTo(B[i][j], p)))

describe('conti di macchina a mano', () => {
  const op = (f: typeof somma, x: string, y: string, t: number, modo: 'tronca' | 'arrotonda' = 'tronca') => testo(fl(f(fl(dec(x), t, modo), fl(dec(y), t, modo)), t, modo))
  it('gli esempi svolti degli appunti', () => {
    expect(op(meno, '12.66', '0.234', 4)).toBe('12.42')
    expect(op(meno, '12.66', '0.234', 4, 'arrotonda')).toBe('12.43')
    expect(op(somma, '0.00394', '1.16', 4)).toBe('1.163')
    expect(op(meno, '3.89167', '0.45678', 4)).toBe('3.434')
    expect(op(meno, '3.89167', '0.45678', 4, 'arrotonda')).toBe('3.435')
    expect(op(per, '3.14159265', '2.718281828', 2, 'arrotonda')).toBe('8.4')
    expect(op(per, '4.567', '2.1', 3)).toBe('9.57')
    expect(op(somma, '12.37', '0.0846', 3)).toBe('12.3')
    expect(op(per, '4.718', '1.93', 3)).toBe('9.09')
  })
  it('forma normalizzata, riporto e cifre significative', () => {
    expect(normaTex(dec('282.94'))).toBe('0.28294 \\cdot 10^{3}')
    expect([cifre(dec('0.00394')), esp(dec('0.00394'))]).toEqual(['394', -2])
    expect(normaTex(fl(dec('9.996'), 3, 'arrotonda'), 3)).toBe('0.100 \\cdot 10^{2}')
    expect(mantissaA(dec('0.234'), 2)).toBe('0.00234')
    expect(testo(dec('-1500'))).toBe('-1500')
    expect(() => dec('ciao')).toThrow()
  })
})

describe('basi e numeri macchina', () => {
  it('conversioni', () => {
    expect(inBase(78)).toBe('1001110')
    expect(divisioni(78)).toHaveLength(7)
    expect(frazioneTex('0.625')).toBe('0.101')
    expect(frazioneTex('0.35')).toBe('0.01\\overline{0110}')
    expect(frazioneTex('0.3')).toBe('0.0\\overline{1001}')
    expect(moltiplicazioni('0.1').periodo).toBe(1)
    expect(valore('1011.01')).toBe(11.25)
  })
  it('quanti numeri ci sono in F', () => {
    for (const [b, t, L, U] of [[2, 3, -1, 2], [3, 2, -1, 1], [2, 4, -2, 2], [10, 2, 0, 1]]) expect(cardinalita(b, t, L, U)).toBe(2 * positivi(b, t, L, U).length + 1)
    expect(cardinalita(2, 3, -1, 2)).toBe(33)
    const v = positivi(2, 3, -1, 2).map((x) => x.v)
    expect([Math.min(...v), Math.max(...v)]).toEqual([0.25, 3.5])
  })
})

describe('algebra lineare', () => {
  const r = makeRng(4)
  const caso = (m: number, n = m): Mat => Array.from({ length: m }, () => Array.from({ length: n }, () => r.int(-6, 6)))
  it('PA = LU, determinante e soluzione', () => {
    for (let k = 0; k < 40; k++) {
      const A = caso(2 + (k % 4))
      const f = lu(A)
      if (!f.ok) continue
      vicine(mat(f.L, f.U), f.P.map((i) => A[i]))
      for (const x of f.L.flat()) expect(Math.abs(x)).toBeLessThanOrEqual(1 + 1e-12)
      const x = A.map(() => r.int(-4, 4))
      risolvi(A, mv(A, x))!.forEach((v, i) => expect(v).toBeCloseTo(x[i], 7))
      vicine(mat(A, inversa(A)!), A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0))), 7)
    }
    expect(det([[1, 2], [3, 4]])).toBeCloseTo(-2, 12)
    expect(det([[0, 1], [1, 0]])).toBeCloseTo(-1, 12)
  })
  it('Cholesky solo per le definite positive', () => {
    const A = [[4, 2, 2], [2, 5, 1], [2, 1, 5]]
    vicine(cholesky(A)!, [[2, 0, 0], [1, 2, 0], [1, 0, 2]])
    expect(cholesky([[1, 2], [2, 1]])).toBeNull()
    expect(autoSim(A).val.map((x) => +x.toFixed(9))).toEqual([8, 4, 2])
    expect(cond2(A)).toBeCloseTo(4, 10)
  })
  it('norme', () => {
    const A = [[1, -2], [3, 4]]
    expect([norma1(A), normaInf(A)]).toEqual([6, 7])
    expect(normaFro(A)).toBeCloseTo(Math.sqrt(30), 12)
    expect(norma2([[3, 0], [0, -5]])).toBeCloseTo(5, 12)
    expect([normaP([3, -4], 1), normaP([3, -4], 2), normaP([3, -4], Infinity)]).toEqual([7, 5, 4])
  })
  it('SVD ricostruisce la matrice, anche larga o di rango basso', () => {
    for (const [m, n] of [[3, 3], [5, 3], [3, 5], [6, 2]]) {
      const A = caso(m, n)
      const f = svd(A)
      vicine(rangoK(f, f.s.length), A)
      const k = Math.min(m, n)
      vicine(mat(tr(f.V), f.V), Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? 1 : 0))))
      for (let i = 1; i < f.s.length; i++) expect(f.s[i]).toBeLessThanOrEqual(f.s[i - 1] + 1e-12)
    }
    expect(rango([[1, 2], [2, 4], [3, 6]])).toBe(1)
    expect(cond2([[1, 2], [2, 4]])).toBe(Infinity)
  })
})

describe('modelli', () => {
  it('minimi quadrati e regolarizzazione', () => {
    const x = [0, 1, 2, 3]
    const c = minimi(potenze(x, 1), [1, 3, 5, 7])!
    expect(c[0]).toBeCloseTo(1, 10)
    expect(c[1]).toBeCloseTo(2, 10)
    const g = adatta(x, [1, 0, 2, 5], 3)
    x.forEach((t, i) => expect(g(t)).toBeCloseTo([1, 0, 2, 5][i], 8))
    const n = (l: number) => normaP(minimi(potenze(x, 1), [1, 3, 5, 7], l)!, 2)
    expect(n(10)).toBeLessThan(n(1))
    expect(poli([1, 0, 2], 3)).toBe(19)
  })
  it('la retta L1 ignora il punto fuori posto', () => {
    const [q, m] = rettaL1([0, 1, 2, 3, 4], [0, 1, 2, 3, 40])
    expect([q, m]).toEqual([0, 1])
  })
})

describe('equazioni non lineari', () => {
  const f = (x: number) => x * x - 2
  it('bisezione, Newton e punto fisso trovano √2', () => {
    const b = bisezione(f, 1, 2, 1e-8)
    expect(b[b.length - 1].c).toBeCloseTo(Math.SQRT2, 7)
    expect(newton(f, (x) => 2 * x, 1, 8).pop()).toBeCloseTo(Math.SQRT2, 12)
    expect(puntoFisso((x) => (x + 2 / x) / 2, 1, 8).pop()).toBeCloseTo(Math.SQRT2, 12)
    expect(passiBisezione(0, 1, 1e-3)).toBe(9)
  })
})

describe('ottimizzazione', () => {
  it('i gradienti scritti a mano coincidono con quelli numerici, e i minimi sono minimi', () => {
    for (const p of PAESAGGI) {
      const n = gradiente(p.f)
      for (const [x, y] of [p.da, [0.3, 0.7], [-1.1, 0.2]] as [number, number][]) {
        const [a, b] = p.g(x, y)
        const [c, d] = n(x, y)
        expect(a, p.id).toBeCloseTo(c, 4)
        expect(b, p.id).toBeCloseTo(d, 4)
      }
      for (const [x, y] of p.minimi) expect(Math.hypot(...p.g(x, y)), p.id).toBeLessThan(2e-3)
      const fine = discesa(p.g, p.da, p.alfa, 3000).pop()!
      expect(Math.min(...p.minimi.map(([x, y]) => Math.hypot(fine[0] - x, fine[1] - y))), p.id).toBeLessThan(0.02)
    }
  })
  it('oltre 2/L la discesa diverge', () => {
    const p = PAESAGGI.find((x) => x.id === 'valle')!
    expect(Math.hypot(...discesa(p.g, p.da, 0.19, 400).pop()!)).toBeLessThan(0.01)
    expect(Math.hypot(...discesa(p.g, p.da, 0.21, 400).pop()!)).toBeGreaterThan(100)
  })
  it('Armijo accetta solo una discesa sufficiente', () => {
    const r = armijo((x) => x[0] ** 2, (x) => [2 * x[0]], [3], 1)
    expect(r.prove.map((p) => p.ok)).toEqual([false, true])
    expect(r.alfa).toBe(0.5)
  })
})

describe('equazioni differenziali', () => {
  const f = (_: number, y: number) => -2 * y
  it('esplicito e implicito sul problema modello', () => {
    expect(eulero(f, 0, 1, 0.25, 2).map((p) => p[1])).toEqual([1, 0.5, 0.25])
    expect(euleroImplicito(f, 0, 1, 0.5, 2).map((p) => +p[1].toFixed(10))).toEqual([1, 0.5, 0.25])
  })
  it('dimezzando h l’errore circa si dimezza', () => {
    const err = (n: number) => Math.abs(eulero(f, 0, 1, 1 / n, n).pop()![1] - Math.exp(-2))
    expect(err(100) / err(200)).toBeCloseTo(2, 1)
  })
})

describe('immagini', () => {
  it('convoluzione', () => {
    const X = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
    const K = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    expect(convolvi(X, K)).toEqual(K)
    expect(convolvi(X, K, 'zeri', false)).toEqual([[9, 8, 7], [6, 5, 4], [3, 2, 1]])
    expect(gaussiano(5, 1).flat().reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12)
    const piatta = convolvi([[2, 2, 2], [2, 2, 2], [2, 2, 2]], gaussiano(3, 1), 'replica')
    for (const v of piatta.flat()) expect(v).toBeCloseTo(2, 12)
  })
})
