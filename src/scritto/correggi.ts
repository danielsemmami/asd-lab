import { leggiNumero } from '../lib/numero'
import type { Esito, Nodo, Passo, Risposta } from './tipi'

/** Lo stesso valore scritto in modi diversi. */
export function norma(x: string | number | undefined): string {
  const s = String(x ?? '').trim().toLowerCase().replace(/−/g, '-').replace(/\s+/g, ' ')
  if (['', '/', '-', 'nil', 'null', 'vuoto', 'vuota'].includes(s)) return ''
  if (['∞', '+∞', 'inf', '+inf', 'infinito', 'i', 'oo'].includes(s)) return '∞'
  if (['-∞', '-inf', '-infinito', '-oo'].includes(s)) return '-∞'
  if (['d', 'del', 'deleted', 'canc'].includes(s)) return 'D'
  if (['true', 'vero', 't', 'v', 'sì', 'si'].includes(s)) return 'V'
  if (['false', 'falso', 'f', 'no'].includes(s)) return 'F'
  const n = leggiNumero(s)
  if (/^[+-]?[\d.,/ ]+$/.test(s) && Number.isFinite(n)) return String(Math.round(n * 1e6) / 1e6)
  return s
}
export const spezza = (s: string) => s.replace(/[[\]{}()]/g, ' ').split(/[,;\s]+|→|->/).map((x) => x.trim()).filter(Boolean)

export const pre = (n?: Nodo): (number | string)[] => (n ? [n.k, ...pre(n.s), ...pre(n.d)] : [])
export const post = (n?: Nodo): (number | string)[] => (n ? [...post(n.s), ...post(n.d), n.k] : [])
export const inord = (n?: Nodo): (number | string)[] => (n ? [...inord(n.s), n.k, ...inord(n.d)] : [])
export const uguali = (a?: Nodo, b?: Nodo): boolean => (!a || !b ? !a && !b : String(a.k) === String(b.k) && uguali(a.s, b.s) && uguali(a.d, b.d))
/** Le chiavi uguali possono stare da tutte e due le parti, come negli esercizi con doppioni. */
export function diRicerca(n?: Nodo, min = -Infinity, max = Infinity): boolean {
  return !n || (Number(n.k) >= min && Number(n.k) <= max && diRicerca(n.s, min, Number(n.k)) && diRicerca(n.d, Number(n.k), max))
}

export function vuota(p: Passo, r: Risposta): boolean {
  // un albero dato in partenza conta come risposta anche se non lo si tocca: può essere già a posto
  if (p.k === 'albero') return !p.parti && !r
  if (r === null || r === undefined) return true
  if (typeof r === 'string') return !r.trim()
  return Array.isArray(r) && r.flat().every((x) => !x)
}

const quasi = (giuste: number, tot: number) => (tot ? Math.max(0, giuste) / tot : 1)

export function correggi(p: Passo, r: Risposta): Esito {
  switch (p.k) {
    case 'scelta':
      return { quota: typeof r === 'string' && r !== '' && Number(r) === p.ok ? 1 : 0 }
    case 'molte': {
      const scelte = (Array.isArray(r) ? (r as string[]) : []).map(Number)
      const bene = scelte.filter((x) => p.ok.includes(x)).length
      return { quota: quasi(bene - (scelte.length - bene), p.ok.length), segni: p.opz.map((_, i) => scelte.includes(i) === p.ok.includes(i)) }
    }
    case 'numero':
      return { quota: norma(r as string) === norma(p.ok === Infinity ? '∞' : p.ok) ? 1 : 0 }
    case 'fila': {
      const a = spezza(String(r ?? '')).map(norma)
      const b = p.ok.map(norma)
      if (p.insieme) {
        const resto = [...b]
        const bene = a.filter((x) => resto.includes(x) && resto.splice(resto.indexOf(x), 1)).length
        return { quota: quasi(bene - (a.length - bene), b.length) }
      }
      const bene = a.filter((x, i) => x === b[i]).length
      const q = a.length === b.length ? bene / b.length : 0
      return { quota: q === 1 ? 1 : q >= 0.5 ? q / 2 : 0 }
    }
    case 'celle': {
      const m = Array.isArray(r) ? (r as string[][]) : []
      let bene = 0
      let tot = 0
      const segni = p.righe.map((riga, i) =>
        riga.ok.map((ok, j) => {
          if (riga.dati?.[j]) return null
          const [dato, giusto] = p.allaLettera ? [(m[i]?.[j] ?? '').trim(), ok] : [norma(m[i]?.[j]), norma(ok)]
          if (!giusto && !dato) return null
          tot++
          if (dato === giusto) bene++
          return dato === giusto
        }),
      )
      return { quota: quasi(bene, tot), segni }
    }
    case 'liste': {
      const m = Array.isArray(r) ? (r as string[]) : []
      let bene = 0
      let tot = 0
      const segni = p.ok.map((ok, i) => {
        const dato = spezza(m[i] ?? '').map(norma).join()
        const giusto = ok.map(norma).join()
        if (!dato && !giusto) return true
        tot++
        if (dato === giusto) bene++
        return dato === giusto
      })
      return { quota: quasi(bene, tot), segni }
    }
    case 'albero': {
      const a = (r === undefined ? p.parti : (r ?? undefined)) as Nodo | undefined // non toccato: vale l'albero di partenza
      if (p.visite) return { quota: a && pre(a).join() === p.visite.pre.join() && post(a).join() === p.visite.post.join() && (!p.ricerca || diRicerca(a)) ? 1 : 0 }
      return { quota: uguali(a, p.ok) ? 1 : 0 }
    }
    case 'codice': {
      const a = Array.isArray(r) ? (r as string[]) : []
      const segni = p.buchi.map((b, i) => (a[i] ?? '') !== '' && Number(a[i]) === b.ok)
      return { quota: quasi(segni.filter(Boolean).length, segni.length), segni }
    }
    case 'ricorrenza': {
      const a = Array.isArray(r) ? (r as string[]) : []
      const segni = p.ok.map((x, i) => norma(a[i]) === norma(x))
      return { quota: quasi(segni.filter(Boolean).length, 3), segni }
    }
  }
}

/** Punti da 0 a 8, arrotondati al mezzo punto. */
export const inOttavi = (presi: number, tot: number) => Math.round((presi / tot) * 16) / 2
export const punti = (x: number) => String(x).replace('.', ',')
