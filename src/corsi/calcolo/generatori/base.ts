import type { Exercise } from '../../../exercises/types'
import type { Rng } from '../../../lib/types'
import type { Quesito } from '../../tipi'

export const NESSUNA = 'Nessuna delle altre'
export const r = String.raw

/** Un numero come si scrive sul foglio, senza zeri inutili in fondo. */
export const n = (v: number, c = 4) => String(Number(v.toFixed(c)) || 0)
/** Fra parentesi se è negativo. */
export const par = (v: number, c = 4) => (v < 0 ? `(${n(v, c)})` : n(v, c))
export const vet = (x: number[], c = 4) => `(${x.map((v) => n(v, c)).join(',\\ ')})`
/** Mescola e lascia "Nessuna delle altre" in fondo, dove sta sempre nei compiti. */
export const mescola = (g: Rng, o: string[]) => {
  const a = g.shuffle(o.filter((x) => x !== NESSUNA))
  return o.includes(NESSUNA) ? [...a, NESSUNA] : a
}

/** Tre risposte. Ogni tanto quella giusta manca apposta e bisogna dire "Nessuna delle altre", come succede nei compiti. */
export function tre(g: Rng, giusta: string, altre: string[], prompt: string, explain: string, trappola = true): Exercise {
  const sbagliate = [...new Set(altre)].filter((x) => x !== giusta)
  if (trappola && sbagliate.length >= 2 && g.next() < 0.14) {
    const options = [...g.shuffle(sbagliate.slice(0, 2)), NESSUNA]
    return { prompt, kind: 'choice', options, answer: 2, explain: `${explain} Il risultato è ${giusta}, che fra le proposte non c’è.` }
  }
  const tutte = [giusta, ...sbagliate.slice(0, 2)]
  if (tutte.length < 3) tutte.push(NESSUNA)
  const options = mescola(g, tutte)
  return { prompt, kind: 'choice', options, answer: options.indexOf(giusta), explain }
}
export const quanto = (prompt: string, answer: number, explain: string, tolerance = 0.006, placeholder = 'numero, anche 3/4'): Exercise => ({ prompt, kind: 'number', answer, explain, tolerance, placeholder })
export const elenco = (prompt: string, answer: number[], explain: string, placeholder = 'per esempio 2, -1, 3'): Exercise => ({ prompt, kind: 'sequence', answer, explain, placeholder })

/** Somma di monomi scritta bene. [[2, 'x_1^2'], [-1, 'x_2']] diventa 2x_1^2 - x_2. */
export function polinomio(t: [number, string][]): string {
  const vivi = t.filter(([c]) => c)
  if (!vivi.length) return '0'
  return vivi.map(([c, m], i) => `${c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${Math.abs(c) === 1 && m ? '' : n(Math.abs(c))}${m}`).join('')
}
/** Un numero intero diverso da zero. */
export const nonZero = (g: Rng, a: number, b: number): number => {
  const v = g.int(a, b)
  return v || nonZero(g, a, b)
}

/** Una domanda della banca, con le risposte mescolate. */
export function daQuesito(g: Rng, q: Quesito): Exercise {
  const options = mescola(g, q.o)
  return { id: q.id, prompt: q.q, kind: 'choice', options, answer: options.indexOf(q.o[q.ok]), explain: q.nota ? `${q.why}\n\n**Da sapere.** ${q.nota}` : q.why }
}
