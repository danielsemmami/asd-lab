import { describe, expect, it } from 'vitest'
import { answerString } from '../../components/ExerciseCard'
import { checkExercise } from '../../exercises/types'
import { makeRng } from '../../lib/rng'
import { componi, generators } from './generatori'
import { testo } from './prova'

describe('esercizi con numeri nuovi', () => {
  it('id diversi, tutti i capitoli coperti, e metodi collegati che esistono', async () => {
    expect(new Set(generators.map((g) => g.id)).size).toBe(generators.length)
    for (let c = 1; c <= 13; c++) expect(generators.filter((g) => g.chapter === c).length, `capitolo ${c}`).toBeGreaterThanOrEqual(5)
    const { algorithms } = await import('./algorithms')
    for (const g of generators) if (g.algo) expect(algorithms.some((a) => a.id === g.algo), g.algo).toBe(true)
  })
  for (const g of generators)
    it(`${g.id}`, () => {
      const r = makeRng(77)
      const viste = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const ex = g.gen(r)
        const dove = `${g.id} #${k}`
        if (k < 60) for (const [n, s] of Object.entries({ q: ex.prompt, why: ex.explain, ...Object.fromEntries((ex.options ?? []).map((o, i) => [`o${i}`, o])) })) testo(s, `${dove} ${n}`)
        viste.add(ex.prompt + (ex.options ?? []).join())
        if (ex.kind === 'choice') {
          expect(ex.options!.length, dove).toBeGreaterThanOrEqual(3)
          expect(ex.answer as number, dove).toBeGreaterThanOrEqual(0)
          expect(ex.answer as number, dove).toBeLessThan(ex.options!.length)
          expect(new Set(ex.options).size, `${dove} risposte uguali: ${ex.options!.join(' | ')}`).toBe(ex.options!.length)
          expect(checkExercise(ex, ex.answer as number)).toBe(true)
        } else {
          if (ex.kind === 'number') expect(Number.isFinite(ex.answer as number), `${dove} ${ex.prompt}`).toBe(true)
          expect(checkExercise(ex, answerString(ex)), `${dove} ${ex.prompt} ${answerString(ex)}`).toBe(true)
        }
      }
      expect(viste.size, `${g.id} propone sempre le stesse`).toBeGreaterThan(8)
    })
  it('il compito ha il numero di domande chiesto e nessuna ripetuta', () => {
    for (let s = 0; s < 40; s++)
      for (const [q, ch] of [[20, []], [10, [1, 2]], [20, [10]], [5, []], [30, []]] as [number, number[]][]) {
        const c = componi(makeRng(s), q, ch)
        expect(c.length).toBe(q)
        const id = c.map((x) => x.ex.id).filter(Boolean)
        expect(new Set(id).size).toBe(id.length)
        if (ch.length) expect(c.every((x) => ch.includes(x.gen.chapter))).toBe(true)
      }
  })
})
