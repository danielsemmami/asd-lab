import { describe, expect, it } from 'vitest'
import { duelQuestion } from '../../arena/Duel'
import { FormatArt } from './components/FormatArt'
import { algorithms } from './content/chapters'
import { COST_IDS, COST_OPS, COST_TEX } from './content/costi'
import { FNS, RANKS } from './content/crescita'
import { LESSONS } from './content/lessons'
import { FORMATS } from './content/formati'
import { PROOFS } from './content/proofs'
import { generators } from './exercises'
import { asd } from '.'
import { attiva } from '../attivo'
import { nextSteps } from '../../arena/prove'
import { scritto } from './scritto'
import { buildPlan, taskById, taskDone } from '../../lib/piano'
import { emptyProgress, readKey, type Progress } from '../../lib/progress'
import { traguardi } from '../../lib/traguardi'
import { WAIT, carteDelCorso, addDays, daysBetween, dueCards, grade, session } from '../../lib/ripasso'
import { makeRng } from '../../lib/rng'
import { COLS, ROWS, newCartella } from './lib/tombola'
import { daSalvare, forma, merge, ripulisci, uguali } from '../../lib/unione'
import { texHtml } from '../../components/Tex'

attiva(asd)
const ACHIEVEMENTS = traguardi()
const CARDS = carteDelCorso()
const LESSON_SECTIONS = Object.values(LESSONS).map((l) => l.sections.length)
const OGGI = '2026-12-22'
const base = (x: Partial<Progress> = {}): Progress => ({ ...emptyProgress, ...x })

/** Una storia lunga: tre mesi di studio, quasi tutto il programma. */
function heavy(seed = 7): Progress {
  const r = makeRng(seed)
  const t0 = Date.parse('2026-09-20T10:00:00Z')
  const at = () => t0 + r.int(0, 90) * 86400000 + r.int(0, 40000) * 1000
  const days = Array.from({ length: 90 }, (_, i) => addDays('2026-09-20', i)).filter(() => r.next() < 0.7)
  const ids = [...generators.map((g) => g.id), ...algorithms.map((a) => `algo:${a.id}`)]
  const log = Object.fromEntries(days.map((d) => [d, { xp: r.int(20, 400), ok: r.int(2, 30), tries: r.int(30, 45) }]))
  return base({
    xp: Object.values(log).reduce((s, l) => s + l.xp, 0),
    days,
    log,
    topics: Object.fromEntries(ids.map((id) => [id, { tries: r.int(3, 20), correct: r.int(1, 3), streak: r.int(0, 5), last: at() }])),
    seen: Object.fromEntries(algorithms.map((a) => [a.id, r.int(1, 9)])),
    exams: Array.from({ length: 8 }, () => ({ date: at(), score: r.int(4, 12), total: 12 })),
    ach: Object.fromEntries(ACHIEVEMENTS.slice(0, 25).map((a) => [a.id, at()])),
    flags: { chaptersDone: 14, dailyDone: 30, ...Object.fromEntries(PROOFS.map((p) => [`dimostra:${p.id}`, 1])) },
    best: { lampo: 120, tombola: 600, scala: 14 },
    daily: Object.fromEntries(days.slice(0, 40).map((d) => [d, [1, 0, 1, 1, 1, 0]])),
    libretto: Object.fromEntries(Array.from({ length: 14 }, (_, i) => [i + 1, { v: r.int(18, 30), lode: false, date: at() }])),
    tentativi: { 1: 2, 5: 3 },
    ghost: [10, 25, 40, 61, 80, 99, 130, 151],
    lette: Object.fromEntries(LESSON_SECTIONS.flatMap((k, i) => Array.from({ length: k }, (_, j) => [readKey(i + 1, j), at()]))),
    carte: Object.fromEntries(CARDS.map((c) => [c.id, { b: r.int(0, 5), due: addDays(OGGI, r.int(-3, 30)), t: addDays(OGGI, -r.int(0, 20)) }])),
    esame: '2027-01-14',
  })
}

