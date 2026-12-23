import { describe, expect, it } from 'vitest'
import { BUGS } from './content/bugs'
import { algoById, chapters } from './content/chapters'
import { MAP_EDGES, MAP_POS, prereqs } from './content/map'
import { MYSTERIES } from './content/mystery'
import { WEEK_THEMES } from './content/formati'
import { PUZZLES } from './content/puzzles'
import { asd } from '.'
import { attiva } from '../attivo'
import { bodyOf, codeOf, firstError, freeStarts, makePieces } from '../../arena/pezzi'
import { dailyMissions, dailyMystery, provaSet, provaVoto, weekKey, weekSet, weekTheme } from '../../lib/arena'
import { dailySet } from '../../lib/daily'
import { emptyProgress } from '../../lib/progress'
import { makeRng } from '../../lib/rng'

attiva(asd)

describe('caccia al bug', () => {
  for (const b of BUGS)
    it(`${b.algo}: ${b.ok}`, () => {
      const lines = codeOf(b.algo)
      expect(lines.filter((l) => l.includes(b.ok)).length, 'riga originale unica').toBe(1)
      const src = lines.find((l) => l.includes(b.ok))!
      expect(lines, 'la riga sbagliata non è già nel codice').not.toContain(src.replace(b.ok, b.ko))
      expect(new Set([b.ok, b.ko, ...b.alt]).size).toBe(4)
      expect(b.why.length).toBeGreaterThan(40)
    })
})

describe('codice a pezzi', () => {
  for (const p of PUZZLES)
    it(p.id, () => {
      const { body } = bodyOf(p.algo, p.fn)
      expect(body.length).toBeGreaterThanOrEqual(3)
      const right = body.map((l) => l.text)
      expect(freeStarts(p, body).every((s) => s >= 0), 'gruppi scambiabili trovati').toBe(true)
      expect(firstError(p, body, right)).toBe(-1)
      const r = makeRng(5)
      for (let k = 0; k < 40; k++) {
        const pieces = makePieces(p, r, 2)
        const real = pieces.filter((x) => !x.fake).map((x) => x.text)
        expect([...real].sort()).toEqual([...right].sort())
        expect(firstError(p, body, real)).toBeGreaterThanOrEqual(0)
        for (const f of pieces.filter((x) => x.fake)) expect(right).not.toContain(f.text)
      }
      // ogni gruppo accetta lo scambio delle prime due righe, se i vincoli lo permettono
      freeStarts(p, body).forEach((s, g) => {
        if ((p.free![g].before ?? []).some(([a, b]) => a === 0 && b === 1)) return
        const x = [...right]
        ;[x[s], x[s + 1]] = [x[s + 1], x[s]]
        expect(firstError(p, body, x)).toBe(-1)
      })
    })
  it('rispetta i vincoli dentro un gruppo', () => {
    const p = PUZZLES.find((x) => x.id === 'bfs')!
    const { body } = bodyOf(p.algo, p.fn)
    const x = body.map((l) => l.text)
    ;[x[2], x[3]] = [x[3], x[2]] // Enqueue prima di creare la coda
    expect(firstError(p, body, x)).toBe(2)
  })
})

describe('algoritmo misterioso', () => {
  it('riferimenti validi e indizi distinti', () => {
    for (const m of MYSTERIES) {
      expect(algoById[m.algo], m.algo).toBeTruthy()
      expect(new Set(m.clues).size).toBe(5)
      // il nome non compare negli indizi
      expect(m.clues.join(' ').toLowerCase()).not.toContain(algoById[m.algo].name.toLowerCase())
    }
    expect(dailyMystery('2026-12-22')).toBe(dailyMystery('2026-12-22'))
  })
})

describe('sfide a calendario', () => {
  it('la chiave della settimana è sempre un lunedì', () => {
    for (let i = 0; i < 400; i++) {
      const d = new Date(2026, 0, 1 + i, 12)
      const k = weekKey(d)
      expect(new Date(`${k}T12:00:00`).getDay()).toBe(1)
      expect((d.getTime() - new Date(`${k}T12:00:00`).getTime()) / 86400000).toBeLessThan(7.1)
    }
  })
  it('i temi si alternano e ogni set è riproducibile', () => {
    const seen = new Set<string>()
    for (let i = 0; i < WEEK_THEMES.length; i++) {
      const k = weekKey(new Date(2026, 11, 21 + 7 * i, 12))
      seen.add(weekTheme(k).id)
      const s = weekSet(k)
      expect(s).toHaveLength(10)
      expect(s.map((q) => q.ex.prompt)).toEqual(weekSet(k).map((q) => q.ex.prompt))
      expect(s.every((q) => weekTheme(k).chapters.includes(q.gen.chapter))).toBe(true)
    }
    expect(seen.size).toBe(WEEK_THEMES.length)
  })
  it('sfida del giorno: 6 capitoli diversi, uguale per tutti', () => {
    const a = dailySet('2026-12-22')
    expect(new Set(a.map((q) => q.gen.chapter)).size).toBe(6)
    expect(a.map((q) => q.ex.prompt)).toEqual(dailySet('2026-12-22').map((q) => q.ex.prompt))
  })
  it('missioni: tre al giorno, distinte e raggiungibili', () => {
    for (let i = 0; i < 60; i++) {
      const m = dailyMissions(emptyProgress, `2027-01-${i}`)
      expect(new Set(m.map((x) => x.id)).size).toBe(3)
      for (const x of m) expect(x.value).toBe(0)
    }
  })
})

describe('libretto', () => {
  it('voti in trentesimi e lode', () => {
    expect(provaVoto(6, 800)).toEqual({ v: 30, lode: true })
    expect(provaVoto(6, 10)).toEqual({ v: 30, lode: false })
    expect(provaVoto(4, 800)).toEqual({ v: 20, lode: false })
    expect(provaVoto(3, 0).v).toBe(15)
  })
  it('ogni capitolo ha una prova da 6 esercizi', () => {
    for (const c of chapters) expect(provaSet(c.n, makeRng(1))).toHaveLength(6)
  })
})

describe('mappa dei capitoli', () => {
  it('ogni capitolo ha una posizione e i prerequisiti vengono sempre prima', () => {
    expect(Object.keys(MAP_POS)).toHaveLength(14)
    for (const [a, b] of MAP_EDGES) expect(a).toBeLessThan(b)
    for (const c of chapters) if (c.n > 1) expect(prereqs(c.n).has(1), `capitolo ${c.n}`).toBe(true)
  })
})
