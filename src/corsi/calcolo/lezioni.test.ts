import { describe, expect, test } from 'vitest'
import { readingMinutes, type Block } from '../../lesson/tipi'
import { algorithms } from './algorithms'
import { chapters } from './content/capitoli'
import { LEZIONI } from './content/lezioni'
import { FIGURE } from './figure'
import { testo, tex } from './prova'

function testi(b: Block): string[] {
  switch (b.k) {
    case 'p': case 'def': case 'trap': return [b.t]
    case 'thm': return [b.t, ...(b.proof ?? [])]
    case 'f': return (b.ink ?? []).map((x) => x[2])
    case 'ex': return [b.ask, ...b.steps.map((s) => s[1] ?? ''), b.end ?? '']
    case 'q': return [b.q, ...b.opts, b.why]
    default: return []
  }
}
const ids = new Set(algorithms.map((a) => a.id))

describe('lezioni di calcolo numerico', () => {
  test('una per capitolo', () => {
    expect(LEZIONI.map((l) => l.n)).toEqual(chapters.map((c) => c.n))
  })
  for (const l of LEZIONI)
    test(`capitolo ${l.n}: formule, domande, figure e codice`, () => {
      testo(l.intro, `${l.n} intro`)
      expect(l.sections.length).toBeGreaterThan(3)
      expect(l.cards.length).toBeGreaterThan(7)
      expect(readingMinutes(l)).toBeGreaterThan(4)
      expect(new Set(l.cards.map((c) => c[0])).size).toBe(l.cards.length)
      l.cards.flat().forEach((t) => testo(t, `${l.n} carta`))
      for (const s of l.sections) {
        const dove = `${l.n} ${s.title}`
        testo(s.title, dove)
        for (const b of s.blocks) {
          testi(b).forEach((t) => testo(t, dove))
          if (b.k === 'f') {
            tex(b.tex, dove)
            const usati = new Set([...b.tex.matchAll(/\\ink\{(\w)\}/g)].map((m) => m[1]))
            expect([...usati].sort(), dove).toEqual([...new Set((b.ink ?? []).map((x) => x[0]))].sort())
            b.ink?.forEach((x) => tex(x[1], dove))
          }
          if (b.k === 'ex') b.steps.forEach((x) => tex(x[0], dove))
          if (b.k === 'q') {
            expect(b.opts.length, b.q).toBe(3)
            expect(new Set(b.opts).size, b.q).toBe(3)
            expect(b.opts[b.ok], b.q).toBeTruthy()
          }
          if (b.k === 'algo') b.ids.forEach((id) => expect(ids.has(id), `${dove}: ${id}`).toBe(true))
          if (b.k === 'w') expect(FIGURE[b.id], `${dove}: figura ${b.id}`).toBeTruthy()
          if (b.k === 'code') expect(b.out, `${dove}: manca l’uscita del codice`).toBeTruthy()
        }
      }
    })
  test('nessuna figura dimenticata', () => {
    const usate = new Set(LEZIONI.flatMap((l) => l.sections.flatMap((s) => s.blocks.flatMap((b) => (b.k === 'w' ? [b.id] : [])))))
    expect(Object.keys(FIGURE).filter((id) => !usate.has(id))).toEqual([])
  })
})
