import { hashStr } from '../lib/daily'
import { makeRng } from '../lib/rng'
import type { Rng } from '../lib/types'
import type { Famiglia, ProvaPronta, Scritto, Svolgimento, Tipo } from './tipi'

/** Quante volte una famiglia, o una sua variante, compare nelle prove passate. */
export function uscite(s: Scritto, fam: string, variante?: number): number {
  return s.prove.reduce((t, p) => t + p.schema.filter((x) => (variante === undefined ? x.split(':')[0] === fam : x === `${fam}:${variante}`)).length, 0)
}
/** Le famiglie che escono di più, in modo che i quattro tipi ci siano sempre. */
export function piuUscite(s: Scritto, quante: number): Famiglia[] {
  if (quante >= s.famiglie.length) return s.famiglie
  const ordine = [...s.famiglie].sort((a, b) => uscite(s, b.id) - uscite(s, a.id))
  const prime = s.tipi.map((t) => ordine.find((f) => f.tipo === t.n)!)
  return [...prime, ...ordine.filter((f) => !prime.includes(f))].slice(0, quante)
}
function pesato<T>(r: Rng, cose: T[], peso: (x: T, i: number) => number): number {
  const pesi = cose.map(peso)
  let x = r.next() * pesi.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pesi.length; i++) if ((x -= pesi[i]) < 0) return i
  return cose.length - 1
}

/** Un esercizio è deciso dalla sua famiglia e da un numero, così lo si può ritrovare uguale. */
export interface Scelta {
  fam: Famiglia
  variante: number
  seme: number
  s: Svolgimento
}
export function crea(s: Scritto, fam: Famiglia, seme: number, variante?: number): Scelta {
  const r = makeRng(seme)
  // le varianti già uscite capitano più spesso delle altre
  const v = variante ?? pesato(r, fam.varianti, (_, i) => 1 + 1.5 * uscite(s, fam.id, i))
  const x = fam.varianti[v](r)
  // ogni esercizio vale 8 punti, comunque siano divisi fra i passi
  const tot = x.passi.reduce((t, p) => t + p.punti, 0)
  return { fam, variante: v, seme, s: { ...x, passi: x.passi.map((p) => ({ ...p, punti: (p.punti * 8) / tot })) } }
}
export const famiglia = (s: Scritto, id: string) => s.famiglie.find((f) => f.id === id)
/** Un argomento per quel tipo di esercizio, scelto con la frequenza delle prove vere. */
export function pesca(s: Scritto, tipo: Tipo, r: Rng, evita?: string): Famiglia {
  const f = s.famiglie.filter((x) => x.tipo === tipo && x.id !== evita)
  return f[pesato(r, f, (x) => 0.35 + uscite(s, x.id))]
}
export function componiProva(s: Scritto, seme: number, p?: ProvaPronta): Scelta[] {
  const r = makeRng(seme)
  return ([1, 2, 3, 4] as Tipo[]).map((t, i) => {
    if (!p) return crea(s, pesca(s, t, r), r.int(1, 1e9))
    const [id, v] = p.schema[i].split(':')
    return crea(s, famiglia(s, id)!, r.int(1, 1e9), Number(v))
  })
}
export const semeDi = (p: ProvaPronta) => hashStr(`prova-${p.id}`)
