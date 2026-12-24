import type { Rng } from '../../../lib/types'

/*
  Ordini di crescita del tipo n^p · log^q n, oppure b^n. Bastano per tutti gli
  esercizi sul costo, e si sanno confrontare, sommare e scrivere.
*/
export interface Cr {
  p: number
  q: number
  b?: number // base dell'esponenziale
  e?: string // l'esponente di n in TeX, quando è un logaritmo
}
export const cr = (p: number, q = 0): Cr => ({ p, q })
export const [UNO, LOG, RAD, LIN, NLN, QUA] = [cr(0), cr(0, 1), cr(0.5), cr(1), cr(1, 1), cr(2)]
export const espo = (b: number): Cr => ({ p: 0, q: 0, b })

const mezzi = (p: number) => (Number.isInteger(p) ? String(p) : Number.isInteger(p * 2) ? `${p * 2}/2` : p.toFixed(2))
/** Solo la funzione, in TeX. `v` è il nome della variabile. */
export function tn(c: Cr, v = 'n'): string {
  if (c.b) return `${c.b}^{${v}}`
  const arg = v.length > 1 ? `(${v})` : ` ${v}`
  const l = c.q === 0 ? '' : c.q === 1 ? `\\log${arg}` : `\\log^{${c.q}}${arg}`
  const n = c.e ? `${v}^{${c.e}}` : c.p === 0 ? '' : c.p === 1 ? v : c.p === 0.5 ? `\\sqrt{${v}}` : `${v}^{${mezzi(c.p)}}`
  return n && l ? `${n} ${l}` : n || l || '1'
}
export const th = (c: Cr) => `$\\Theta(${tn(c)})$`
/** Lo stesso in testo semplice, per i menu a tendina. */
export function piano(c: Cr): string {
  if (c.b) return `${c.b}ⁿ`
  const l = c.q === 0 ? '' : c.q === 1 ? 'log n' : c.q === 2 ? 'log² n' : 'log³ n'
  const n = c.p === 0 ? '' : c.p === 1 ? 'n' : c.p === 0.5 ? '√n' : c.p === 1.5 ? 'n√n' : c.p === 2 ? 'n²' : c.p === 3 ? 'n³' : 'n⁴'
  return n && l ? `${n} ${l}` : n || l || '1'
}
export const stessa = (a: Cr, b: Cr) => tn(a) === tn(b)
export const vale = (c: Cr, n: number) => (c.b ? c.b ** n : n ** c.p * Math.log2(Math.max(2, n)) ** c.q)
/** La somma dei primi n valori: Σ k^p log^q k = Θ(n^(p+1) log^q n), e per gli esponenziali vince l'ultimo termine. */
export const somma = (c: Cr): Cr => (c.b ? c : cr(c.p + 1, c.q))

export interface Master {
  ris: Cr
  alfa: string // in TeX
  caso: 1 | 2 | 3
  testo: string
}
/** Master Theorem per a·T(n/b) + f. Un logaritmo cresce meno di ogni potenza, quindi con α > 0 non cambia il primo caso. */
export function master(a: number, b: number, f: Cr, T = 'T'): Master {
  const al = Math.log(a) / Math.log(b)
  const intero = Math.abs(al - Math.round(al)) < 1e-9
  const mezzo = Math.abs(al * 2 - Math.round(al * 2)) < 1e-9
  const alfa = intero ? String(Math.round(al)) : mezzo ? `${Math.round(al * 2)}/2` : `\\log_{${b}} ${a}`
  const pot: Cr = intero || mezzo ? cr(Math.round(al * 2) / 2) : { p: al, q: 0, e: alfa }
  const inizio = `Qui $a = ${a}$ e $b = ${b}$, quindi $\\alpha = \\log_{${b}} ${a}${alfa === `\\log_{${b}} ${a}` ? ` \\approx ${al.toFixed(2).replace('.', '{,}')}` : ` = ${alfa}`}$.`
  if (al > f.p + 1e-9)
    return { ris: pot, alfa, caso: 1, testo: `${inizio} ${f.q ? `Il resto costa $${tn(f)}$, che cresce meno di $n^{\\alpha}$.` : `L’esponente del resto è $\\beta = ${mezzi(f.p)}$ e $\\alpha > \\beta$.`} È il primo caso, vincono le foglie, e $${T}(n) = \\Theta(n^{\\alpha}) = \\Theta(${tn(pot)})$.` }
  if (Math.abs(al - f.p) < 1e-9 && !f.q)
    return { ris: { ...pot, q: 1 }, alfa, caso: 2, testo: `${inizio} L’esponente del resto è $\\beta = ${mezzi(f.p)}$, uguale ad $\\alpha$. È il secondo caso, ogni livello costa uguale, e $${T}(n) = \\Theta(n^{\\alpha} \\log n) = \\Theta(${tn({ ...pot, q: 1 })})$.` }
  return { ris: f, alfa, caso: 3, testo: `${inizio} Il resto costa $${tn(f)}$, che cresce più di $n^{\\alpha}$. È il terzo caso, vince la radice, e $${T}(n) = \\Theta(${tn(f)})$.` }
}

/** Quattro ordini di crescita fra cui scegliere, con gli errori che si fanno più spesso. */
export function scegliClasse(r: Rng, giusta: Cr, vicine: Cr[] = []): { opz: string[]; ok: number } {
  const g = giusta
  const cand: Cr[] = [...vicine]
  if (!g.b) {
    cand.push(g.q ? { ...g, q: g.q - 1 } : { ...g, q: 1 }, cr(Math.floor(g.p) + 1, g.q), cr(Math.max(0, Math.ceil(g.p) - 1), Math.max(1, g.q)), g.p ? cr(Math.ceil(g.p)) : LIN)
  }
  cand.push(LIN, NLN, QUA, LOG, espo(2), cr(3))
  const testi = [th(g)]
  for (const c of cand) if (testi.length < 4 && !testi.includes(th(c)) && (c.p > 0 || c.q > 0 || c.b)) testi.push(th(c))
  const opz = r.shuffle(testi)
  return { opz, ok: opz.indexOf(th(g)) }
}
/** Voci per il menu «costo di tutto il resto», sempre nello stesso ordine e con quella giusta dentro. */
export function resti(...dentro: Cr[]): string[] {
  const tutte = [UNO, LOG, RAD, LIN, NLN, QUA, cr(3), espo(2)]
  for (const c of dentro) if (!tutte.some((x) => piano(x) === piano(c))) tutte.push(c)
  return tutte.sort((a, b) => (a.b ? 1 : 0) - (b.b ? 1 : 0) || a.p - b.p || a.q - b.q).map(piano)
}
