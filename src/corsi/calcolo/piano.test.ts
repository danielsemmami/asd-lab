import { describe, expect, it } from 'vitest'
import { DOMANDE_PIANO, buildPlan, minutiAlGiorno, taskById, taskDone } from '../../lib/piano'
import { emptyProgress, type Progress } from '../../lib/progress'
import { addDays, chiaveQ } from '../../lib/ripasso'
import { attiva } from '../attivo'
import { calcolo } from '.'
import { domandaDi, domandeDiFila } from './componenti/DomandaDelGiorno'
import { QUESITI } from './content/quesiti'

attiva(calcolo)
const OGGI = '2027-01-04' // lunedì
const base = (x: Partial<Progress> = {}): Progress => ({ ...emptyProgress, ...x })
const settimana = (day: string) => new Date(`${day}T12:00:00`).getDay()
const riposo = (...g: number[]) => ({ riposo: { g, t: 1 } })

describe('piano d’esame con le domande', () => {
  it.each([2, 6, 15, 30, 75])('in %i giorni ci sta tutto, una volta sola e in ordine', (n) => {
    const ids = buildPlan(base(), addDays(OGGI, n), OGGI).flatMap((d) => d.tasks.filter((t) => t.kind !== 'carte').map((t) => t.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (let c = 1; c <= 13; c++) {
      const posti = ['lezione', 'esercizi', 'domande', 'prova'].map((k) => ids.indexOf(`${k}:${c}`))
      expect(posti.every((x) => x >= 0)).toBe(true)
      expect([...posti].sort((a, b) => a - b)).toEqual(posti)
    }
  })
  it('le domande di un capitolo si spuntano quando se ne sanno abbastanza', () => {
    const del4 = QUESITI.filter((q) => q.ch === 4)
    const sapute = (n: number) => base({ carte: Object.fromEntries(del4.slice(0, n).map((q) => [chiaveQ(q.id), { b: 1, d: OGGI, s: 1, t: 1 }])) as unknown as Progress['carte'] })
    const servono = Math.min(DOMANDE_PIANO, del4.length)
    expect(taskDone(sapute(servono - 1), 'domande:4', OGGI)).toBe(false)
    expect(taskDone(sapute(servono), 'domande:4', OGGI)).toBe(true)
    expect(taskById(base(), 'domande:4', OGGI).to).toBe('/domande?cap=4&via=1')
  })
})

describe('giorni liberi', () => {
  it('nei giorni liberi non c’è niente e il resto si sposta', () => {
    const plan = buildPlan(base(riposo(0, 6)), addDays(OGGI, 28), OGGI)
    expect(plan).toHaveLength(28)
    for (const d of plan) {
      if ([0, 6].includes(settimana(d.day))) expect(d.tasks).toEqual([])
      else expect(d.tasks.length).toBeGreaterThan(0)
    }
    expect(plan.flatMap((d) => d.tasks).filter((t) => t.kind === 'lezione')).toHaveLength(13)
    expect(plan.flatMap((d) => d.tasks).filter((t) => t.kind === 'simulazione').length).toBeGreaterThan(1)
  })
  it('la media conta solo i giorni in cui si studia', () => {
    const senza = minutiAlGiorno(buildPlan(base(), addDays(OGGI, 28), OGGI))
    const con = minutiAlGiorno(buildPlan(base(riposo(0, 6)), addDays(OGGI, 28), OGGI))
    expect(con).toBeGreaterThan(senza * 1.2)
    expect(minutiAlGiorno([])).toBe(0)
  })
  it('se fino all’esame i giorni sono tutti liberi il piano li usa lo stesso', () => {
    const plan = buildPlan(base(riposo(1, 2)), addDays(OGGI, 2), OGGI)
    expect(plan.every((d) => d.tasks.length > 0)).toBe(true)
  })
})

describe('domanda del giorno', () => {
  it('per più di un anno non torna mai la stessa', () => {
    const viste = Array.from({ length: QUESITI.length }, (_, i) => domandaDi(addDays(OGGI, i)).id)
    expect(new Set(viste).size).toBe(QUESITI.length)
    expect(QUESITI.length).toBeGreaterThan(366)
    expect(domandaDi(addDays(OGGI, QUESITI.length)).id).toBe(viste[0])
  })
  it('conta i giorni di fila anche se oggi manca ancora', () => {
    const f = (...giorni: number[]) => base({ flags: Object.fromEntries(giorni.map((k) => [`domanda:${addDays(OGGI, k)}`, 1])) })
    expect(domandeDiFila(f(), OGGI)).toBe(0)
    expect(domandeDiFila(f(-1, -2, -4), OGGI)).toBe(2)
    expect(domandeDiFila(f(0, -1, -2), OGGI)).toBe(3)
    expect(domandeDiFila(f(-2, -3), OGGI)).toBe(0)
  })
})
