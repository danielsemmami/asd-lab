/*
  Legge una formula scritta a mano ("x^2 - 3 sin(x)") e la calcola insieme alle
  sue derivate. Nessun eval: la stringa diventa un albero, e l'albero si percorre
  con i numeri duali, che si portano dietro la derivata a ogni operazione.
*/
export type Var = 'x' | 'y' | 't'
type Nodo =
  | { k: 'n'; v: number }
  | { k: 'v'; v: Var }
  | { k: 'u'; f: string; a: Nodo }
  | { k: 'b'; f: '+' | '-' | '*' | '/' | '^'; a: Nodo; b: Nodo }

/** Valore e derivate parziali rispetto alle variabili scelte. */
type Duale = { v: number; d: number[] }

const FUNZIONI: Record<string, [(x: number) => number, (x: number) => number]> = {
  sin: [Math.sin, Math.cos],
  cos: [Math.cos, (x) => -Math.sin(x)],
  tan: [Math.tan, (x) => 1 / Math.cos(x) ** 2],
  exp: [Math.exp, Math.exp],
  ln: [Math.log, (x) => 1 / x],
  sqrt: [Math.sqrt, (x) => 0.5 / Math.sqrt(x)],
  abs: [Math.abs, (x) => Math.sign(x)],
  atan: [Math.atan, (x) => 1 / (1 + x * x)],
  '-': [(x) => -x, () => -1],
}
const ALTRI: Record<string, string> = { sen: 'sin', log: 'ln', radice: 'sqrt', arctan: 'atan', tg: 'tan' }
const LUNGO = 120

export class ErroreFormula extends Error {}

type Pezzo = { t: 'n'; v: number } | { t: 'p'; v: string } | { t: 's'; v: string }
function pezzi(s: string): Pezzo[] {
  const out: Pezzo[] = []
  const x = s.toLowerCase().replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/\*\*/g, '^').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt').replace(/π/g, 'pi')
  let i = 0
  while (i < x.length) {
    const c = x[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    const num = /^\d+(?:[.,]\d+)?|^[.,]\d+/.exec(x.slice(i))
    if (num) {
      out.push({ t: 'n', v: Number(num[0].replace(',', '.')) })
      i += num[0].length
      continue
    }
    const par = /^[a-z]+/.exec(x.slice(i))
    if (par) {
      out.push({ t: 'p', v: par[0] })
      i += par[0].length
      continue
    }
    if ('+-*/^()|'.includes(c)) {
      out.push({ t: 's', v: c })
      i++
      continue
    }
    throw new ErroreFormula(`Il simbolo ${c} non lo conosco.`)
  }
  return out
}

/** Spezza una parola come "xsin" o "xy" nelle parti che si conoscono. */
function spezza(p: string, vars: Var[]): string[] {
  const note = [...Object.keys(FUNZIONI).filter((f) => f !== '-'), ...Object.keys(ALTRI), 'pi', 'e', ...vars].sort((a, b) => b.length - a.length)
  const out: string[] = []
  let r = p
  while (r) {
    const m = note.find((n) => r.startsWith(n))
    if (!m) throw new ErroreFormula(`${p} non lo conosco. Puoi usare ${vars.join(', ')} e le funzioni sin, cos, tan, exp, ln, sqrt, abs.`)
    out.push(ALTRI[m] ?? m)
    r = r.slice(m.length)
  }
  return out
}

