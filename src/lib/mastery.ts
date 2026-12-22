import { algorithms, chapters } from '../content/chapters'
import { gensForChapter } from '../exercises'
import { mastery, type Progress } from './progress'

/** Tutto ciò che conta per la padronanza di un capitolo: tipi di esercizio e prove guidate. */
const TOPICS: Record<number, string[]> = Object.fromEntries(
  chapters.map((c) => [c.n, [...gensForChapter(c.n).map((g) => g.id), ...algorithms.filter((a) => a.chapter === c.n).map((a) => `algo:${a.id}`)]]),
)

export function chapterMastery(p: Progress, n: number): { m: number; tries: number } {
  const ids = TOPICS[n]
  return {
    m: Math.round(ids.reduce((s, id) => s + mastery(p.topics[id]), 0) / ids.length),
    tries: ids.reduce((s, id) => s + (p.topics[id]?.tries ?? 0), 0),
  }
}
