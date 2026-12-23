import { perCorso } from '../corsi/attivo'
import { mastery, type Progress } from './progress'

/** Tutto ciò che conta per la padronanza di un capitolo: tipi di esercizio e prove guidate. */
const argomenti = perCorso(
  (c) => Object.fromEntries(c.chapters.map((x) => [x.n, [...c.generators.filter((g) => g.chapter === x.n).map((g) => g.id), ...c.algorithms.filter((a) => a.chapter === x.n).map((a) => `algo:${a.id}`)]])) as Record<number, string[]>,
)

export function chapterMastery(p: Progress, n: number): { m: number; tries: number } {
  const ids = argomenti()[n]
  return {
    m: Math.round(ids.reduce((s, id) => s + mastery(p.topics[id]), 0) / ids.length),
    tries: ids.reduce((s, id) => s + (p.topics[id]?.tries ?? 0), 0),
  }
}