function leggi(s: string, vars: Var[]): Nodo {
  if (s.length > LUNGO) throw new ErroreFormula(`La formula è troppo lunga, fermati a ${LUNGO} caratteri.`)
  const p: Pezzo[] = pezzi(s).flatMap((q) => (q.t === 'p' ? spezza(q.v, vars).map((v): Pezzo => ({ t: 'p', v })) : [q]))
  if (!p.length) throw new ErroreFormula('Scrivi una formula, per esempio x^2 - 2.')
  let i = 0
  const vede = (v: string) => p[i]?.t === 's' && p[i].v === v
  const prende = (v: string) => {
    if (!vede(v)) throw new ErroreFormula(v === ')' ? 'Manca una parentesi chiusa.' : v === '|' ? 'Manca la seconda barra del valore assoluto.' : `Qui serve ${v}.`)
    i++
  }
  const inizia = () => !!p[i] && (p[i].t !== 's' || p[i].v === '(')
  // le barre del valore assoluto si aprono solo dove può cominciare un termine
  let barre = 0
  function somma(): Nodo {
    let a = prodotto()
    while (vede('+') || vede('-')) {
      const f = p[i++].v as '+' | '-'
      a = { k: 'b', f, a, b: prodotto() }
    }
    return a
  }
  function prodotto(): Nodo {
    let a = segno()
    for (;;) {
      if (vede('*') || vede('/')) {
        const f = p[i++].v as '*' | '/'
        a = { k: 'b', f, a, b: segno() }
      } else if (inizia() || (vede('|') && barre === 0)) a = { k: 'b', f: '*', a, b: potenza() } // 2x, 3sin(x), x(x+1)
      else return a
    }
  }
  function segno(): Nodo {
    if (vede('-')) {
      i++
      return { k: 'u', f: '-', a: segno() }
    }
    if (vede('+')) {
      i++
      return segno()
    }
    return potenza()
  }
  function potenza(): Nodo {
    const a = base()
    if (!vede('^')) return a
    i++
    return { k: 'b', f: '^', a, b: segno() } // 2^3^2 = 2^(3^2)
  }
  function base(): Nodo {
    const q = p[i]
    if (!q) throw new ErroreFormula('La formula finisce a metà.')
    if (q.t === 'n') {
      i++
      return { k: 'n', v: q.v }
    }
    if (vede('(')) {
      i++
      const fuori = barre
      barre = 0
      const a = somma()
      barre = fuori
      prende(')')
      return a
    }
    if (vede('|')) {
      i++
      barre++
      const a = somma()
      barre--
      prende('|')
      return { k: 'u', f: 'abs', a }
    }
    if (q.t === 'p') {
      i++
      if (q.v === 'pi') return { k: 'n', v: Math.PI }
      if (q.v === 'e') return { k: 'n', v: Math.E }
      if ((vars as string[]).includes(q.v)) return { k: 'v', v: q.v as Var }
      // sin(x), ma anche sin x e sin^2(x)
      let esp: Nodo | null = null
      if (vede('^')) {
        i++
        esp = base()
      }
      if (!vede('(') && !inizia()) throw new ErroreFormula(`Dopo ${q.v} metti l’argomento tra parentesi, per esempio ${q.v}(x).`)
      const f: Nodo = { k: 'u', f: q.v, a: vede('(') ? base() : potenza() }
      return esp ? { k: 'b', f: '^', a: f, b: esp } : f
    }
    throw new ErroreFormula(q.v === ')' ? 'C’è una parentesi chiusa di troppo.' : `Prima di ${q.v} manca qualcosa.`)
  }
  const a = somma()
  if (i < p.length) throw new ErroreFormula(vede(')') ? 'C’è una parentesi chiusa di troppo.' : 'Non riesco a leggere la fine della formula.')
  return a
}

function calcola(n: Nodo, x: Record<string, Duale>, zero: number[]): Duale {
  if (n.k === 'n') return { v: n.v, d: zero }
  if (n.k === 'v') return x[n.v]
  if (n.k === 'u') {
    const a = calcola(n.a, x, zero)
    const [f, g] = FUNZIONI[n.f]
    const k = g(a.v)
    return { v: f(a.v), d: a.d.map((q) => (q === 0 ? 0 : k * q)) }
  }
  const a = calcola(n.a, x, zero)
  const b = calcola(n.b, x, zero)
  if (n.f === '+') return { v: a.v + b.v, d: a.d.map((q, i) => q + b.d[i]) }
  if (n.f === '-') return { v: a.v - b.v, d: a.d.map((q, i) => q - b.d[i]) }
  if (n.f === '*') return { v: a.v * b.v, d: a.d.map((q, i) => q * b.v + a.v * b.d[i]) }
  if (n.f === '/') return { v: a.v / b.v, d: a.d.map((q, i) => (q * b.v - a.v * b.d[i]) / (b.v * b.v)) }
  const v = a.v ** b.v
  return {
    v,
    d: a.d.map((q, i) => {
      const s = q === 0 ? 0 : b.v * a.v ** (b.v - 1) * q
      return b.d[i] === 0 ? s : s + v * Math.log(a.v) * b.d[i]
    }),
  }
}

