import { corso, gensDi } from '../corsi/attivo'
import type { Q } from '../corsi/tipi'
import type { Generator } from '../exercises/types'
import { hashStr, seme } from './daily'
import type { Progress } from './progress'
import { dayKey } from './progress'
import { makeRng } from './rng'
import type { Rng } from './types'

export type { Q }

/* ------------------------------------------------------------- catalogo */

export interface Format {
  id: string
  name: string
  desc: string
  minutes: 2 | 5 | 15
  ink: string
  on: string // testo sopra l'inchiostro
  to: string
  unit: [string, string] // unità del record, singolare e plurale
}


/* ------------------------------------------------- estrazione esercizi */
/** `n` esercizi da un insieme di generatori, senza ripetere un tipo finché si può. */
export function drawSet(r: Rng, pool: Generator[], n: number): Q[] {
  const out: Q[] = []
  let bag: Generator[] = []
  while (out.length < n) {
    if (!bag.length) bag = r.shuffle(pool)
    const gen = bag.pop()!
    out.push({ gen, ex: gen.gen(r) })
  }
  return out
}

/* ------------------------------------------------- sfida della settimana */
export interface WeekTheme {
  id: string
  name: string
  desc: string
  chapters: number[]
  ink: string
  on: string
  minutes: number
  lives: number
  level?: number // difficoltà minima
}

export const WEEK_COUNT = 10

/** Lunedì della settimana che contiene `d` (YYYY-MM-DD): fa da chiave. */
export function weekKey(d = new Date()): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return dayKey(x)
}
export function daysLeftInWeek(d = new Date()) {
  return 7 - ((d.getDay() + 6) % 7)
}
export function weekTheme(key = weekKey()): WeekTheme {
  // giorni dall'epoca (UTC, quindi insensibile all'ora legale) / 7: i temi si alternano tutti
  const n = Math.floor(Date.parse(`${key}T00:00:00Z`) / 86400000 / 7)
  const temi = corso.settimane
  return temi[((n % temi.length) + temi.length) % temi.length]
}
export function weekSet(key = weekKey()): Q[] {
  const t = weekTheme(key)
  const pool = corso.generators.filter((g) => t.chapters.includes(g.chapter) && g.level >= (t.level ?? 1))
  return drawSet(makeRng(hashStr(`${seme('settimana')}-${key}`)), pool, WEEK_COUNT)
}

/* -------------------------------------------------- algoritmo misterioso */
export function dailyMystery(day = dayKey()) {
  return makeRng(hashStr(`${seme('mistero')}-${day}`)).pick(corso.mysteries)
}
export const mysteryKey = (day = dayKey()) => `mistero:${day}` // flag: punti + 1 (1 = non indovinato)

/* ------------------------------------------------------ prove e libretto */
export const PROVA_COUNT = 6
export const PROVA_MINUTES = 15
export const provaSet = (ch: number, r: Rng = makeRng()): Q[] => drawSet(r, gensDi(ch), PROVA_COUNT)

/** Voto in trentesimi; la lode vuole tutto giusto entro metà del tempo. */
export function provaVoto(okCount: number, secondsLeft: number): { v: number; lode: boolean } {
  const v = Math.round((okCount / PROVA_COUNT) * 30)
  return { v, lode: okCount === PROVA_COUNT && secondsLeft >= (PROVA_MINUTES * 60) / 2 }
}
export function librettoStats(p: Progress) {
  const votes = Object.values(p.libretto)
  const n = votes.length
  const avg = n ? votes.reduce((s, x) => s + x.v, 0) / n : 0
  return { n, avg, lodi: votes.filter((x) => x.lode).length, base: Math.round((avg * 110) / 30) }
}

/* ------------------------------------------------------ missioni del giorno */
export interface Mission {
  id: string
  text: string
  goal: number
  value: number
  to: string
  xp: number
}

type MissionDef = Omit<Mission, 'value'> & { get: (p: Progress, day: string) => number }

export function dailyMissions(p: Progress, day = dayKey()): Mission[] {
  const r = makeRng(hashStr(`${seme('missioni')}-${day}`))
  const c = r.pick(corso.chapters)
  const a = r.pick(corso.algorithms.filter((x) => x.important))
  const f = r.pick(corso.formati.filter((x) => x.id !== 'mistero' && x.id !== 'duello'))
  const t = (q: Progress) => (q.today.day === day ? q.today : null)
  const goalOk = r.pick([8, 10, 12])
  const goalCombo = r.pick([4, 5, 6])
  const slots: MissionDef[][] = [
    [{ id: `cap${c.n}`, text: `Tre esercizi giusti di ${c.short}`, goal: 3, to: `/esercizi?cap=${c.n}`, xp: 40, get: (q) => t(q)?.ch[c.n] ?? 0 }],
    [
      { id: 'ok', text: `${goalOk} risposte giuste in tutto`, goal: goalOk, to: '/esercizi', xp: 40, get: (q) => t(q)?.ok ?? 0 },
      { id: 'carte', text: 'Dieci carte ripassate', goal: 10, to: '/carte', xp: 40, get: (q) => t(q)?.games.carta ?? 0 },
      { id: 'combo', text: `Una serie di ${goalCombo} giuste di fila`, goal: goalCombo, to: '/esercizi', xp: 50, get: (q) => t(q)?.combo ?? 0 },
      { id: 'mosse', text: `Cinque mosse giuste in "Prova tu", per esempio con ${a.name}`, goal: 5, to: `/algoritmo/${a.id}?vista=prova`, xp: 40, get: (q) => t(q)?.moves ?? 0 },
    ],
    [
      { id: `gioco:${f.id}`, text: `Una partita a ${f.name}`, goal: 1, to: f.to, xp: 30, get: (q) => t(q)?.games[f.id] ?? 0 },
      { id: 'leggi', text: 'Due sezioni di teoria lette', goal: 2, to: `/studia/${c.n}`, xp: 30, get: (q) => t(q)?.games.lettura ?? 0 },
      { id: 'prova', text: 'Una prova del libretto, qualunque voto venga', goal: 1, to: '/libretto', xp: 50, get: (q) => t(q)?.games.prova ?? 0 },
      { id: 'mistero', text: 'L’indovinello di oggi', goal: 1, to: '/arena/mistero', xp: 30, get: (q, d) => ((q.flags[mysteryKey(d)] ?? 0) > 1 ? 1 : 0) },
    ],
  ]
  return slots.map((s) => {
    const { get, ...m } = r.pick(s)
    return { ...m, value: Math.min(m.goal, get(p, day)) }
  })
}
export const missionKey = (day: string, id: string) => `missione:${day}:${id}`