describe('carte da ripassare', () => {
  it('ogni carta ha domanda e risposta componibili', () => {
    expect(CARDS.length).toBeGreaterThan(90)
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length)
    for (const c of CARDS) for (const s of [c.front, c.back]) for (const m of s.matchAll(/\$([^$]+)\$/g)) expect(texHtml(m[1]), c.id).not.toMatch(/katex-error/)
  })
  it('sapute: la carta torna sempre più tardi; sbagliate: si ricomincia', () => {
    let c = grade(undefined, 2, OGGI)
    const gaps = [daysBetween(OGGI, c.due)]
    for (let i = 0; i < 5; i++) {
      const d = c.due
      c = grade(c, 2, d)
      gaps.push(daysBetween(d, c.due))
    }
    expect(gaps).toEqual([WAIT[1], WAIT[2], WAIT[3], WAIT[4], WAIT[5], WAIT[5]])
    expect(grade(c, 0, OGGI).b).toBe(0)
    expect(grade({ b: 4, due: OGGI }, 1, OGGI)).toMatchObject({ b: 2, due: addDays(OGGI, 1) })
  })
  it('con un esame vicino nessuna carta torna dopo l’esame', () => {
    expect(grade({ b: 4, due: OGGI }, 2, OGGI, '2026-12-30').due).toBe('2026-12-29')
  })
  it('la seduta mette prima le scadute e mai un mazzo vuoto', () => {
    const p = base({ carte: { '3:0': { b: 1, due: OGGI }, '3:1': { b: 4, due: '2027-02-01' } }, lette: { '5:0': 1 } })
    const s = session(p, OGGI)
    expect(s[0].id).toBe('3:0')
    expect(s.slice(1).every((c) => c.ch === 5)).toBe(true)
    expect(dueCards(p, OGGI)).toHaveLength(1)
    const all = base({ carte: Object.fromEntries(CARDS.map((c) => [c.id, { b: 5, due: '2027-06-01' }])) })
    expect(session(all, OGGI, 7).length).toBeGreaterThan(0)
  })
})

