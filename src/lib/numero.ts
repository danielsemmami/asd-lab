/*
  Legge un numero scritto da una persona. Vanno bene la virgola o il punto,
  il meno lungo, le frazioni come 3/4, le potenze come 10^-3 oppure 2·10^-4,
  la notazione 1.5e-3 e le radici come √2 o 3√5. Se non si capisce dà NaN.
*/
export function leggiNumero(testo: string | number): number {
  if (typeof testo === 'number') return testo
  let s = testo.trim().toLowerCase().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/,/g, '.')
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (x) => '^' + [...x].map((c) => ('⁰¹²³⁴⁵⁶⁷⁸⁹'.includes(c) ? '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c) : '-')).join(''))
  s = s.replace(/[×·x]/g, '*').replace(/sqrt\(?([\d.]+)\)?/g, '√$1').replace(/√\(([\d.]+)\)/g, '√$1').replace(/\*\*/g, '^')
  if (!s || s.length > 40) return NaN
  if (['∞', '+∞', 'inf', 'infinito'].includes(s)) return Infinity
  const segno = s[0] === '-' ? -1 : 1
  if (/^[+-]/.test(s)) s = s.slice(1)
  if (/^\(.*\)$/.test(s)) s = s.slice(1, -1)
  const parti = s.split('/')
  if (parti.length > 2) return NaN
  const v = parti.map(prodotto)
  return segno * (v.length === 2 ? v[0] / v[1] : v[0])
}
function prodotto(s: string): number {
  // 3√5 vale 3·√5
  const f = s.replace(/^\(|\)$/g, '').replace(/([\d.])√/g, '$1*√').split('*')
  return f.reduce((p, x) => p * fattore(x), 1)
}
function fattore(s: string): number {
  let m = /^√(\d+(?:\.\d+)?|\.\d+)$/.exec(s)
  if (m) return Math.sqrt(Number(m[1]))
  m = /^(\d+(?:\.\d+)?)\^\(?(-?\d+)\)?$/.exec(s)
  if (m) return Number(m[1]) ** Number(m[2])
  return /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s) ? Number(s) : NaN
}
