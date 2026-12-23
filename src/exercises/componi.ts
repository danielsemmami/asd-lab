import type { Q } from '../corsi/tipi'
import type { Rng } from '../lib/types'
import type { Generator } from './types'

/** Una prova con un esercizio per capitolo a rotazione, più spesso difficile che facile. */
export const gensComponi = (generators: Generator[]) => (r: Rng, count: number, chs: number[]): Q[] => {
  const pool = generators.filter((g) => !chs.length || chs.includes(g.chapter))
  const byCh = new Map<number, Generator[]>()
  pool.forEach((g) => byCh.set(g.chapter, [...(byCh.get(g.chapter) ?? []), g]))
  const order = r.shuffle([...byCh.keys()])
  const out: Q[] = []
  const used = new Set<string>()
  for (let k = 0; out.length < count && k < count * 10; k++) {
    const opts = byCh.get(order[k % order.length])!.filter((g) => !used.has(g.id))
    if (!opts.length) continue
    const gen = r.pick(opts.flatMap((g) => Array<Generator>(g.level).fill(g)))
    used.add(gen.id)
    out.push({ gen, ex: gen.gen(r) })
  }
  return r.shuffle(out).sort((a, b) => a.gen.chapter - b.gen.chapter)
}
