import { describe, expect, it } from 'vitest'
import { makeRng } from '../../lib/rng'
import { bodyOf } from '../../arena/pezzi'
import { algorithms } from './algorithms'
import { fotogramma, testo } from './prova'

describe('metodi passo per passo', () => {
  for (const a of algorithms) {
    it(`${a.id}: esempio e 60 dati a caso`, () => {
      testo(a.blurb, a.id)
      const spiega = typeof a.explain === 'string' ? a.explain : ''
      if (spiega) testo(spiega, `${a.id} spiegazione`)
      const righe = (typeof a.pseudo === 'function' ? a.pseudo(a.defaults) : a.pseudo).length
      const r = makeRng(1234)
      let domande = 0
      for (let k = -1; k < 60; k++) {
        const inp = k < 0 ? a.defaults : a.random(r)
        const fr = a.run(inp)
        expect(fr.length, a.id).toBeGreaterThan(1)
        const max = typeof a.pseudo === 'function' ? a.pseudo(inp).length : righe
        for (const f of fr) {
          fotogramma(f, `${a.id} ${JSON.stringify(inp)}`)
          if (f.line !== undefined) for (const l of [f.line].flat()) expect(l >= 1 && l <= max, `${a.id}: riga ${l} di ${max}`).toBe(true)
          if (f.ask) domande++
        }
      }
      expect(domande, `${a.id} non chiede mai niente`).toBeGreaterThan(30)
    })
  }
  it('ogni capitolo ha almeno un metodo', () => {
    for (let n = 1; n <= 13; n++) expect(algorithms.some((a) => a.chapter === n), `capitolo ${n}`).toBe(true)
  })
  it('il codice comincia con def', () => {
    void bodyOf
    for (const a of algorithms) expect((typeof a.pseudo === 'function' ? a.pseudo(a.defaults) : a.pseudo).some((l) => l.startsWith('def ')), a.id).toBe(true)
  })
})
