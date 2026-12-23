import { describe, expect, it } from 'vitest'
import { dalDocumento, nelDocumento, unisciTutti } from '../lib/documento'
import { emptyProgress, type Progress } from '../lib/progress'
import { CORSI, PRIMO } from './indice'

const con = (x: Partial<Progress>): Progress => ({ ...emptyProgress, ...x })

describe('un documento solo per tutti i corsi', () => {
  it('legge i documenti di quando il corso era uno', () => {
    const t = dalDocumento({ xp: 120, flags: { dailyDone: 3 } })
    expect(t[PRIMO].xp).toBe(120)
    expect(t.calcolo).toBeUndefined()
  })
  it('va e torna senza perdere niente', () => {
    const prima = { asd: con({ xp: 50, days: ['2026-12-20'] }), calcolo: con({ xp: 80, esame: '2027-02-01', esameT: 5 }) }
    const doc = JSON.parse(JSON.stringify(nelDocumento(prima, null)))
    const dopo = dalDocumento(doc)
    expect(dopo.asd.xp).toBe(50)
    expect(dopo.calcolo.xp).toBe(80)
    expect(dopo.calcolo.esame).toBe('2027-02-01')
  })
  it('riporta intatti i corsi che questa versione non conosce', () => {
    const doc = nelDocumento({ asd: con({ xp: 1 }) }, { corsi: { analisi: { xp: 7 }, calcolo: { xp: 3 } } }) as { corsi: Record<string, unknown> }
    expect(doc.corsi.analisi).toEqual({ xp: 7 })
  })
  it('un corso mai aperto non occupa spazio', () => {
    expect(nelDocumento({ asd: con({ xp: 1 }), calcolo: emptyProgress }, null)).not.toHaveProperty('corsi')
  })
  it('unisce corso per corso', () => {
    const a = { asd: con({ log: { '2026-12-01': { xp: 10, ok: 1, tries: 1 } }, xp: 10 }), calcolo: emptyProgress }
    const b = { calcolo: con({ log: { '2026-12-02': { xp: 20, ok: 2, tries: 2 } }, xp: 20 }) }
    const u = unisciTutti(a, b)
    expect([u.asd.xp, u.calcolo.xp]).toEqual([10, 20])
  })
  it('un documento rovinato o malevolo non rompe niente', () => {
    for (const x of [null, 3, 'ciao', [], { corsi: 'no' }, { corsi: { calcolo: [1, 2] } }, JSON.parse('{"corsi":{"__proto__":{"xp":9},"calcolo":{"xp":"tanti"}}}')]) expect(() => dalDocumento(x)).not.toThrow()
    expect(({} as { xp?: number }).xp).toBeUndefined()
  })
  it('ogni corso ha un nome breve, un indirizzo semplice e la sua insegna', () => {
    expect(new Set(CORSI.map((c) => c.id)).size).toBe(CORSI.length)
    for (const c of CORSI) {
      expect(c.id).toMatch(/^[a-z]+$/)
      expect(c.figura).toBeTypeOf('function')
    }
  })
})
