import { describe, expect, it } from 'vitest'
import { duelQuestion } from './arena/Duel'
import { FormatArt } from './components/FormatArt'
import { algorithms } from './content/chapters'
import { COST_IDS, COST_OPS, COST_TEX } from './content/costi'
import { FNS, RANKS } from './content/crescita'
import { LESSONS } from './content/lessons'
import { PROOFS, nextSteps } from './content/proofs'
import { generators } from './exercises'
import { FORMATS } from './lib/arena'
import { buildPlan, taskById, taskDone } from './lib/piano'
import { ACHIEVEMENTS, LESSON_SECTIONS, emptyProgress, readKey, type Progress } from './lib/progress'
import { CARDS, WAIT, addDays, daysBetween, dueCards, grade, session } from './lib/ripasso'
import { makeRng } from './lib/rng'
import { COLS, ROWS, newCartella } from './lib/tombola'
import { KNOWN_IDS, decode, encode, fromBase32, merge, sigla, toBase32 } from './lib/trasferisci'
import { QR_MAX } from './components/Qr'
import { texHtml } from './components/Tex'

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
  it('le sezioni contate dai traguardi sono quelle delle lezioni', () => {
    expect(LESSON_SECTIONS).toEqual(Object.values(LESSONS).map((l) => l.sections.length))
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
  it('base32 va e torna', () => {
    for (let n = 0; n < 40; n++) {
      const b = Uint8Array.from({ length: n }, (_, i) => (i * 73 + n * 31) & 255)
      expect([...fromBase32(toBase32(b))]).toEqual([...b])
    }
  })
  it('le sigle degli identificativi non si confondono', () => {
    expect(new Set(KNOWN_IDS.map(sigla)).size).toBe(KNOWN_IDS.length)
  })
  it('il codice conserva tutto quello che conta', async () => {
    const p = heavy()
    const q = await decode(await encode(p))
    expect(q.xp).toBe(p.xp)
    expect(q.days).toEqual(p.days)
    expect(q.log).toEqual(p.log)
    expect(q.libretto).toEqual(p.libretto)
    expect(q.carte).toEqual(p.carte)
    expect(q.daily).toEqual(p.daily)
    expect(q.flags).toEqual(p.flags)
    expect(q.exams).toEqual(p.exams)
    expect(Object.keys(q.lette)).toEqual(Object.keys(p.lette))
    expect(Object.keys(q.topics)).toEqual(Object.keys(p.topics))
    expect(Object.keys(q.ach)).toEqual(Object.keys(p.ach))
    expect(q.seen).toEqual(p.seen)
    expect(Object.values(q.topics).map((t) => [t.tries, t.correct, t.streak])).toEqual(Object.values(p.topics).map((t) => [t.tries, t.correct, t.streak]))
    expect(q.esame).toBe(p.esame)
  })
  it('si legge anche da un link o con spazi in mezzo', async () => {
    const c = await encode(base({ xp: 42 }))
    expect((await decode(`https://esempio.it/app/#/telefono?dati=${c}`)).xp).toBe(42)
    expect((await decode(`  ${c.slice(0, 9)}\n${c.slice(9)} `)).xp).toBe(42)
  })
  it('un codice rotto viene rifiutato', async () => {
    const c = await encode(heavy())
    await expect(decode('ciao')).rejects.toThrow()
    await expect(decode(c.slice(0, c.length >> 1))).rejects.toThrow()
  })
  it('chi comincia sta nel QR', async () => {
    const h = heavy()
    const few = base({ ...h, topics: Object.fromEntries(Object.entries(h.topics).slice(0, 40)), carte: Object.fromEntries(Object.entries(h.carte).slice(0, 30)), days: h.days.slice(0, 14), log: Object.fromEntries(Object.entries(h.log).slice(0, 14)), lette: Object.fromEntries(Object.entries(h.lette).slice(0, 25)), daily: {}, exams: h.exams.slice(0, 2), libretto: { 1: h.libretto[1], 2: h.libretto[2] }, flags: { chaptersDone: 4 }, ach: {} })
    const n = (await encode(few)).length
    const big = (await encode(h)).length
    expect(n).toBeLessThanOrEqual(QR_MAX)
    expect(big).toBeGreaterThan(n)
  })
  it('unire è simmetrico, ripetibile e non perde nulla', () => {
    const a = heavy(1)
    const b = heavy(2)
    const ab = merge(a, b)
    expect(merge(ab, b)).toEqual(ab)
    expect(merge(ab, a)).toEqual(ab)
    expect(merge(b, a).xp).toBe(ab.xp)
    expect(ab.xp).toBeGreaterThanOrEqual(Math.max(a.xp, b.xp))
    for (const k of [...a.days, ...b.days]) expect(ab.days).toContain(k)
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
    for (const ch of [[1, 14], [1, 3], [4, 9], [10, 14]] as const) {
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
