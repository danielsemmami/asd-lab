import { describe, expect, it } from 'vitest'
import { PROVE, PROVE_APPUNTI, QUESITI, quesitoDi } from './content/quesiti'
import { testo } from './prova'

describe('banca delle domande', () => {
  it('ogni domanda ha un id suo, tre risposte diverse e una spiegazione', () => {
    expect(new Set(QUESITI.map((q) => q.id)).size).toBe(QUESITI.length)
    for (const q of QUESITI) {
      expect(q.o.length, q.id).toBe(3)
      expect(new Set(q.o.map((x) => x.replace(/\s+/g, ' ').trim())).size, `${q.id} ha risposte uguali`).toBe(3)
      expect(q.ok, q.id).toBeGreaterThanOrEqual(0)
      expect(q.ok, q.id).toBeLessThan(3)
      expect(q.why.length, `${q.id} va spiegata`).toBeGreaterThan(25)
      expect(q.ch, q.id).toBeGreaterThanOrEqual(1)
      expect(q.ch, q.id).toBeLessThanOrEqual(13)
    }
  })
  it('formule e testi sono validi', () => {
    for (const q of QUESITI) for (const [k, s] of Object.entries({ q: q.q, why: q.why, a: q.o[0], b: q.o[1], c: q.o[2], nota: q.nota ?? 'x' })) testo(s, `${q.id} ${k}`)
  })
  it('nessuna domanda è scritta due volte', () => {
    const viste = new Map<string, string>()
    for (const q of QUESITI) {
      const k = (q.q + '|' + [...q.o].sort().join('|')).replace(/\s+/g, ' ')
      expect(viste.get(k), `${q.id} è uguale a ${viste.get(k)}`).toBeUndefined()
      viste.set(k, q.id)
    }
  })
  it('ogni capitolo ha abbastanza domande e la risposta giusta non sta sempre nello stesso posto', () => {
    for (let c = 1; c <= 13; c++) expect(QUESITI.filter((q) => q.ch === c).length, `capitolo ${c}`).toBeGreaterThanOrEqual(12)
    for (const k of [0, 1, 2]) expect(QUESITI.filter((q) => q.ok === k).length / QUESITI.length).toBeGreaterThan(0.24)
  })
  it('le prove usano domande che esistono', () => {
    for (const p of [...PROVE, ...PROVE_APPUNTI]) {
      expect(p.length).toBeGreaterThanOrEqual(20)
      expect(new Set(p).size).toBe(p.length)
      for (const id of p) expect(quesitoDi[id], id).toBeDefined()
    }
  })
})