describe('piano d’esame', () => {
  it('il traguardo della teoria scatta solo con tutte le sezioni lette', () => {
    const t = traguardi().find((a) => a.id === 'studio14')!
    const tutte = Object.fromEntries(LESSON_SECTIONS.flatMap((k, i) => Array.from({ length: k }, (_, j) => [readKey(i + 1, j), 1])))
    expect(t.got(base({ lette: tutte }), 0)).toBe(t.goal)
    delete tutte[readKey(3, 0)]
    expect(t.got(base({ lette: tutte }), 0)).toBe(t.goal - 1)
  })
  it.each([1, 2, 3, 5, 9, 14, 23, 60])('in %i giorni ci sta tutto il programma, una volta sola', (n) => {
    const plan = buildPlan(base(), addDays(OGGI, n), OGGI)
    expect(plan).toHaveLength(n)
    expect(plan[0].day).toBe(OGGI)
    const ids = plan.flatMap((d) => d.tasks.filter((t) => t.kind !== 'carte').map((t) => t.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.filter((i) => i.startsWith('lezione:'))).toHaveLength(14)
    expect(ids.filter((i) => i.startsWith('prova:'))).toHaveLength(14)
    // ogni capitolo: prima la lezione, poi gli esercizi, poi la prova
    for (let c = 1; c <= 14; c++) expect(ids.indexOf(`lezione:${c}`)).toBeLessThan(ids.indexOf(`prova:${c}`))
  })
  it('gli esercizi d’esame arrivano dopo i capitoli che servono', () => {
    const ids = (n: number) => buildPlan(base(), addDays(OGGI, n), OGGI).flatMap((d) => d.tasks.map((t) => t.id))
    const lungo = ids(30)
    for (const f of scritto.famiglie) expect(lungo.indexOf(`scritto:${f.id}`), f.id).toBeGreaterThan(lungo.indexOf(`lezione:${Math.max(...f.cap)}`))
    // con pochi giorni restano quelli usciti più spesso, almeno uno per tipo
    const corto = ids(3).filter((x) => x.startsWith('scritto:'))
    expect(corto).toHaveLength(4)
    expect(new Set(corto.map((x) => scritto.famiglie.find((f) => `scritto:${f.id}` === x)!.tipo)).size).toBe(4)
    expect(taskById(base(), 'scritto:avl', OGGI)).toMatchObject({ to: '/scritto/avl', kind: 'scritto' })
    expect(taskDone(base(), 'scritto:avl', OGGI)).toBe(false)
    expect(taskDone(base({ best: { 's:avl:1': 6 } }), 'scritto:avl', OGGI)).toBe(true)
    expect(taskById(base(), 'simulazione:1', OGGI).min).toBe(125)
  })
  it('i giorni di studio sono equilibrati', () => {
    const plan = buildPlan(base(), addDays(OGGI, 23), OGGI)
    const m = plan.slice(0, -1).map((d) => d.min)
    expect(Math.max(...m)).toBeLessThan(2.2 * (m.reduce((a, b) => a + b, 0) / m.length))
  })
  it('esame passato o assente: nessun piano', () => {
    expect(buildPlan(base(), '', OGGI)).toEqual([])
    expect(buildPlan(base(), OGGI, OGGI)).toEqual([])
    expect(buildPlan(base(), '2026-12-01', OGGI)).toEqual([])
  })
  it('le attività fatte si spuntano', () => {
    const p = base({ lette: Object.fromEntries(LESSONS[4].sections.map((_, i) => [readKey(4, i), 1])), libretto: { 4: { v: 24, lode: false, date: 1 } } })
    expect(taskDone(p, 'lezione:4', OGGI)).toBe(true)
    expect(taskDone(p, 'prova:4', OGGI)).toBe(true)
    expect(taskDone(p, 'lezione:5', OGGI)).toBe(false)
    expect(taskById(p, 'lezione:4', OGGI).to).toBe('/studia/4')
  })
})

describe('progressi da un dispositivo all’altro', () => {
  it('l’ordine non conta e ripetere non cambia nulla', () => {
    for (let k = 0; k < 12; k++) {
      const [a, b, c] = [heavy(k), heavy(k + 50), heavy(k + 90)]
      a.today = { day: OGGI, ok: k, combo: 2, moves: 0, ch: { 1: 3 }, games: { lampo: 1 } }
      b.today = { day: OGGI, ok: 4, combo: 1, moves: 2, ch: { 1: 1, 2: 5 }, games: {} }
      const ab = daSalvare(merge(a, b))
      expect(uguali(ab, daSalvare(merge(b, a)))).toBe(true)
      expect(uguali(daSalvare(merge(merge(a, b), b)), ab)).toBe(true)
      expect(uguali(daSalvare(merge(merge(a, b), c)), daSalvare(merge(a, merge(b, c))))).toBe(true)
      for (const d of [...a.days, ...b.days]) expect(ab.days).toContain(d)
      expect(ab.xp).toBeGreaterThanOrEqual(Math.max(a.xp, b.xp))
    }
  })
  it('a parità di tentativi due dispositivi scelgono la stessa risposta', () => {
    const t = (correct: number, streak: number) => base({ topics: { x: { tries: 3, correct, streak, last: 5 } } })
    expect(merge(t(2, 0), t(1, 3)).topics).toEqual(merge(t(1, 3), t(2, 0)).topics)
  })
  it('cambiare o togliere la data d’esame si propaga', () => {
    const pc = base({ esame: '2027-01-14', esameT: 100 })
    const tel = base({ esame: '2027-02-03', esameT: 200 })
    expect(merge(pc, tel).esame).toBe('2027-02-03')
    expect(merge(tel, pc).esame).toBe('2027-02-03')
    expect(merge(base({ esame: '', esameT: 300 }), tel).esame).toBe('')
  })
  it('azzerare vince sui dati vecchi degli altri dispositivi', () => {
    const vuoto = base({ azzerato: 1000 })
    expect(merge(heavy(), vuoto).xp).toBe(0)
    expect(merge(vuoto, heavy()).topics).toEqual({})
  })
  it('suoni e vibrazione restano del dispositivo', () => {
    expect(merge(base({ sound: true, vibra: false }), base())).toMatchObject({ sound: true, vibra: false })
    expect(daSalvare(base())).not.toHaveProperty('sound')
  })
  it('dati rovinati o costruiti a mano non fanno danni', () => {
    for (const x of [null, 3, 'ciao', [], [1]]) expect(ripulisci(x, emptyProgress)).toEqual(emptyProgress)
    const q = ripulisci({ xp: 'mille', days: {}, topics: [], flags: { a: 1 }, extra: 1, today: null }, emptyProgress)
    expect(q).toEqual({ ...emptyProgress, flags: { a: 1 } })
    ripulisci(JSON.parse('{"__proto__":{"rotto":1},"flags":{"__proto__":{"rotto":1}}}'), emptyProgress)
    expect(({} as Record<string, unknown>).rotto).toBeUndefined()
  })
  it('una storia lunga sta nel limite del database', () => {
    expect(forma(daSalvare(heavy())).length).toBeLessThan(100000)
  })
  it('due giorni diversi si sommano, lo stesso giorno no', () => {
    const day = (d: string, xp: number) => base({ xp, days: [d], log: { [d]: { xp, ok: 1, tries: 1 } } })
    expect(merge(day('2026-12-01', 100), day('2026-12-02', 50)).xp).toBe(150)
    expect(merge(day('2026-12-01', 100), day('2026-12-01', 50)).xp).toBe(100)
  })
  it('vale il ripasso più recente', () => {
    const a = base({ carte: { '1:0': { b: 4, due: '2027-01-10', t: '2026-12-10' } } })
    const b = base({ carte: { '1:0': { b: 0, due: '2026-12-21', t: '2026-12-20' } } })
    expect(merge(a, b).carte['1:0'].b).toBe(0)
    expect(merge(b, a).carte['1:0'].b).toBe(0)
  })
})

describe('formati nuovi', () => {
  it('ogni formato ha la sua locandina', () => {
    for (const f of FORMATS) expect(() => FormatArt({ id: f.id })).not.toThrow()
  })
  it('testa a testa: una sola risposta giusta e niente ripetizioni', () => {
    const r = makeRng(3)
    for (const ch of [[], ...asd.aree.filter((a) => a.ch.length > 1).map((a) => a.ch)]) {
      const used = new Set<string>()
      for (let i = 0; i < 24; i++) {
        const q = duelQuestion(r, ch, used)
        expect(used.has(q.id), q.id).toBe(false)
        used.add(q.id)
        expect(q.ok).toBeGreaterThanOrEqual(0)
        expect(new Set(q.opts).size).toBe(q.opts.length)
      }
    }
  })
  it('costi: ogni operazione punta a un costo che esiste', () => {
    for (const o of COST_OPS) expect(COST_TEX[o.c], o.t).toBeTruthy()
  })
  it('tombola: cartelle senza doppioni', () => {
    for (let i = 0; i < 50; i++) {
      const c = newCartella(makeRng(i))
      expect(c.cells).toHaveLength(ROWS * COLS)
      expect(new Set(c.cells).size).toBe(c.cells.length)
      for (const x of c.cells) expect(COST_IDS).toContain(x)
    }
  })
  it('scala: ogni gradino ha almeno una funzione', () => {
    for (let i = 0; i < RANKS.length; i++) expect(FNS.some((f) => f.rank === i), String(i)).toBe(true)
  })
  it('dimostrazioni: si arriva sempre in fondo e i passi falsi sono spiegati', () => {
    for (const p of PROOFS) {
      const placed: number[] = []
      while (placed.length < p.steps.length) {
        const n = nextSteps(p, placed)
        expect(n.length, p.id).toBeGreaterThan(0)
        placed.push(n[n.length - 1])
      }
      expect(new Set(placed).size).toBe(p.steps.length)
      expect(p.fakes.length, p.id).toBeGreaterThan(0)
      for (const [t, why] of p.fakes) {
        expect(p.steps).not.toContain(t)
        expect(why.length).toBeGreaterThan(15)
      }
    }
  })
})