/** Tiene t cifre decimali significative, buttando via le altre oppure arrotondando. */
export function cifreT(v: number, t: number, tronca = true): number {
  if (!Number.isFinite(v) || v === 0) return v
  if (!tronca) return Number(v.toPrecision(t))
  const [m, e] = v.toExponential(11).split('e') // 12 cifre bastano a togliere le briciole del binario
  return Number(`${m.slice(0, (v < 0 ? 2 : 1) + (t > 1 ? t : 0))}e${e}`)
}
/** Lo stesso conto fatto da una macchina con t cifre: ogni operazione viene tagliata prima di passare alla successiva. */
function macchina(n: Nodo, x: Record<string, number>, fl: (v: number) => number): number {
  if (n.k === 'n') return fl(n.v)
  if (n.k === 'v') return fl(x[n.v])
  if (n.k === 'u') return n.f === '-' ? -macchina(n.a, x, fl) : fl(FUNZIONI[n.f][0](macchina(n.a, x, fl)))
  const [a, b] = [macchina(n.a, x, fl), macchina(n.b, x, fl)]
  return fl(n.f === '+' ? a + b : n.f === '-' ? a - b : n.f === '*' ? a * b : n.f === '/' ? a / b : a ** b)
}

const NOMI: Record<string, string> = { ln: '\\ln', sin: '\\sin', cos: '\\cos', tan: '\\tan', atan: '\\arctan', exp: '\\exp' }
/** Forza dei legami: 1 somma, 2 prodotto, 3 segno, 4 potenza, 5 atomo. */
function scrivi(n: Nodo): [string, number] {
  const tonde = (t: string) => (/\\frac|\\sqrt/.test(t) ? `\\mathopen{}\\left(${t}\\right)` : `(${t})`)
  const par = ([t, f]: [string, number], min: number) => (f < min ? tonde(t) : t)
  if (n.k === 'n') return [n.v === Math.PI ? '\\pi' : n.v === Math.E ? 'e' : String(n.v), 5]
  if (n.k === 'v') return [n.v, 5]
  if (n.k === 'u') {
    const a = scrivi(n.a)
    if (n.f === '-') return [`-${par(a, 2)}`, 1.5]
    if (n.f === 'abs') return [`\\left|${a[0]}\\right|`, 5]
    if (n.f === 'sqrt') return [`\\sqrt{${a[0]}}`, 5]
    if (n.f === 'exp') return [`e^{${a[0]}}`, 4]
    return [`${NOMI[n.f]}${tonde(a[0])}`, 5]
  }
  const [a, b] = [scrivi(n.a), scrivi(n.b)]
  if (n.f === '+') return [`${a[0]} + ${b[1] === 1.5 ? tonde(b[0]) : b[0]}`, 1]
  if (n.f === '-') return [`${a[0]} - ${par(b, 2)}`, 1]
  if (n.f === '/') return [`\\frac{${a[0]}}{${b[0]}}`, 5]
  if (n.f === '^') return [`${par(a, 5)}^{${b[0]}}`, 4]
  // il meno davanti al primo fattore non ha bisogno di parentesi
  const [s, d] = [par(a, 1.5), par(b, 2)]
  return [/^\d/.test(d) ? `${s} \\cdot ${d}` : /\d$/.test(s) || /^[(\\]/.test(d) ? `${s}${d}` : `${s}\\,${d}`, a[1] === 1.5 ? 1.5 : 2]
}

export interface Formula {
  tex: string
  /** f(x), f(x, y)… nell'ordine delle variabili chieste */
  f: (...x: number[]) => number
  /** derivate parziali nello stesso ordine */
  d: (...x: number[]) => number[]
  /** il valore che trova una macchina con t cifre decimali */
  conT: (t: number, tronca?: boolean) => (...x: number[]) => number
}
/** Legge una formula nelle variabili indicate, oppure lancia un ErroreFormula con una frase che dice cosa non va. */
export function formula(s: string, vars: Var[] = ['x']): Formula {
  const n = leggi(s, vars)
  const zero = vars.map(() => 0)
  const uno = vars.map((_, i) => vars.map((_, j) => (i === j ? 1 : 0)))
  const conta = (x: number[]) => calcola(n, Object.fromEntries(vars.map((v, i) => [v, { v: x[i], d: uno[i] }])), zero)
  return {
    tex: scrivi(n)[0],
    f: (...x) => conta(x).v,
    d: (...x) => conta(x).d,
    conT: (t, tronca = true) => (...x) => macchina(n, Object.fromEntries(vars.map((v, i) => [v, x[i]])), (v) => cifreT(v, t, tronca)),
  }
}
/** Come `formula`, ma senza eccezioni. */
export function provaFormula(s: string, vars: Var[] = ['x']): { ok: Formula; errore: null } | { ok: null; errore: string } {
  try {
    return { ok: formula(s, vars), errore: null }
  } catch (e) {
    if (e instanceof ErroreFormula) return { ok: null, errore: e.message }
    throw e
  }
}
