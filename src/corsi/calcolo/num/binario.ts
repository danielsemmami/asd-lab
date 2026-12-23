import { dec, testo, type Dec } from './decimale'

export interface PassoIntero {
  n: number
  q: number
  r: number
}
/** Divisioni successive per la base. */
export function divisioni(n: number, base = 2): PassoIntero[] {
  const out: PassoIntero[] = []
  do {
    out.push({ n, q: Math.floor(n / base), r: n % base })
    n = Math.floor(n / base)
  } while (n > 0)
  return out
}
export const inBase = (n: number, base = 2) => divisioni(n, base).map((p) => p.r).reverse().join('')

export interface PassoFrazione {
  x: string // prima
  doppio: string
  cifra: number
  resto: string
}
/** Moltiplicazioni successive per 2, con conti esatti: così il periodo si riconosce davvero. */
export function moltiplicazioni(x: string | number, max = 40): { passi: PassoFrazione[]; periodo: number | null; finita: boolean } {
  let d: Dec = dec(x)
  const visti = new Map<string, number>()
  const passi: PassoFrazione[] = []
  while (passi.length < max) {
    const t = testo(d)
    if (d.c === 0n) return { passi, periodo: null, finita: true }
    if (visti.has(t)) return { passi, periodo: visti.get(t)!, finita: false }
    visti.set(t, passi.length)
    const s = dec(testo({ c: d.c * 2n, e: d.e }))
    const cifra = testo(s).split('.')[0] === '1' ? 1 : 0
    const resto = dec(`0.${testo(s).split('.')[1] ?? '0'}`)
    passi.push({ x: t, doppio: testo(s), cifra, resto: testo(resto) })
    d = resto
  }
  return { passi, periodo: null, finita: false }
}
/** 0.35 → "0.01\overline{0110}" */
export function frazioneTex(x: string | number, max = 40): string {
  const { passi, periodo, finita } = moltiplicazioni(x, max)
  const c = passi.map((p) => p.cifra).join('')
  if (periodo !== null) return `0.${c.slice(0, periodo)}\\overline{${c.slice(periodo)}}`
  return `0.${c || '0'}${finita ? '' : '\\ldots'}`
}
/** Da "1011.01" al suo valore. */
export function valore(s: string, base = 2): number {
  const [i, f = ''] = s.split('.')
  let v = 0
  for (const c of i) v = v * base + Number(c)
  ;[...f].forEach((c, k) => (v += Number(c) * base ** -(k + 1)))
  return v
}

/* ---------------------------------------------- il sistema F(β, t, L, U) */
export const cardinalita = (b: number, t: number, L: number, U: number) => 2 * (b - 1) * b ** (t - 1) * (U - L + 1) + 1
/** I numeri positivi di F, con la mantissa e l'esponente da cui vengono. */
export function positivi(b: number, t: number, L: number, U: number) {
  const out: { v: number; m: string; p: number }[] = []
  for (let p = L; p <= U; p++)
    for (let k = b ** (t - 1); k < b ** t; k++) out.push({ v: k * b ** (p - t), m: inBase(k, b), p })
  return out
}
