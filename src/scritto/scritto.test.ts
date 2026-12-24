import { describe, expect, it } from 'vitest'
import { emptyProgress, type Progress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { PUNTI_SCRITTO, votoProva } from '../lib/voti'
import { correggi, inOttavi, norma, vuota } from './correggi'
import { SOGLIA, migliore, scegliVariante, svolte } from './esiti'
import { componiProva, crea, pesca, piuUscite, uscite } from './genera'
import type { Famiglia, Passo, Scritto, Svolgimento } from './tipi'

const passo = (x: Partial<Passo> & { k: Passo['k'] }): Passo => ({ t: 'domanda', punti: 1, perche: 'perché sì', ...x }) as Passo
const finto = (titolo: string): (() => Svolgimento) => () => ({ titolo, testo: 'testo', passi: [passo({ k: 'numero', ok: 3, punti: 1 }), passo({ k: 'numero', ok: 4, punti: 3 })], soluzione: 'fine' })
const fam = (id: string, tipo: 1 | 2 | 3 | 4, varianti: number): Famiglia => ({ id, tipo, nome: id, cap: [tipo], varianti: Array.from({ length: varianti }, (_, i) => finto(`${id} ${i}`)) })
const sc: Scritto = {
  minuti: 120,
  tipi: ([1, 2, 3, 4] as const).map((n) => ({ n, nome: `tipo ${n}`, descrizione: '', minuti: 30, controlla: ['a', 'b', 'c'] })),
  famiglie: [fam('a', 1, 3), fam('b', 1, 1), fam('c', 2, 1), fam('d', 3, 1), fam('e', 4, 2)],
  prove: [
    { id: '2024-01-01', nome: 'una', nota: '', schema: ['a:1', 'c:0', 'd:0', 'e:0'] },
    { id: '2025-01-01', nome: 'due', nota: '', schema: ['a:1', 'c:0', 'd:0', 'e:1'] },
  ],
}
const con = (best: Record<string, number>): Progress => ({ ...emptyProgress, best })

describe('il voto di una prova', () => {
  it('nelle prove scritte un punto è un trentesimo, da 31 in su c’è la lode', () => {
    expect(votoProva({ score: 17.5, total: PUNTI_SCRITTO })).toMatchObject({ v: 18, lode: false, nome: '18' })
    expect(votoProva({ score: 17, total: PUNTI_SCRITTO }).v).toBe(17)
    expect(votoProva({ score: 30.5, total: PUNTI_SCRITTO })).toMatchObject({ v: 30, lode: false })
    expect(votoProva({ score: 31, total: PUNTI_SCRITTO })).toMatchObject({ v: 30, lode: true, nome: '30 e lode' })
    expect(votoProva({ score: 32, total: PUNTI_SCRITTO }).v).toBe(30)
  })
  it('le altre prove si riportano in trentesimi', () => {
    expect(votoProva({ score: 9, total: 12 }).v).toBe(23)
    expect(votoProva({ score: 12, total: 12 })).toMatchObject({ v: 30, lode: false })
    expect(votoProva({ score: 0, total: 0 }).v).toBe(0)
  })
})

describe('correzione', () => {
  it('lo stesso valore si può scrivere in più modi', () => {
    expect(norma('−3')).toBe(norma('-3'))
    expect(norma('2,50')).toBe(norma(2.5))
    expect(norma('inf')).toBe('∞')
    expect(norma('/')).toBe('')
    expect(norma('Sì')).toBe(norma('V'))
  })
  it('una fila conta solo se ha la lunghezza giusta, e metà punti se è quasi tutta giusta', () => {
    const p = passo({ k: 'fila', ok: [1, 2, 3, 4] })
    expect(correggi(p, '1, 2, 3, 4').quota).toBe(1)
    expect(correggi(p, '[1 2 3 4]').quota).toBe(1)
    expect(correggi(p, '1, 2, 4, 4').quota).toBeCloseTo(0.375)
    expect(correggi(p, '1, 2, 3').quota).toBe(0)
  })
  it('una risposta vuota è vuota, un albero già dato no', () => {
    expect(vuota(passo({ k: 'numero', ok: 1 }), ' ')).toBe(true)
    expect(vuota(passo({ k: 'fila', ok: [1] }), undefined)).toBe(true)
    expect(vuota(passo({ k: 'celle', righe: [{ nome: '', ok: ['1', '2'] }] }), [['', '']])).toBe(true)
    expect(vuota(passo({ k: 'albero', ok: { k: 1 }, chiavi: [1] }), undefined)).toBe(true)
    expect(vuota(passo({ k: 'albero', ok: { k: 1 }, chiavi: [], parti: { k: 1 } }), undefined)).toBe(false)
  })
  it('i punti vanno di mezzo in mezzo', () => {
    expect(inOttavi(1, 3)).toBe(2.5)
    expect(inOttavi(3, 3)).toBe(8)
    expect(inOttavi(0, 3)).toBe(0)
  })
})

describe('scelta degli esercizi', () => {
  it('ogni esercizio vale 8 punti', () => {
    const { s } = crea(sc, sc.famiglie[0], 5, 2)
    expect(s.passi.map((p) => p.punti)).toEqual([2, 6])
    expect(s.titolo).toBe('a 2')
  })
  it('conta quante volte è uscito un argomento, e una sua variante', () => {
    expect(uscite(sc, 'a')).toBe(2)
    expect(uscite(sc, 'e', 0)).toBe(1)
    expect(uscite(sc, 'b')).toBe(0)
  })
  it('fra i più usciti ci sono sempre i quattro tipi', () => {
    expect(piuUscite(sc, 4).map((f) => f.tipo).sort()).toEqual([1, 2, 3, 4])
    expect(piuUscite(sc, 4).map((f) => f.id)).toContain('a')
    expect(piuUscite(sc, Infinity)).toHaveLength(5)
  })
  it('un esercizio già svolto torna di rado, e mai due volte di fila', () => {
    const f = sc.famiglie[0]
    const r = makeRng(3)
    const volte = [0, 0, 0]
    for (let i = 0; i < 600; i++) volte[scegliVariante(sc, con({ 's:a:1': 8 }), f, r)]++
    expect(volte[1]).toBeLessThan(volte[0])
    for (let i = 0; i < 100; i++) expect(scegliVariante(sc, con({}), f, r, 1)).not.toBe(1)
    expect(scegliVariante(sc, con({}), sc.famiglie[1], r, 0)).toBe(0) // ne esiste una sola
  })
  it('conta come svolti quelli sopra la soglia', () => {
    const p = con({ 's:a:0': SOGLIA, 's:a:1': SOGLIA - 0.5 })
    expect(svolte(p, sc.famiglie[0])).toBe(1)
    expect(migliore(p, sc.famiglie[0], 1)).toBe(SOGLIA - 0.5)
    expect(migliore(p, sc.famiglie[0], 2)).toBeUndefined()
  })
  it('una prova ha sempre i quattro tipi, e lo stesso numero dà la stessa prova', () => {
    const r = makeRng(1)
    for (let i = 0; i < 20; i++) expect(pesca(sc, 1, r).tipo).toBe(1)
    const una = componiProva(sc, 77)
    expect(una.map((x) => x.fam.tipo)).toEqual([1, 2, 3, 4])
    expect(componiProva(sc, 77).map((x) => [x.fam.id, x.variante, x.seme])).toEqual(una.map((x) => [x.fam.id, x.variante, x.seme]))
    expect(componiProva(sc, 5, sc.prove[1]).map((x) => `${x.fam.id}:${x.variante}`)).toEqual(sc.prove[1].schema)
  })
})
