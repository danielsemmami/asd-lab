import { describe, expect, it } from 'vitest'
import { FACTS } from './content/facts'
import { makeRng } from '../../lib/rng'
import { SORTS, collect, countOps, makeInput, quickWith, type InputShape, type PivotRule } from './lib/sortSteps'

const shapes: InputShape[] = ['random', 'sorted', 'reversed', 'few']

describe('ordinamenti strumentati', () => {
  for (const s of SORTS)
    for (const shape of shapes)
      it(`${s.name} ordina un input ${shape}`, () => {
        const r = makeRng(7)
        const a = makeInput(37, shape, () => r.next())
        const steps = collect(s.gen, a)
        const last = steps[steps.length - 1].a
        expect(last).toEqual([...a].sort((x, y) => x - y))
        expect(steps.length).toBeGreaterThan(0)
      })

  it('collect copia lo stato a ogni passo', () => {
    const steps = collect(SORTS[0].gen, [3, 1, 2])
    expect(steps[0].a).not.toBe(steps[steps.length - 1].a)
  })

  it('InsertionSort è lineare su input ordinato e quadratico al contrario', () => {
    const ins = SORTS.find((s) => s.id === 'insertion')!
    const n = 64
    expect(countOps(ins.gen, makeInput(n, 'sorted')).total).toBeLessThan(2 * n)
    expect(countOps(ins.gen, makeInput(n, 'reversed')).total).toBeGreaterThan((n * (n - 1)) / 2)
  })

  for (const rule of ['last', 'first', 'middle', 'median3', 'random'] as PivotRule[])
    it(`QuickSort con pivot ${rule} ordina`, () => {
      const r = makeRng(3)
      const a = makeInput(50, 'random', () => r.next())
      const steps = collect(quickWith(rule), a)
      expect(steps[steps.length - 1].a).toEqual([...a].sort((x, y) => x - y))
    })

  it('pivot = ultimo su input ordinato fa n(n−1)/2 confronti', () => {
    const n = 40
    let c = 0
    for (const s of quickWith('last')(makeInput(n, 'sorted'))) if (s.cmp) c++
    expect(c).toBe((n * (n - 1)) / 2)
  })
})

describe('vero o falso', () => {
  it('ogni affermazione ha capitolo valido e spiegazione', () => {
    for (const [ch, text, , why] of FACTS) {
      expect(ch).toBeGreaterThanOrEqual(1)
      expect(ch).toBeLessThanOrEqual(14)
      expect(text.length).toBeGreaterThan(3)
      expect(why.length).toBeGreaterThan(3)
    }
    expect(new Set(FACTS.map((f) => f[1])).size).toBe(FACTS.length)
  })
})
