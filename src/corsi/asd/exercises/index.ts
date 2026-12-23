import { gens1 } from './gen1'
import { gens2 } from './gen2'
import { gens3 } from './gen3'
import type { Generator } from '../../../exercises/types'

// ordinati per capitolo, così le liste per capitolo restano coerenti
export const generators: Generator[] = [...gens1, ...gens2, ...gens3].sort((a, b) => a.chapter - b.chapter)
export const genById = Object.fromEntries(generators.map((g) => [g.id, g]))
export const gensForChapter = (ch: number) => generators.filter((g) => g.chapter === ch)
