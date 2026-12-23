import { corso } from '../corsi/attivo'
import type { Exercise, Generator } from '../exercises/types'
import type { Progress } from './progress'
import { dayKey } from './progress'
import { makeRng } from './rng'

export const DAILY_COUNT = 6

export function hashStr(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Il seme di Algoritmi è rimasto quello di prima che i corsi fossero più di uno, così i giorni passati non cambiano. */
export const seme = (cosa: string) => (corso.scheda.id === 'asd' ? cosa : `${corso.scheda.id}-${cosa}`)

/** Sei esercizi uguali per tutti nello stesso giorno, da capitoli diversi. */
export function dailySet(day = dayKey()): { gen: Generator; ex: Exercise }[] {
  const r = makeRng(hashStr(`${corso.scheda.id}-${day}`))
  const byCh = new Map<number, Generator[]>()
  corso.generators.forEach((g) => byCh.set(g.chapter, [...(byCh.get(g.chapter) ?? []), g]))
  const chs = r.shuffle([...byCh.keys()]).slice(0, DAILY_COUNT)
  return chs.map((c) => {
    const gen = r.pick(byCh.get(c)!)
    return { gen, ex: gen.gen(r) }
  })
}

export const dailyKey = (day = dayKey()) => `daily:${day}`

/** Esiti (1/0) degli esercizi già fatti in un giorno; i salvataggi vecchi avevano solo il conteggio. */
export function dailyResults(p: Progress, day: string): number[] {
  return p.daily[day] ?? Array.from({ length: Math.min(DAILY_COUNT, p.flags[dailyKey(day)] ?? 0) }, () => 1)
}

/** Giorni consecutivi con la sfida completata nel giorno giusto (i recuperi non contano). */
export function dailyStreak(p: Progress): number {
  const done = (d: Date) => (p.flags[dailyKey(dayKey(d))] ?? 0) >= DAILY_COUNT
  const d = new Date()
  if (!done(d)) d.setDate(d.getDate() - 1)
  let n = 0
  while (done(d)) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** Data locale a mezzogiorno, al riparo dal cambio dell'ora. */
export const dayDate = (day: string) => new Date(`${day}T12:00:00`)
export const ARCHIVE_DAYS = 60
