import type { Lesson } from './types'
import { l01 } from './l01'
import { l02 } from './l02'
import { l03 } from './l03'
import { l04 } from './l04'
import { l05 } from './l05'
import { l06 } from './l06'
import { l07 } from './l07'
import { l08 } from './l08'
import { l09 } from './l09'
import { l10 } from './l10'
import { l11 } from './l11'
import { l12 } from './l12'
import { l13 } from './l13'
import { l14 } from './l14'

export const LESSONS: Record<number, Lesson> = Object.fromEntries([l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11, l12, l13, l14].map((l) => [l.n, l]))
/** Minuti di lettura stimati: parole a 190 al minuto, più mezzo minuto per ogni cosa da fare. */
export function readingMinutes(l: Lesson): number {
  let words = 0
  let things = 0
  for (const s of l.sections)
    for (const b of s.blocks) {
      if (b.k === 'p' || b.k === 'def' || b.k === 'trap') words += b.t.split(/\s+/).length
      else if (b.k === 'thm') words += [b.t, ...(b.proof ?? [])].join(' ').split(/\s+/).length
      else things++
    }
  return Math.max(5, Math.round(words / 190 + things * 0.6))
}
