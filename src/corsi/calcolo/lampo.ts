import type { Rng } from '../../lib/types'
import type { DomandaLampo } from '../tipi'
import { mescola } from './generatori/base'
import { QUESITI } from './content/quesiti'

/** Domande che si leggono in pochi secondi, per i giochi a tempo. */
export const CORTE = QUESITI.filter((q) => q.q.length <= 130 && !q.q.includes('```') && !q.q.includes('begin{') && q.o.every((x) => x.length <= 46 && !x.includes('begin{')))
export function lampo(r: Rng, capitoli: number[], usate: Set<string>): DomandaLampo | null {
  const nuove = CORTE.filter((q) => (!capitoli.length || capitoli.includes(q.ch)) && !usate.has(q.id))
  if (!nuove.length) return null
  const q = r.pick(nuove)
  const opts = mescola(r, q.o)
  return { id: q.id, q: q.q, math: true, opts, ok: opts.indexOf(q.o[q.ok]), why: q.why }
}
