import { capitolo, corso } from '../corsi/attivo'
import { readingMinutes } from '../lesson/tipi'
import { chapterMastery } from './mastery'
import { dayKey, readKey, type Progress } from './progress'
import { addDays, daysBetween, dueCards } from './ripasso'

/*
  Piano d'esame: quello che manca, diviso tra i giorni che restano. Si rifà
  ogni mattina, quindi un giorno saltato si ridistribuisce da solo.
*/
export type TaskKind = 'lezione' | 'esercizi' | 'prova' | 'carte' | 'simulazione'
export interface Task {
  id: string
  kind: TaskKind
  ch?: number
  text: string
  to: string
  min: number
}
export interface PlanDay {
  day: string
  tasks: Task[]
  min: number
}

const lesson = (ch: number, min: number): Task => ({ id: `lezione:${ch}`, kind: 'lezione', ch, text: capitolo(ch).title, to: `/studia/${ch}`, min })
const drills = (ch: number): Task => ({ id: `esercizi:${ch}`, kind: 'esercizi', ch, text: `Tre esercizi giusti di ${capitolo(ch).short}`, to: `/esercizi?cap=${ch}`, min: 12 })
const prova = (ch: number): Task => ({ id: `prova:${ch}`, kind: 'prova', ch, text: `Prova di ${capitolo(ch).short}`, to: `/libretto/${ch}`, min: 15 })
const cards = (n: number, later = false): Task => ({ id: 'carte', kind: 'carte', text: later ? 'Carte da ripassare' : n ? `Ripassa ${n} ${n === 1 ? 'carta' : 'carte'}` : 'Qualche carta nuova', to: '/carte?oggi=1', min: Math.max(5, Math.round(n / 2)) })
const mock = (k: number): Task => ({ id: `simulazione:${k}`, kind: 'simulazione', text: 'Prova d’esame', to: '/esame', min: corso.esame.minuti + 5 })

/** Ricostruisce un'attività dal suo id, per l'elenco fissato stamattina. */
export function taskById(p: Progress, id: string, day = dayKey()): Task {
  const [k, x] = id.split(':')
  const n = Number(x)
  if (k === 'lezione') return lesson(n, readingMinutes(corso.lessons[n]))
  if (k === 'esercizi') return drills(n)
  if (k === 'prova') return prova(n)
  if (k === 'simulazione') return mock(n)
  return cards(dueCards(p, day).length)
}
export function taskDone(p: Progress, id: string, day = dayKey()): boolean {
  const [k, x] = id.split(':')
  const n = Number(x)
  const t = p.today.day === day ? p.today : null
  if (k === 'lezione') return corso.lessons[n].sections.every((_, i) => p.lette[readKey(n, i)])
  if (k === 'esercizi') return (t?.ch[n] ?? 0) >= 3 || chapterMastery(p, n).m >= 60
  if (k === 'prova') return (p.libretto[n]?.v ?? 0) >= 18
  if (k === 'simulazione') return p.exams.some((e) => dayKey(new Date(e.date)) === day)
  return (t?.games.carta ?? 0) >= 3 && dueCards(p, day).length === 0
}

/** Ciò che resta da fare per capitolo, in ordine di programma. */
export function backlog(p: Progress, day = dayKey()): Task[] {
  return corso.chapters.flatMap((c) => {
    const l = corso.lessons[c.n]
    const todo = l.sections.filter((_, i) => !p.lette[readKey(c.n, i)]).length
    const out: Task[] = []
    if (todo) out.push(lesson(c.n, Math.max(4, Math.round((readingMinutes(l) * 1.4 * todo) / l.sections.length))))
    if (!taskDone(p, `esercizi:${c.n}`, day)) out.push(drills(c.n))
    if (!taskDone(p, `prova:${c.n}`, day)) out.push(prova(c.n))
    return out
  })
}

export function buildPlan(p: Progress, exam: string, today = dayKey()): PlanDay[] {
  const D = daysBetween(today, exam) // giorni utili, oggi compreso
  if (!exam || D <= 0) return []
  const list = backlog(p, today)
  const days: PlanDay[] = Array.from({ length: D }, (_, i) => ({ day: addDays(today, i), tasks: [], min: 0 }))
  // le simulazioni stanno in fondo, a giorni alterni; l'ultimo giorno resta leggero
  const sims = D >= 21 ? 4 : D >= 10 ? 3 : D >= 5 ? 2 : D >= 2 ? 1 : 0
  for (let k = 0; k < sims; k++) {
    const at = D - 2 - k * (D >= 10 ? 2 : 1)
    if (at >= 0) days[at].tasks.push(mock(sims - k))
  }
  const study = days.slice(0, Math.max(1, D - (D > 3 ? 1 : 0)))
  const load = (d: PlanDay) => d.tasks.reduce((s, t) => s + t.min, 0)
  const total = list.reduce((s, t) => s + t.min, 0) + study.reduce((s, d) => s + load(d), 0)
  let left = total
  let i = 0
  study.forEach((d, k) => {
    // quota di oggi: quello che resta diviso i giorni che restano
    const quota = left / (study.length - k)
    const before = d.tasks
    d.tasks = []
    let m = before.reduce((s, t) => s + t.min, 0)
    while (i < list.length && (m + list[i].min / 2 <= quota || k === study.length - 1)) {
      d.tasks.push(list[i])
      m += list[i].min
      i++
    }
    d.tasks.push(...before)
    left -= m
  })
  days.forEach((d, k) => {
    if (k === 0 ? dueCards(p, today).length > 0 || Object.keys(p.carte).length > 0 || Object.keys(p.lette).length > 0 : true) d.tasks.unshift(cards(k === 0 ? dueCards(p, today).length : 0, k > 0))
    d.min = load(d)
  })
  return days
}
