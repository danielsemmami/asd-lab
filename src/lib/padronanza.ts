import { useMemo } from 'react'
import { corso } from '../corsi/attivo'
import { chapterMastery } from './mastery'
import { useProgress } from './progress'

/** Quanto si sa di ogni capitolo, da 0 a 100. */
export function useChapterMastery() {
  const { p } = useProgress()
  return useMemo(() => Object.fromEntries(corso.chapters.map((c) => [c.n, chapterMastery(p, c.n).m])) as Record<number, number>, [p])
}

/** Il prossimo capitolo da studiare: il primo non ancora solido, oppure il meno solido. */
export function suggest(m: Record<number, number>): number {
  return corso.chapters.find((c) => m[c.n] < 40)?.n ?? corso.chapters.reduce((a, c) => (m[c.n] < m[a] ? c.n : a), 1)
}
