import type { Proof } from '../corsi/tipi'
import type { Lesson } from '../lesson/tipi'

/** Una dimostrazione presa da una lezione, con i passi falsi da mescolare agli altri. */
export interface Spec {
  ch: number
  name: string
  title?: string
  t?: string
  take?: [number, number]
  free?: number[][]
  fakes: [string, string][]
}

export const costruisci = (specs: Spec[], lezioni: Record<number, Lesson>): Proof[] => specs.map((s) => {
  const b = lezioni[s.ch].sections.flatMap((x) => x.blocks).find((x) => x.k === 'thm' && x.name === s.name)
  if (!b || b.k !== 'thm' || !b.proof) throw new Error(`Dimostrazione non trovata: ${s.ch} ${s.name}`)
  const title = s.title ?? s.name
  return {
    id: `${s.ch}-${title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    ch: s.ch,
    title,
    t: s.t ?? b.t,
    steps: s.take ? b.proof.slice(...s.take) : b.proof,
    free: s.free ?? [],
    fakes: s.fakes,
  }
})

/** Quali passi possono venire dopo quelli già messi. */
export function nextSteps(p: Proof, placed: number[]): number[] {
  const i = placed.length
  if (i >= p.steps.length) return []
  const g = p.free.find((x) => x.includes(i))
  if (!g) return [i]
  return g.filter((x) => !placed.includes(x))
}
