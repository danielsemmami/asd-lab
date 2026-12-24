import type { Q } from '../../tipi'
import type { Generator } from '../../../exercises/types'
import type { Rng } from '../../../lib/types'
import { QUESITI, quesitoDi } from '../content/quesiti'
import { daQuesito } from './base'
import { G1 } from './g1'
import { G2 } from './g2'
import { G3 } from './g3'

/** Per ogni capitolo, una domanda presa dalla banca. */
const QUIZ: Generator[] = Array.from({ length: 13 }, (_, i) => {
  const qs = QUESITI.filter((q) => q.ch === i + 1)
  return { id: `c-quiz-${i + 1}`, chapter: i + 1, name: 'Domanda d’esame', level: 2, gen: (g) => daQuesito(g, g.pick(qs)) }
})
export const quizDi = (ch: number) => QUIZ[ch - 1]
export const generators: Generator[] = [...QUIZ, ...G1, ...G2, ...G3].sort((a, b) => a.chapter - b.chapter)

export const daId = (g: Rng, id: string): Q => ({ gen: quizDi(quesitoDi[id].ch), ex: daQuesito(g, quesitoDi[id]) })

/** Un compito come quello vero. Metà domande dalla banca, metà con numeri nuovi, capitoli in proporzione a quanto escono. */
export function componi(g: Rng, quante: number, capitoli: number[]): Q[] {
  const peso = (ch: number) => QUESITI.filter((q) => q.ch === ch).length
  const chs = capitoli.length ? [...capitoli] : Array.from({ length: 13 }, (_, i) => i + 1)
  const tot = chs.reduce((s, c) => s + peso(c), 0)
  const posti = new Map(chs.map((c) => [c, Math.floor((quante * peso(c)) / tot)]))
  // almeno una per capitolo finché ci stanno, poi si riempie dove manca di più
  if (quante >= chs.length) for (const c of chs) if (!posti.get(c)) posti.set(c, 1)
  const somma = () => [...posti.values()].reduce((a, b) => a + b, 0)
  while (somma() > quante) {
    const c = chs.reduce((m, x) => (posti.get(x)! > posti.get(m)! ? x : m))
    posti.set(c, posti.get(c)! - 1)
  }
  while (somma() < quante) {
    const c = g.pick(chs)
    posti.set(c, posti.get(c)! + 1)
  }
  const out: Q[] = []
  for (const [c, k] of posti) {
    const qs = g.sample(QUESITI.filter((q) => q.ch === c), Math.ceil(k / 2))
    const tipi = g.shuffle([...G1, ...G2, ...G3].filter((x) => x.chapter === c))
    for (let i = 0; i < k; i++) {
      if (i % 2 === 0 && qs[i / 2]) out.push({ gen: quizDi(c), ex: daQuesito(g, qs[i / 2]) })
      else {
        const gen = tipi[i % tipi.length]
        out.push({ gen, ex: gen.gen(g) })
      }
    }
  }
  return g.shuffle(out)
}
