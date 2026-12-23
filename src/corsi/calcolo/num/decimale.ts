/*
  I conti di macchina come si fanno a mano: un decimale esatto è un intero per
  una potenza di 10, quindi niente arrotondamenti nascosti del Number.
*/
export interface Dec {
  c: bigint
  e: number // vale c · 10^e
}
export type Modo = 'tronca' | 'arrotonda'

const pulisci = (c: bigint, e: number): Dec => {
  if (c === 0n) return { c, e: 0 }
  while (c % 10n === 0n) {
    c /= 10n
    e++
  }
  return { c, e }
}
export function dec(s: string | number): Dec {
  const m = String(s).trim().replace(',', '.').replace('−', '-').toLowerCase().match(/^([+-]?)(\d*)\.?(\d*)(?:e([+-]?\d{1,3}))?$/)
  if (!m || !(m[2] + m[3])) throw new Error(`Non è un numero: ${s}`)
  const c = BigInt(m[2] + m[3])
  return pulisci(m[1] === '-' ? -c : c, Number(m[4] ?? 0) - m[3].length)
}
const assoluto = (c: bigint) => (c < 0n ? -c : c)
/** Le cifre significative, senza zeri davanti né in fondo. */
export const cifre = (d: Dec) => (d.c === 0n ? '0' : assoluto(d.c).toString())
/** L'esponente p della forma normalizzata 0.d₁d₂… · 10^p. */
export const esp = (d: Dec) => (d.c === 0n ? 0 : cifre(d).length + d.e)

const pari = (a: Dec, b: Dec): [bigint, bigint, number] => {
  const e = Math.min(a.e, b.e)
  return [a.c * 10n ** BigInt(a.e - e), b.c * 10n ** BigInt(b.e - e), e]
}
export const somma = (a: Dec, b: Dec) => {
  const [x, y, e] = pari(a, b)
  return pulisci(x + y, e)
}
export const meno = (a: Dec, b: Dec) => somma(a, { c: -b.c, e: b.e })
export const per = (a: Dec, b: Dec) => pulisci(a.c * b.c, a.e + b.e)
export const uguali = (a: Dec, b: Dec) => a.c === b.c && a.e === b.e
export const numero = (d: Dec) => Number(`${d.c}e${d.e}`)

/** Tiene t cifre significative. */
export function fl(d: Dec, t: number, modo: Modo = 'tronca'): Dec {
  const s = cifre(d)
  if (d.c === 0n || s.length <= t) return d
  let c = BigInt(s.slice(0, t))
  if (modo === 'arrotonda' && s[t] >= '5') c += 1n
  return pulisci(d.c < 0n ? -c : c, d.e + s.length - t)
}
/** Scritto per esteso, 0.00394. */
export function testo(d: Dec): string {
  const s = cifre(d)
  const segno = d.c < 0n ? '-' : ''
  if (d.e >= 0) return segno + s + '0'.repeat(d.c === 0n ? 0 : d.e)
  const k = s.length + d.e
  return segno + (k > 0 ? `${s.slice(0, k)}.${s.slice(k)}` : `0.${'0'.repeat(-k)}${s}`)
}
/** Forma normalizzata in TeX, con almeno t cifre di mantissa se richiesto. */
export const normaTex = (d: Dec, t = 0) => (d.c === 0n ? '0' : `${d.c < 0n ? '-' : ''}0.${cifre(d).padEnd(t, '0')} \\cdot 10^{${esp(d)}}`)
/** La mantissa riscritta con un altro esponente, per incolonnare. */
export const mantissaA = (d: Dec, p: number) => testo({ c: d.c, e: d.e - p })
