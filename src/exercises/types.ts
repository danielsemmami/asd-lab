import { leggiNumero } from '../lib/numero'
import type { Rng, View } from '../lib/types'

export interface Exercise {
  id?: string // solo per le domande della banca, che sono sempre le stesse
  prompt: string // mini-markdown
  view?: View
  kind: 'choice' | 'number' | 'sequence' | 'text' | 'order'
  options?: string[]
  items?: string[] // per 'order': elementi da riordinare trascinando (mini-markdown)
  answer: number | string | (string | number)[]
  explain: string
  tolerance?: number
  edges?: boolean // sequenza di archi non orientati: "2-5" = "5-2"
  placeholder?: string
}

export interface Generator {
  id: string
  chapter: number
  name: string
  level: 1 | 2 | 3 // difficoltà indicativa
  algo?: string // id dell'algoritmo collegato
  gen: (r: Rng) => Exercise
}

export function choice(r: Rng, correct: string, distractors: string[], prompt: string, explain: string, view?: View): Exercise {
  const uniq = [...new Set(distractors.filter((d) => d !== correct))].slice(0, 3)
  const options = r.shuffle([correct, ...uniq])
  return { prompt, view, kind: 'choice', options, answer: options.indexOf(correct), explain }
}

export function normTok(t: string): string {
  const s = String(t).trim().toLowerCase().replace(/\s+/g, '')
  if (['∞', 'inf', 'infinito', '+∞', '+inf'].includes(s)) return '∞'
  if (['/', '-', 'nil', '_', 'null', 'vuoto', 'x'].includes(s)) return '/'
  return s.replace(/^\+/, '').replace(/−/g, '-')
}

export function splitSeq(s: string): string[] {
  return String(s)
    .replace(/[[\]{}()]/g, ' ')
    .split(/[,;\s]+/)
    .map((x) => x.trim())
    .filter(Boolean)
}

export const ORDER_SEP = '\u241e'

export function checkExercise(ex: Exercise, value: string | number): boolean {
  if (ex.kind === 'choice') return Number(value) === ex.answer
  if (ex.kind === 'order') return String(value) === (ex.answer as string[]).join(ORDER_SEP)
  if (ex.kind === 'number') {
    const v = String(value).trim().toLowerCase()
    if (['∞', 'inf', 'infinito'].includes(v)) return ex.answer === Number.POSITIVE_INFINITY || ex.answer === '∞'
    const x = leggiNumero(v)
    return Number.isFinite(x) && Math.abs(x - Number(ex.answer)) <= (ex.tolerance ?? 1e-6)
  }
  if (ex.kind === 'text') return normTok(String(value)) === normTok(String(ex.answer))
  const got = splitSeq(String(value)).map(normTok)
  const exp = (ex.answer as (string | number)[]).map((x) => normTok(String(x)))
  const fixEdge = (t: string) => {
    const m = t.match(/^(\d+)-(\d+)$/)
    if (!m || !ex.edges) return t
    const [a, b] = [Number(m[1]), Number(m[2])].sort((p, q) => p - q)
    return `${a}-${b}`
  }
  if (got.length !== exp.length) return false
  return got.every((g, i) => fixEdge(g) === fixEdge(exp[i]))
}

export const seq = (a: (string | number)[]) => a.join(', ')
