import type { Ask, FormulaView, MatrixView, StackView, Tone, View } from '../../../lib/types'
import { frazione } from '../num/frazioni'

export type Casella = number | string | null
const scrivi = (v: Casella) => (typeof v === 'number' ? frazione(v) : v)
/** Una matrice con i numeri composti. I toni hanno chiave "riga,colonna" da zero. */
export const griglia = (A: Casella[][], title?: string, tones: Record<string, Tone> = {}, altro: Partial<MatrixView> = {}): MatrixView => ({ kind: 'matrix', tex: true, title, cells: A.map((r) => r.map(scrivi)), tones, ...altro })
export const colonna = (v: Casella[]): Casella[][] => v.map((x) => [x])
export const fila = (...views: View[]): StackView => ({ kind: 'stack', row: true, views })
export const pila = (...views: View[]): StackView => ({ kind: 'stack', views })
export const formula = (...righe: string[]): FormulaView => ({ kind: 'formula', righe: righe.filter(Boolean) })
export const cifra = (v: number, c = 4) => String(Number(v.toFixed(c)))
/** Toni di una riga o di una colonna intera. */
export const suRiga = (i: number, n: number, t: Tone, da = 0): Record<string, Tone> => Object.fromEntries(Array.from({ length: n - da }, (_, k) => [`${i},${k + da}`, t]))
export const suColonna = (j: number, m: number, t: Tone, da = 0): Record<string, Tone> => Object.fromEntries(Array.from({ length: m - da }, (_, k) => [`${k + da},${j}`, t]))

/** Domanda a scelta. La prima opzione è quella giusta, poi si ruotano in base ai dati. */
export function scegli(prompt: string, [giusta, ...altre]: string[], giro: number, hint?: string): Ask {
  const sbagliate = [...new Set(altre)].filter((x) => x !== giusta)
  const n = sbagliate.length + 1
  const posto = ((Math.round(giro) % n) + n) % n
  const options = [...sbagliate.slice(0, posto), giusta, ...sbagliate.slice(posto)]
  return { type: 'choice', prompt, options, answer: posto, hint }
}
export const quanto = (prompt: string, answer: number, hint?: string, tolerance = 0.006): Ask => ({ type: 'number', prompt, answer, tolerance, hint })
/** Radice quadrata semplificata, 45 → 3√5. TeX. */
export function radice(q: number): string {
  if (Math.abs(q - Math.round(q)) > 1e-9) {
    const s = Math.sqrt(q)
    return frazione(s).includes('.') ? `\\sqrt{${frazione(q)}}` : frazione(s)
  }
  const n = Math.round(q)
  let fuori = 1
  let dentro = n
  for (let k = Math.floor(Math.sqrt(n)); k > 1; k--)
    if (n % (k * k) === 0) {
      fuori = k
      dentro = n / (k * k)
      break
    }
  if (dentro === 0 || n === 0) return '0'
  if (dentro === 1) return String(fuori)
  return `${fuori > 1 ? fuori : ''}\\sqrt{${dentro}}`
}
/** Un addendo con il segno, per scrivere somme leggibili. */
export const segnato = (v: number, primo = false) => (v < 0 ? `- ${frazione(-v)}` : `${primo ? '' : '+ '}${frazione(v)}`)
export const tonda = (v: number) => (v < 0 ? `(${frazione(v)})` : frazione(v))
