import { describe, expect, it } from 'vitest'
import type { Field } from '../lib/types'
import { asd } from './asd'
import { attiva } from './attivo'
import { calcolo } from './calcolo'

/** Quello che una persona potrebbe scrivere in un campo, compreso niente. */
function strani(f: Field, ora: unknown): unknown[] {
  switch (f.type) {
    case 'numbers':
      return [[], [0], [1, 1, 1, 1], [-1], [5, -5]]
    case 'number':
      return [f.min ?? 0, f.max ?? 10]
    case 'text':
      return ['', 'abc', '3:', '1-1:2', '9-9:9', 'a a a']
    case 'select':
      return f.options.map((o) => o.value)
    case 'matrice': {
      const m = ora as number[] | number[][]
      const riempi = (g: (i: number, j: number) => number) => (Array.isArray(m[0]) ? (m as number[][]).map((r, i) => r.map((_, j) => g(i, j))) : (m as number[]).map((_, i) => g(i, 0)))
      return [riempi(() => 0), riempi(() => 1), riempi((i, j) => (i === j ? 1 : 0)), riempi((i, j) => (i + j) * -3)]
    }
    default:
      return []
  }
}

describe.each([asd, calcolo])('$scheda.nome, dati vuoti o insoliti', (c) => {
  it.each(c.algorithms.map((a) => [a.id, a] as const))('%s', (_, a) => {
    attiva(c)
    for (const f of a.fields)
      for (const v of strani(f, a.defaults[f.key])) {
        const chi = `${a.id}, ${f.key} = ${JSON.stringify(v)}`
        const passi = a.run({ ...a.defaults, [f.key]: v })
        expect(passi.length, chi).toBeGreaterThan(0)
        for (const p of passi) expect(p.msg ?? '', chi).not.toMatch(/undefined|NaN|\[object|\bInfinity/)
      }
  })
})
