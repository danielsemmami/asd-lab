import { describe, expect, it } from 'vitest'
import { makeRng } from '../../../lib/rng'
import { attiva } from '../../attivo'
import { asd } from '..'
import { MISTERI } from './costo'
import { cr, master, tn, vale } from './crescita'

attiva(asd)

/*
  Il rapporto fra operazioni contate e ordine dichiarato. Con le divisioni intere oscilla
  ogni volta che n si moltiplica per la base, quindi si fa la media su un tratto lungo 81
  volte, che contiene più giri interi per tutte le basi usate (2, 3, 4 e 9).
*/
function rapporto(conta: (n: number) => number, c: ReturnType<typeof cr>, da: number, volte = 81, M = 33) {
  let s = 0
  for (let i = 0; i < M; i++) {
    const n = Math.round(da * volte ** ((i + 0.5) / M))
    s += conta(n) / vale(c, n)
  }
  return s / M
}

describe('costo delle funzioni mystery', () => {
  for (const [che, varianti] of Object.entries(MISTERI))
    it.each(varianti.map((_, i) => i))(`${che}, variante %i: il conto delle operazioni conferma il risultato`, (i) => {
      const visti = new Set<string>()
      for (let seme = 1; seme <= 60; seme++) {
        const m = varianti[i](makeRng(seme))
        const uguale = m.codice.join().replace(/ \+ [n²³1 +]+/g, '')
        if (visti.has(uguale)) continue
        visti.add(uguale)
        for (const f of m.finali) {
          const chi = `seme ${seme}, Θ(${tn(f.cr)})\n${m.codice.join('\n')}`
          const c = f.cr
          let q: number
          if (c.b) {
            const media = (da: number) => Array.from({ length: 12 }, (_, k) => f.conta(da + k) / c.b! ** (da + k)).reduce((x, y) => x + y) / 12
            q = media(560) / media(280) // un fattore n in più lo raddoppierebbe
          } else if (!c.p) {
            // costi logaritmici: si ragiona su log n, che va da 8 a 1000
            const media = (da: number) => Array.from({ length: 33 }, (_, k) => Math.round(da * 9 ** ((k + 0.5) / 33))).reduce((t, L) => t + f.conta(2 ** L) / L ** c.q, 0) / 33
            q = media(100) / media(12)
          } else if (f.fino === 512) q = rapporto(f.conta, c, 128, 4) / rapporto(f.conta, c, 32, 4)
          else if (f.fino) q = rapporto(f.conta, c, f.fino / 81) / rapporto(f.conta, c, Math.sqrt(f.fino) / 81)
          else q = rapporto(f.conta, c, 512) / rapporto(f.conta, c, 8)
          // un log n di troppo o di meno porterebbe il rapporto vicino a 2 o a 0,5 (1,33 con numeri fino a 512)
          expect(q, chi).toBeGreaterThan(f.fino === 512 && !c.b ? 0.86 : 0.7)
          expect(q, chi).toBeLessThan(f.fino === 512 && !c.b ? 1.16 : 1.4)
        }
      }
    })
  it('Master Theorem', () => {
    const t = (a: number, b: number, f: ReturnType<typeof cr>) => `${master(a, b, f).caso} ${tn(master(a, b, f).ris)}`
    expect(t(2, 2, cr(1))).toBe('2 n \\log n')
    expect(t(2, 4, cr(0))).toBe('1 \\sqrt{n}')
    expect(t(1, 2, cr(0))).toBe('2 \\log n')
    expect(t(3, 2, cr(1))).toBe('1 n^{\\log_{2} 3}')
    expect(t(2, 3, cr(0.5))).toBe('1 n^{\\log_{3} 2}')
    expect(t(4, 2, cr(2))).toBe('2 n^{2} \\log n')
    expect(t(2, 4, cr(0.5))).toBe('2 \\sqrt{n} \\log n')
    expect(t(3, 4, cr(2))).toBe('3 n^{2}')
    expect(t(2, 2, cr(0, 1))).toBe('1 n')
  })
})
