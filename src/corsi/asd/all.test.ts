import { describe, expect, it } from 'vitest'
import { algorithms } from './content/chapters'
import { generators } from './exercises'
import { checkExercise } from '../../exercises/types'
import { answerString } from '../../components/ExerciseCard'
import { makeRng } from '../../lib/rng'
import type { Frame, View } from '../../lib/types'
import { hashInsertAll } from './algorithms/hash'
import { heapifyArr } from './exercises/gen2'
import { partition } from './exercises/gen1'
import { BST, avlInsert, preorderKeys } from './algorithms/trees'
import { levTable, knapsackTable } from './algorithms/techniques'

function pickIds(v: View, out = new Set<string>()): Set<string> {
  if (v.kind === 'stack') v.views.forEach((x) => pickIds(x, out))
  if (v.kind === 'array') v.cells.forEach((_, i) => out.add(`${v.key ?? 'A'}:${i}`))
  if (v.kind === 'tree') Object.keys(v.nodes).forEach((k) => out.add(k))
  if (v.kind === 'graph') v.nodes.forEach((n) => out.add(n.id))
  if (v.kind === 'hash') v.slots.forEach((_, i) => out.add(`slot:${i}`))
  if (v.kind === 'matrix') v.cells.forEach((r, i) => r.forEach((_, j) => out.add(`${i},${j}`)))
  return out
}

function validateFrames(frames: Frame[], name: string) {
  expect(frames.length, name).toBeGreaterThan(0)
  for (const f of frames) {
    expect(typeof f.msg).toBe('string')
    if (f.ask?.type === 'pick') {
      const ids = pickIds(f.view)
      for (const a of f.ask.answer) expect(ids.has(String(a)), `${name}: risposta ${a} non cliccabile in "${f.ask.prompt}"`).toBe(true)
    }
    if (f.ask?.type === 'choice') expect(f.ask.answer).toBeLessThan(f.ask.options.length)
    if (f.ask?.type === 'number') expect(Number.isFinite(f.ask.answer), `${name}: ${f.ask.prompt}`).toBe(true)
  }
}

describe('algoritmi', () => {
  for (const a of algorithms) {
    it(`${a.id}: esempio + 60 input casuali`, () => {
      validateFrames(a.run(a.defaults), a.id)
      const r = makeRng(1234)
      for (let k = 0; k < 60; k++) {
        const inp = a.random(r)
        validateFrames(a.run(inp), `${a.id} ${JSON.stringify(inp)}`)
      }
      const p = typeof a.pseudo === 'function' ? a.pseudo(a.defaults) : a.pseudo
      expect(p.length).toBeGreaterThan(0)
    })
  }
})

describe('generatori di esercizi', () => {
  for (const g of generators) {
    it(`${g.id}: 150 esercizi coerenti`, () => {
      const r = makeRng(99)
      for (let k = 0; k < 150; k++) {
        const ex = g.gen(r)
        expect(ex.prompt.length).toBeGreaterThan(5)
        if (ex.kind === 'choice') {
          expect(ex.options!.length).toBeGreaterThanOrEqual(2)
          expect(ex.answer as number).toBeGreaterThanOrEqual(0)
          expect(ex.answer as number).toBeLessThan(ex.options!.length)
          expect(new Set(ex.options).size, `${g.id} opzioni duplicate`).toBe(ex.options!.length)
          expect(checkExercise(ex, ex.answer as number)).toBe(true)
        } else {
          expect(checkExercise(ex, answerString(ex)), `${g.id}: ${ex.prompt} → ${answerString(ex)}`).toBe(true)
        }
      }
    })
  }
})

describe('esempi del PDF', () => {
  const keys = [53, 75, 16, 73, 10, 33, 13, 76]
  it('ispezione lineare (pag. 86)', () => {
    expect(hashInsertAll(keys, 10, 'linear').T).toEqual([10, null, null, 53, 73, 75, 16, 33, 13, 76])
  })
  it('ispezione quadratica c1=0 c2=1 (pag. 87)', () => {
    expect(hashInsertAll(keys, 10, 'quadratic').T).toEqual([10, 76, 13, 53, 73, 75, 16, 33, null, null])
  })
  it('doppio hashing h2 = k mod 9 + 1 (pag. 88)', () => {
    expect(hashInsertAll(keys, 10, 'double').T).toEqual([10, 76, null, 53, 33, 75, 16, 73, 13, null])
  })
  it('Partition di Lomuto', () => {
    expect(partition([2, 8, 7, 1, 3, 5, 6, 4], 0, 7)).toEqual({ b: [2, 1, 3, 4, 7, 5, 6, 8], q: 3 })
  })
  it('Heapify', () => {
    expect(heapifyArr([4, 1, 3, 2, 16, 9, 10, 14, 8, 7])).toEqual([16, 14, 10, 8, 7, 9, 3, 2, 4, 1])
  })
  it('AVL 10,20,30,25,28', () => {
    const T = new BST()
    ;[10, 20, 30, 25, 28].forEach((k) => avlInsert(T, k))
    expect(preorderKeys(T.root)).toEqual([20, 10, 28, 25, 30])
  })
  it('Levenshtein e zaino', () => {
    const L = levTable('GATTO', 'GELATO')
    expect(L[5][6]).toBe(3)
    expect(knapsackTable([2, 3, 4, 5], [3, 4, 5, 6], 5)[4][5]).toBe(7)
  })
  it('esercizi: sequenze con archi non orientati', () => {
    expect(checkExercise({ prompt: 'x', kind: 'sequence', answer: ['1-3', '2-5'], explain: '', edges: true }, '3-1, 5-2')).toBe(true)
  })
})
