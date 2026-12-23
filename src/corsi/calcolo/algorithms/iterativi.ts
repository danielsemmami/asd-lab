import type { Algorithm, Frame, PlotView } from '../../../lib/types'
import { frazione } from '../num/frazioni'
import { armijo as cerca, gradiente } from '../num/ottimo'
import { cifra, formula, pila, quanto, scegli, segnato } from './base'

type P = [number, number]
const fr = frazione
const stretto = (a: number, b: number, k = 0.12): P => [a - (b - a) * k, b + (b - a) * k]
/** Il rettangolo che contiene un pezzo di curva, con un po' di margine. */
function finestra(f: (x: number) => number, x: P, zero = true): P {
  const v = Array.from({ length: 80 }, (_, i) => f(x[0] + ((x[1] - x[0]) * i) / 79)).filter(Number.isFinite)
  if (zero) v.push(0)
  const [a, b] = [Math.min(...v), Math.max(...v)]
  return a === b ? [a - 1, b + 1] : stretto(a, b, 0.14)
}

/* ------------------------------------------------- bisezione */
const FB = [
  { id: 'q', tex: 'x^2 - 2', f: (x: number) => x * x - 2, a: 0, b: 2 },
  { id: 'c', tex: 'x^3 - x - 1', f: (x: number) => x ** 3 - x - 1, a: 1, b: 2 },
  { id: 'cos', tex: '\\cos x - x', f: (x: number) => Math.cos(x) - x, a: 0, b: 1.5 },
  { id: 'e', tex: 'e^x - 3', f: (x: number) => Math.exp(x) - 3, a: 0, b: 2 },
  { id: 'k', tex: 'x^3 + 4x^2 - 10', f: (x: number) => x ** 3 + 4 * x * x - 10, a: 1, b: 2 },
  { id: 'd', tex: '(x - 1)^2', f: (x: number) => (x - 1) ** 2, a: 0, b: 3 },
]
const opzioni = (l: { id: string; tex: string }[], pre = '') => l.map((x) => ({ value: x.id, label: `$${pre}${x.tex}$` }))
export const bisezione: Algorithm = {
  id: 'bisezione',
  name: 'Bisezione',
  chapter: 10,
  important: true,
  blurb: 'Si dimezza l’intervallo e si tiene la metà in cui la funzione cambia segno. Lenta, e quando parte arriva sempre.',
  pseudo: [
    'def bisezione(f, a, b, tol):',
    '    while (b - a) / 2 > tol:',
    '        c = a + (b - a) / 2',
    '        if f(c) == 0:',
    '            return c',
    '        if f(a) * f(c) < 0:',
    '            b = c',
    '        else:',
    '            a = c',
    '    return a + (b - a) / 2',
  ],
  fields: [
    { key: 'f', label: 'La funzione $f$', type: 'select', options: opzioni(FB) },
    { key: 'a', label: 'Estremo $a$', type: 'number', min: -2, max: 3, passo: 0.25 },
    { key: 'b', label: 'Estremo $b$', type: 'number', min: -2, max: 4, passo: 0.25 },
    { key: 'n', label: 'Quante volte si dimezza', type: 'number', min: 3, max: 10 },
  ],
  defaults: { f: 'q', a: 0, b: 2, n: 6 },
  random: (r) => {
    const s = r.pick(FB.slice(0, 5))
    return { f: s.id, a: s.a, b: s.b, n: r.int(4, 6) }
  },
  run: ({ f: id, a: a0, b: b0, n }) => {
    const s = FB.find((x) => x.id === id) ?? FB[0]
    const f = s.f
    let [a, b] = [Math.min(Number(a0), Number(b0)), Math.max(Number(a0), Number(b0))]
    if (a === b) b = a + 1
    const [A, B] = [a, b]
    const storia: P[] = [[a, b]]
    const scena = (altro: Partial<PlotView> = {}): PlotView => {
      // quando l'intervallo diventa piccolo ci si avvicina
      let g = 0
      while (g < storia.length - 1 && (b - a) / (storia[g][1] - storia[g][0]) < 0.12) g++
      const x = stretto(...storia[Math.max(0, g)], 0.18)
      const visti = storia.slice(g).slice(-6)
      return {
        kind: 'plot',
        x,
        y: finestra(f, x),
        curve: [{ f }],
        fasce: visti.map(([p, q], k) => ({ da: p, a: q, tinta: k === visti.length - 1 ? 'b' : 'grigio', livello: visti.length - 1 - k })),
        punti: [
          { x: a, y: f(a), tinta: 'ink', tex: 'a', lato: f(a) < 0 ? 'giu' : 'su' },
          { x: b, y: f(b), tinta: 'ink', tex: 'b', lato: f(b) < 0 ? 'giu' : 'su' },
        ],
        descr: `Grafico della funzione con l’intervallo da ${cifra(a)} a ${cifra(b)}`,
        ...altro,
      }
    }
    const segno = (v: number) => (v > 0 ? 'positivo' : v < 0 ? 'negativo' : 'zero')
    const [fa0, fb0] = [f(a), f(b)]
    const frames: Frame[] = [{
      view: scena(),
      line: 1,
      msg: `Si parte da $[${cifra(a)}, ${cifra(b)}]$. In $a$ la funzione è ${segno(fa0)}, in $b$ è ${segno(fb0)}.`,
      ask: scegli('Si può partire con la bisezione?', fa0 * fb0 < 0 ? ['Sì, $f$ è continua e cambia segno', 'No, serve anche la derivata', 'No, $f$ deve essere crescente'] : ['No, $f$ non cambia segno agli estremi', 'Sì, basta che $f$ sia continua', 'Sì, basta che la radice esista'], id.length + n, 'Le ipotesi sono due, $f$ continua e $f(a)f(b) < 0$.'),
    }]
    if (fa0 * fb0 >= 0) {
      frames.push({ view: scena(), line: 1, msg: fa0 * fb0 === 0 ? 'Uno dei due estremi è già una radice, quindi non c’è niente da cercare.' : `Agli estremi il segno è lo stesso e il teorema degli zeri non dice niente. ${id === 'd' ? 'La radice $1$ c’è, ma è doppia. La funzione tocca l’asse senza attraversarlo e la bisezione non la vedrà mai.' : 'Cambia l’intervallo e riprova.'}` })
      return frames
    }
    for (let k = 1; k <= Number(n); k++) {
      const c = a + (b - a) / 2
      const fc = f(c)
      const punti = [...scena().punti!, { x: c, y: fc, tinta: 'b' as const, tex: 'c', lato: fc < 0 ? ('giu' as const) : ('su' as const), r: 7 }]
      frames.push({
        view: scena({ punti, seg: [{ da: [c, 0], a: [c, fc], tinta: 'b', tratti: true }] }),
        line: 3,
        msg: `Passo ${k}. Il punto medio è $c = ${cifra(c, 6)}$ e lì $f(c) = ${cifra(fc, 4)}$, ${segno(fc)}.`,
        vars: { a: cifra(a, 6), b: cifra(b, 6), c: cifra(c, 6) },
        ask: Math.abs(fc) > 1e-12 && k <= 4 ? scegli(`In $a$ la funzione è ${segno(f(a))}, in $c$ è ${segno(fc)}. Quale metà si tiene?`, f(a) * fc < 0 ? ['Quella da $a$ a $c$', 'Quella da $c$ a $b$'] : ['Quella da $c$ a $b$', 'Quella da $a$ a $c$'], k + Math.round(b * 4), 'La radice sta dove il segno cambia.') : undefined,
      })
      if (Math.abs(fc) < 1e-14) {
        frames.push({ view: scena({ punti: [{ x: c, y: 0, tinta: 'ok', tex: 'x^*', r: 8 }] }), line: 5, msg: `$f(c)$ vale proprio zero, quindi $c = ${cifra(c, 6)}$ è la radice. Capita di rado.` })
        return frames
      }
      const sx = f(a) * fc < 0
      if (sx) b = c
      else a = c
      storia.push([a, b])
      frames.push({ view: scena(), line: sx ? 7 : 9, msg: `Il segno cambia ${sx ? 'a sinistra' : 'a destra'}. Il nuovo intervallo è $[${cifra(a, 6)}, ${cifra(b, 6)}]$, lungo la metà di prima.`, vars: { a: cifra(a, 6), b: cifra(b, 6) } })
    }
    const c = a + (b - a) / 2
    frames[frames.length - 1].ask = quanto(`Dopo ${n} dimezzamenti quanto è lungo l’intervallo? Bastano quattro decimali.`, (B - A) / 2 ** n, `All’inizio era lungo $${fr(B - A)}$ e ogni volta si dimezza. $${fr(B - A)} / 2^{${n}}$.`, 6e-5)
    frames.push({ view: scena({ punti: [{ x: c, y: f(c), tinta: 'ok', tex: '\\hat x', r: 8 }] }), line: 10, msg: `Ci si ferma con $\\hat x = ${cifra(c, 6)}$. L’errore è di sicuro al più $${cifra((b - a) / 2, 6)}$, la metà dell’ultimo intervallo.`, vars: { x: cifra(c, 6) } })
    return frames
  },
  explain: `## Le due ipotesi

$f$ continua su $[a, b]$ e $f(a)f(b) < 0$. Bastano per avere almeno una radice nell’intervallo, e a ogni passo si tiene la metà in cui queste ipotesi valgono ancora.

## L’errore si conosce prima di cominciare

$$|x_k - x^*| \\le \\frac{b - a}{2^k} \\qquad k > \\log_2\\frac{b-a}{\\delta}$$

Servono circa tre passi e mezzo per ogni cifra decimale in più. L’ordine è 1, con costante $\\frac12$.

## Che cosa non sa fare

- Le radici di molteplicità **pari** non cambiano il segno, quindi non le trova.
- Non guarda i valori di $f$, solo i segni. Per questo è affidabile e per questo è lenta.
- Se nell’intervallo ci sono tre radici ne trova una, e non si sceglie quale.

## Un dettaglio nel codice

Si scrive ~a + (b - a) / 2~ e non ~(a + b) / 2~. In aritmetica finita la somma $a + b$ può essere tagliata e il punto medio può finire fuori dall’intervallo.`,
  costs: [{ op: 'A ogni passo', worst: 'una $f$', note: 'il valore in $a$ si conserva' }, { op: 'Passi per un errore $\\delta$', worst: '$\\log_2\\frac{b-a}{\\delta}$' }],
}

/* ------------------------------------------------- punto fisso */
const GF = [
  { id: 'cos', tex: '\\cos x', g: Math.cos, d: (x: number) => -Math.sin(x), x: [0, 1.5] as P, x0: 0.2, p: 0.7390851332151607 },
  { id: 'x3', tex: '\\frac{x^3 + 1}{4}', g: (x: number) => (x ** 3 + 1) / 4, d: (x: number) => (3 * x * x) / 4, x: [-0.2, 1.4] as P, x0: 0.9, p: 0.2541016883650524 },
  { id: 'x2', tex: '\\frac{x^2 + 1}{3}', g: (x: number) => (x * x + 1) / 3, d: (x: number) => (2 * x) / 3, x: [-0.2, 1.4] as P, x0: 1, p: (3 - Math.sqrt(5)) / 2 },
  { id: 'rad', tex: '\\sqrt{\\frac{10}{x + 4}}', g: (x: number) => Math.sqrt(10 / (x + 4)), d: (x: number) => -0.5 * Math.sqrt(10) * (x + 4) ** -1.5, x: [0.8, 2] as P, x0: 1.9, p: 1.3652300134140969 },
  { id: 'via', tex: '1.6x - 0.6', g: (x: number) => 1.6 * x - 0.6, d: () => 1.6, x: [0, 3] as P, x0: 1.1, p: 1 },
  { id: 'osc', tex: '2.4 - 1.4x', g: (x: number) => 2.4 - 1.4 * x, d: () => -1.4, x: [-0.6, 2.6] as P, x0: 0.8, p: 1 },
]
export const puntoFisso: Algorithm = {
  id: 'punto-fisso',
  name: 'Punto fisso',
  chapter: 10,
  important: true,
  blurb: 'Si dà a g il suo stesso risultato, ancora e ancora. Se la pendenza vicino al punto fisso è minore di 1 si arriva.',
  pseudo: [
    'def punto_fisso(g, x, tol, massimo):',
    '    for k in range(massimo):',
    '        nuovo = g(x)',
    '        if abs(nuovo - x) <= tol:',
    '            return nuovo',
    '        x = nuovo',
    '    return x',
  ],
  fields: [
    { key: 'g', label: 'La funzione $g$', type: 'select', options: opzioni(GF) },
    { key: 'x0', label: 'Punto iniziale $x_0$', type: 'number', min: -0.5, max: 3, passo: 0.05 },
    { key: 'n', label: 'Quanti passi', type: 'number', min: 2, max: 9 },
  ],
  defaults: { g: 'cos', x0: 0.2, n: 6 },
  random: (r) => {
    const s = r.pick(GF)
    return { g: s.id, x0: s.x0, n: r.int(4, 6) }
  },
  run: ({ g: id, x0, n }) => {
    const s = GF.find((x) => x.id === id) ?? GF[0]
    const xs = [Number(x0)]
    for (let k = 0; k < Number(n) && Math.abs(xs[k]) < 60; k++) xs.push(s.g(xs[k]))
    const pt: P[] = [[xs[0], 0]]
    const lim = (k: number): P => {
      const v = xs.slice(0, k + 2).filter((x) => Math.abs(x) < 60)
      return [Math.min(s.x[0], ...v.map((x) => x - 0.1)), Math.max(s.x[1], ...v.map((x) => x + 0.1))]
    }
    const scena = (k: number, su: boolean): PlotView => {
      const x = lim(k)
      const strada: P[] = [[xs[0], x[0]]]
      for (let i = 0; i < k; i++) strada.push([xs[i], xs[i + 1]], [xs[i + 1], xs[i + 1]])
      if (su) strada.push([xs[k], xs[k + 1]])
      const q = strada[strada.length - 1]
      return {
        kind: 'plot',
        x,
        y: x,
        forma: 0.72,
        curve: [{ f: s.g }, { f: (v) => v, tinta: 'grigio', tratti: true }],
        seg: strada.slice(1).map((v, i) => ({ da: strada[i], a: v, tinta: 'b' as const, spesso: 2.2 })),
        punti: [{ x: q[0], y: q[1], tinta: 'b', r: 6 }, { x: xs[0], y: x[0], tinta: 'ink', tex: 'x_0', lato: 'su', r: 5 }],
        descr: `La curva g, la bisettrice e la strada percorsa in ${k} passi`,
      }
    }
    void pt
    const frames: Frame[] = [{ view: scena(0, false), line: 1, msg: `La curva è $g(x) = ${s.tex}$, la linea tratteggiata è $y = x$. Dove si incontrano c’è il punto fisso. Si parte da $x_0 = ${cifra(xs[0])}$.`, vars: { x: cifra(xs[0]) } }]
    for (let k = 0; k < xs.length - 1; k++) {
      frames[frames.length - 1].ask = k < 2 && Math.abs(xs[k + 1]) < 60 ? quanto(`Quanto vale $x_{${k + 1}} = g(${cifra(xs[k])})$? Due decimali bastano${id === 'cos' ? ', con la calcolatrice in radianti' : ''}.`, xs[k + 1], `Si mette $${cifra(xs[k])}$ al posto di $x$ in $${s.tex}$.`, 0.0101) : frames[frames.length - 1].ask
      frames.push({ view: scena(k, true), line: 3, msg: `In verticale fino alla curva, $x_{${k + 1}} = g(${cifra(xs[k])}) = ${cifra(xs[k + 1])}$.`, vars: { x: cifra(xs[k]), nuovo: cifra(xs[k + 1]), k } })
      frames.push({ view: scena(k + 1, false), line: 6, msg: `In orizzontale fino alla bisettrice. Il risultato diventa il nuovo punto di partenza.`, vars: { x: cifra(xs[k + 1]), k } })
    }
    const d = s.d(s.p)
    const via = Math.abs(d) >= 1
    frames[frames.length - 1].ask = scegli(`Vicino al punto fisso $g' \\approx ${cifra(d, 2)}$. Che cosa fanno gli iterati?`, via ? ['Si allontanano', 'Si avvicinano sempre dallo stesso lato', 'Si avvicinano saltando di qua e di là'] : d < 0 ? ['Si avvicinano saltando di qua e di là', 'Si avvicinano sempre dallo stesso lato', 'Si allontanano'] : ['Si avvicinano sempre dallo stesso lato', 'Si avvicinano saltando di qua e di là', 'Si allontanano'], n + id.length, 'Il modulo dice se ci si avvicina, il segno dice da che lato.')
    frames.push({ view: scena(xs.length - 1, false), line: 7, msg: via ? `Il punto fisso $${cifra(s.p)}$ esiste, ma $|g'| > 1$ e ogni passo allontana. La stessa equazione va riscritta con un’altra $g$.` : `Dopo ${xs.length - 1} passi $x = ${cifra(xs[xs.length - 1], 6)}$, il valore vero è $${cifra(s.p, 6)}$. L’errore si moltiplica ogni volta per circa $${cifra(Math.abs(d), 2)}$.`, vars: { x: cifra(xs[xs.length - 1], 6) } })
    return frames
  },
  explain: `## Che cosa si cerca

Un numero che $g$ lascia fermo, $x^* = g(x^*)$. Sul grafico è l’incrocio fra la curva e la bisettrice.

## Quando si arriva

**Banach.** Se $g$ manda $[a, b]$ dentro $[a, b]$ **e** $|g'(x)| \\le L < 1$ in tutto l’intervallo, allora il punto fisso esiste, è unico e si raggiunge da qualunque $x_0$ di $[a, b]$. Servono tutte e due le ipotesi.

Se si conosce solo $|g'(x^*)| < 1$ si arriva partendo **abbastanza vicino**.

## Che cosa si vede dal disegno

- $0 < g' < 1$, una scala che sale sempre dallo stesso lato.
- $-1 < g' < 0$, una spirale che si stringe.
- $|g'| > 1$, si esce dal disegno.
- $g'(x^*) = 0$, convergenza almeno quadratica. È il caso di Newton.`,
  costs: [{ op: 'A ogni passo', worst: 'una $g$' }, { op: 'Errore dopo $k$ passi', worst: '$\\le \\tfrac{L^k}{1 - L}|x_1 - x_0|$' }],
}

/* ------------------------------------------------- Newton */
const NF = [
  { id: 'q', tex: 'x^2 - 2', dt: '2x', f: (x: number) => x * x - 2, d: (x: number) => 2 * x, x: [-2.6, 3] as P, x0: 1, z: Math.SQRT2 },
  { id: 'c', tex: 'x^3 - x - 1', dt: '3x^2 - 1', f: (x: number) => x ** 3 - x - 1, d: (x: number) => 3 * x * x - 1, x: [-1.4, 2.2] as P, x0: 1, z: 1.324717957244746 },
  { id: 'cos', tex: '\\cos x - x', dt: '-\\sin x - 1', f: (x: number) => Math.cos(x) - x, d: (x: number) => -Math.sin(x) - 1, x: [-1, 2.4] as P, x0: 0.2, z: 0.7390851332151607 },
  { id: 'e', tex: 'e^x - 3', dt: 'e^x', f: (x: number) => Math.exp(x) - 3, d: Math.exp, x: [-1, 2.6] as P, x0: 2, z: Math.log(3) },
  { id: 'd', tex: '(x - 1)^2', dt: '2(x - 1)', f: (x: number) => (x - 1) ** 2, d: (x: number) => 2 * (x - 1), x: [-0.6, 3.2] as P, x0: 3, z: 1 },
]
export const newtonAlgo: Algorithm = {
  id: 'newton',
  name: 'Metodo di Newton',
  chapter: 10,
  important: true,
  blurb: 'Si segue la tangente fino all’asse e si ricomincia da lì. Vicino alla radice le cifre giuste raddoppiano a ogni passo.',
  pseudo: [
    'def newton(f, df, x, tol, massimo):',
    '    for k in range(massimo):',
    '        d = df(x)',
    '        if d == 0:',
    '            raise ValueError("tangente orizzontale")',
    '        nuovo = x - f(x) / d',
    '        if abs(nuovo - x) <= tol:',
    '            return nuovo',
    '        x = nuovo',
    '    return x',
  ],
  fields: [
    { key: 'f', label: 'La funzione $f$', type: 'select', options: opzioni(NF) },
    { key: 'x0', label: 'Punto iniziale $x_0$', type: 'number', min: -2, max: 3, passo: 0.1 },
    { key: 'n', label: 'Quanti passi', type: 'number', min: 1, max: 6 },
  ],
  defaults: { f: 'q', x0: 1, n: 4 },
  random: (r) => {
    const s = r.pick(NF)
    return { f: s.id, x0: s.x0, n: r.int(3, 4) }
  },
  run: ({ f: id, x0, n }) => {
    const s = NF.find((x) => x.id === id) ?? NF[0]
    let x = Number(x0)
    const visti = [x]
    const scena = (tang: boolean, prossimo?: number): PlotView => {
      const v = [...visti, ...(prossimo !== undefined ? [prossimo] : [])].slice(-2)
      const [lo, hi] = [Math.min(s.x[0], ...v.map((t) => t - 0.3)), Math.max(s.x[1], ...v.map((t) => t + 0.3))]
      const larga: P = [Math.max(-8, lo), Math.min(8, hi)]
      // vicino alla radice il disegno si ingrandisce
      const salto = prossimo !== undefined ? Math.abs(prossimo - x) : 1
      const finX: P = salto < 0.12 ? stretto(Math.min(x, prossimo!), Math.max(x, prossimo!), 1.1) : larga
      const y = finestra(s.f, finX)
      const yy: P = salto < 0.12 ? y : [Math.max(y[0], -8), Math.min(y[1], 12)]
      const d = s.d(x)
      const fx = s.f(x)
      return {
        kind: 'plot',
        x: finX,
        y: yy,
        curve: [{ f: s.f }],
        seg: [{ da: [x, 0], a: [x, fx], tinta: 'grigio', tratti: true }, ...(tang ? [{ da: [finX[0], fx + d * (finX[0] - x)] as P, a: [finX[1], fx + d * (finX[1] - x)] as P, tinta: 'b' as const }] : [])],
        punti: [
          { x, y: fx, tinta: 'b', r: 6.5 },
          { x, y: 0, tinta: 'ink', tex: `x_{${visti.length - 1}}`, lato: fx > 0 ? 'giu' : 'su', r: 5 },
          ...(prossimo !== undefined ? [{ x: prossimo, y: 0, tinta: 'ok' as const, tex: `x_{${visti.length}}`, lato: 'giu' as const, r: 6 }] : []),
        ],
        descr: `La curva, la tangente nel punto ${cifra(x)} e il suo incontro con l’asse`,
      }
    }
    const err = (v: number) => Math.min(...(id === 'q' ? [s.z, -s.z] : [s.z]).map((z) => Math.abs(v - z)))
    const frames: Frame[] = [{ view: scena(false), line: 1, msg: `$f(x) = ${s.tex}$ e $f'(x) = ${s.dt}$. Si parte da $x_0 = ${cifra(x)}$.`, vars: { x: cifra(x) } }]
    const errori = [err(x)]
    for (let k = 0; k < Number(n); k++) {
      const [fx, d] = [s.f(x), s.d(x)]
      if (Math.abs(d) < 1e-9) {
        if (Math.abs(fx) < 1e-12) break
        frames.push({ view: scena(true), line: 5, msg: `Qui la derivata è zero. La tangente è **orizzontale** e non incontra mai l’asse, quindi il passo di Newton non esiste.` })
        return frames
      }
      const nuovo = x - fx / d
      if (Math.abs(nuovo - x) < 1e-9) break
      frames.push({ view: scena(true), line: 3, msg: `La tangente in $x_{${k}}$ ha pendenza $f'(x_{${k}}) = ${cifra(d)}$ e parte dall’altezza $f(x_{${k}}) = ${cifra(fx)}$.`, vars: { x: cifra(x, 6), 'f(x)': cifra(fx, 5), d: cifra(d, 5) }, ask: k < 2 && Math.abs(nuovo) < 50 ? quanto(`Quanto vale $x_{${k + 1}}$? Tre decimali bastano.`, nuovo, `$${cifra(x)} - \\frac{${cifra(fx)}}{${cifra(d)}}$`, 0.0021) : undefined })
      frames.push({ view: pila(scena(true, nuovo), formula(`x_{${k + 1}} = ${cifra(x)} - \\dfrac{${cifra(fx)}}{${cifra(d)}} = ${cifra(nuovo, 7)}`)), line: 6, msg: `La tangente taglia l’asse in $x_{${k + 1}} = ${cifra(nuovo, 6)}$.${err(nuovo) > 0 && err(nuovo) < 0.3 && errori[k] < 0.7 ? ` L’errore passa da $${errori[k].toExponential(1).replace(/e([+-])(\d+)/, (_, a, b) => ` \\cdot 10^{${a === '-' ? '-' : ''}${b}}`)}$ a $${err(nuovo).toExponential(1).replace(/e([+-])(\d+)/, (_, a, b) => ` \\cdot 10^{${a === '-' ? '-' : ''}${b}}`)}$.` : ''}`, vars: { x: cifra(nuovo, 7) } })
      x = nuovo
      visti.push(x)
      errori.push(err(x))
      if (Math.abs(x) > 50) break
    }
    const doppia = id === 'd'
    frames[frames.length - 1].ask = scegli('Con che velocità sta arrivando?', doppia ? ['L’errore si dimezza ogni volta', 'L’errore si eleva al quadrato ogni volta', 'L’errore resta uguale'] : ['L’errore si eleva al quadrato ogni volta', 'L’errore si dimezza ogni volta', 'L’errore resta uguale'], n + 1, doppia ? 'La radice è doppia, quindi $f\'(x^*) = 0$ e si perde la velocità.' : 'La radice è semplice, quindi Newton ha ordine 2.')
    frames.push({ view: scena(false), line: 10, msg: doppia ? `La radice è **doppia** e Newton diventa lineare, come la bisezione. Siamo a $${cifra(x, 6)}$, la radice è $1$.` : `$x = ${cifra(x, 8)}$, e l’errore ormai è circa $${(err(x) || 1e-16).toExponential(0).replace(/e([+-])(\d+)/, (_, a, b) => ` \\cdot 10^{${a === '-' ? '-' : ''}${b}}`)}$. Quando la radice è semplice e si parte vicino, le cifre giuste raddoppiano.`, vars: { x: cifra(x, 9) } })
    return frames
  },
  explain: `## Un passo

$$x_{k+1} = x_k - \\frac{f(x_k)}{f'(x_k)}$$

È lo zero della retta tangente in $x_k$.

## È un punto fisso scelto bene

Newton è il metodo di punto fisso con $g(x) = x - f(x)/f'(x)$. La derivata $g'(x) = \\frac{f(x)f''(x)}{f'(x)^2}$ vale zero nella radice, e per questo la convergenza è quadratica.

## Le ipotesi contano

- La radice deve essere **semplice**, cioè $f'(x^*) \\ne 0$. Se è multipla l’ordine scende a 1.
- Bisogna partire **abbastanza vicino**. Da lontano può scappare o girare in tondo.
- Se per caso $f'(x_k) = 0$ il passo non si può fare.

## Bisezione o Newton

Di solito si usano insieme. La bisezione porta vicino senza rischi, Newton finisce in tre o quattro passi.`,
  costs: [{ op: 'A ogni passo', worst: "una $f$ e una $f'$" }, { op: 'Ordine', worst: '2', note: '1 se la radice è multipla' }],
}

/* ------------------------------------------------- metodo del gradiente */
const FG = [
  { id: 'a', tex: 'x_1^2 + x_2^2', gt: '(2x_1,\\, 2x_2)', f: (x: number, y: number) => x * x + y * y, g: (x: number, y: number): P => [2 * x, 2 * y], x: [-2.4, 2.4] as P, y: [-1.6, 1.6] as P, x0: [2, 1], al: 0.25 },
  { id: 'b', tex: 'x_1^2 + 3x_2^2', gt: '(2x_1,\\, 6x_2)', f: (x: number, y: number) => x * x + 3 * y * y, g: (x: number, y: number): P => [2 * x, 6 * y], x: [-2.4, 2.4] as P, y: [-1.6, 1.6] as P, x0: [2, 1], al: 0.25 },
  { id: 'c', tex: 'x_1^2 + x_1x_2 + x_2^2 - 3x_1', gt: '(2x_1 + x_2 - 3,\\, x_1 + 2x_2)', f: (x: number, y: number) => x * x + x * y + y * y - 3 * x, g: (x: number, y: number): P => [2 * x + y - 3, x + 2 * y], x: [-1.2, 4] as P, y: [-2.4, 1.4] as P, x0: [0, 1], al: 0.25 },
  { id: 'd', tex: 'x_1^2 - 3x_2^2', gt: '(2x_1,\\, -6x_2)', f: (x: number, y: number) => x * x - 3 * y * y, g: (x: number, y: number): P => [2 * x, -6 * y], x: [-2.4, 2.4] as P, y: [-1.6, 1.6] as P, x0: [2, 0.5], al: 0.1 },
]
export const gradienteAlgo: Algorithm = {
  id: 'gradiente',
  name: 'Metodo del gradiente',
  chapter: 11,
  important: true,
  blurb: 'Si guarda da che parte la funzione sale di più e si fa un passo dalla parte opposta. Tutto sta nella lunghezza del passo.',
  pseudo: [
    'def gradiente(grad, x, alfa, tol, massimo):',
    '    for k in range(massimo):',
    '        g = grad(x)',
    '        if np.linalg.norm(g) <= tol:',
    '            return x',
    '        x = x - alfa * g',
    '    return x',
  ],
  fields: [
    { key: 'f', label: 'La funzione $f$', type: 'select', options: opzioni(FG) },
    { key: 'x1', label: 'Partenza $x_1$', type: 'number', min: -2, max: 3, passo: 0.25 },
    { key: 'x2', label: 'Partenza $x_2$', type: 'number', min: -1.5, max: 1.5, passo: 0.25 },
    { key: 'alfa', label: 'Passo $\\alpha$', type: 'number', min: 0.05, max: 1, passo: 0.05 },
    { key: 'n', label: 'Quanti passi', type: 'number', min: 1, max: 10 },
  ],
  defaults: { f: 'b', x1: 2, x2: 1, alfa: 0.25, n: 5 },
  random: (r) => {
    const s = r.pick(FG)
    return { f: s.id, x1: s.x0[0], x2: s.x0[1], alfa: s.id === 'd' ? 0.1 : r.pick([0.1, 0.25, 0.25, s.id === 'a' ? 0.5 : 0.35]), n: r.int(4, 6) }
  },
  run: ({ f: id, x1, x2, alfa, n }) => {
    const s = FG.find((x) => x.id === id) ?? FG[0]
    const al = Number(alfa)
    const pts: P[] = [[Number(x1), Number(x2)]]
    const scena = (freccia?: P): PlotView => {
      const v = pts.concat(freccia ? [freccia] : [])
      const x: P = [Math.max(-9, Math.min(s.x[0], ...v.map((p) => p[0] - 0.3))), Math.min(9, Math.max(s.x[1], ...v.map((p) => p[0] + 0.3)))]
      const y: P = [Math.max(-9, Math.min(s.y[0], ...v.map((p) => p[1] - 0.3))), Math.min(9, Math.max(s.y[1], ...v.map((p) => p[1] + 0.3)))]
      const u = pts[pts.length - 1]
      return {
        kind: 'plot',
        x,
        y,
        uguali: true,
        livelli: s.f,
        seg: [...pts.slice(1).map((p, i) => ({ da: pts[i], a: p, tinta: 'segno' as const, spesso: 3 })), ...(freccia ? [{ da: u, a: freccia, tinta: 'ink' as const, freccia: true, spesso: 3 }] : [])],
        punti: [...pts.map((p, i) => ({ x: p[0], y: p[1], tinta: 'segno' as const, r: i === pts.length - 1 ? 7 : 4 })), { x: u[0], y: u[1], tinta: 'segno', tex: `x_{${pts.length - 1}}`, lato: 'su', r: 7 }],
        descr: `Curve di livello e punti visitati dopo ${pts.length - 1} passi`,
      }
    }
    const vet = (p: P) => `(${p.map((v) => fr(v)).join(',\\; ')})`
    const bello = (p: P) => (p.map(fr).some((t) => t.includes('.')) ? `(${p.map((v) => cifra(v)).join(',\\; ')})` : vet(p))
    const frames: Frame[] = [{ view: scena(), line: 1, msg: `$f = ${s.tex}$ e il suo gradiente è $\\nabla f = ${s.gt}$. Ogni linea unisce punti con lo stesso valore di $f$. Si parte da $${bello(pts[0])}$.`, vars: { x: `[${pts[0].join(', ')}]` } }]
    let sale = false
    for (let k = 0; k < Number(n); k++) {
      const p = pts[pts.length - 1]
      const g = s.g(...p)
      if (Math.hypot(...g) < 1e-9) {
        frames.push({ view: scena(), line: 5, msg: `Il gradiente è zero. Siamo in un **punto stazionario** e il metodo si ferma da solo.` })
        break
      }
      const q: P = [p[0] - al * g[0], p[1] - al * g[1]]
      frames.push({
        view: pila(scena(Math.hypot(...q) < 14 ? q : undefined), formula(`\\nabla f(x_{${k}}) = ${bello(g)}, \\qquad f(x_{${k}}) = ${cifra(s.f(...p))}`)),
        line: 3,
        msg: `Il gradiente punta dove $f$ cresce. Si va dalla parte opposta, perpendicolari alla linea di livello.`,
        vars: { k, g: `[${g.map((v) => cifra(v)).join(', ')}]` },
        ask: k < 2 ? quanto(`Quanto vale la **${k ? 'seconda' : 'prima'}** componente di $x_{${k + 1}}$ con $\\alpha = ${cifra(al)}$?`, q[k ? 1 : 0], `$${fr(p[k ? 1 : 0])} - ${cifra(al)} \\cdot ${g[k ? 1 : 0] < 0 ? `(${cifra(g[k ? 1 : 0])})` : cifra(g[k ? 1 : 0])}$`) : undefined,
      })
      pts.push(q)
      const [prima, dopo] = [s.f(...p), s.f(...q)]
      if (dopo > prima + 1e-12) sale = true
      frames.push({ view: pila(scena(), formula(`x_{${k + 1}} = ${bello(p)} ${segnato(-al).replace(/\\tfrac\{\d+\}\{\d+\}/, cifra(al))}\\,${bello(g)} = ${bello(q)}`)), line: 6, msg: `$f$ passa da $${cifra(prima)}$ a $${cifra(dopo)}$. ${dopo > prima + 1e-12 ? 'È **salita**. Il passo è troppo lungo e si è finiti sull’altro versante, più in alto.' : 'È scesa, quindi il passo andava bene.'}`, vars: { k, x: `[${q.map((v) => cifra(v)).join(', ')}]` } })
      if (Math.hypot(...q) > 14) break
    }
    const u = pts[pts.length - 1]
    if (id === 'd') frames.push({ view: scena(), line: 7, msg: 'Questa funzione è una **sella** e verso $x_2$ scende per sempre. Il metodo scende sì, ma non c’è nessun minimo da raggiungere.' })
    else frames.push({ view: scena(), line: 7, msg: sale ? `Con $\\alpha = ${cifra(al)}$ si rimbalza fra le pareti. Per questa funzione serve un passo più piccolo di $2/\\lambda_{\\max}(H)$.` : `Dopo ${pts.length - 1} passi siamo in $${bello(u)}$ e $f$ vale $${cifra(s.f(...u))}$. ${al < 0.12 ? 'Con un passo così corto servono molte iterazioni.' : 'Più ci si avvicina, più il gradiente è piccolo e i passi si accorciano.'}` })
    return frames
  },
  explain: `## Perché il meno

La derivata di $f$ lungo una direzione $p$ è $p^T\\nabla f(x)$. Con $p = -\\nabla f(x)$ vale $-\\|\\nabla f(x)\\|^2$, che è negativa. Quindi per $\\alpha$ abbastanza piccolo la funzione scende.

## Quanto lungo il passo

Per una quadratica con Hessiana $H$ definita positiva si arriva da qualunque punto se e solo se

$$0 < \\alpha < \\frac{2}{\\lambda_{\\max}(H)}$$

Se le linee di livello sono molto schiacciate, cioè se $K(H)$ è grande, si va a zig zag e serve molto tempo.

## Che cosa si può promettere

Con un passo scelto bene il gradiente converge a un **punto stazionario**. Se $f$ è convessa quel punto è un minimo globale. Se non lo è può essere un minimo locale o una sella.`,
  costs: [{ op: 'A ogni passo', worst: 'un gradiente', note: 'niente Hessiana, niente sistemi da risolvere' }, { op: 'Convergenza', worst: 'lineare', note: 'rapporto $\\frac{K - 1}{K + 1}$ con il passo migliore' }],
}

/* ------------------------------------------------- backtracking di Armijo */
const FA = [
  { id: 'a', tex: 'x_1^2 + 3x_2^2', f: (x: number, y: number) => x * x + 3 * y * y, da: [1, 1] as P },
  { id: 'b', tex: 'x_1^2 + 10x_2^2', f: (x: number, y: number) => x * x + 10 * y * y, da: [2, 0.5] as P },
  { id: 'c', tex: 'x_1^4 + x_2^2', f: (x: number, y: number) => x ** 4 + y * y, da: [1.2, 1] as P },
  { id: 'd', tex: 'x_1^2 + x_2^2', f: (x: number, y: number) => x * x + y * y, da: [1.5, 1] as P },
]
export const armijoAlgo: Algorithm = {
  id: 'armijo',
  name: 'Backtracking di Armijo',
  chapter: 11,
  blurb: 'Si prova un passo lungo. Se la discesa non è abbastanza decisa lo si dimezza, finché va bene.',
  pseudo: [
    'def armijo(f, grad, x, p, alfa=1, rho=0.5, c1=0.25):',
    '    fx = f(x)',
    '    m = np.sum(grad(x) * p)',
    '    while f(x + alfa * p) > fx + c1 * alfa * m:',
    '        alfa = rho * alfa',
    '    return alfa',
  ],
  fields: [
    { key: 'f', label: 'La funzione $f$', type: 'select', options: opzioni(FA) },
    { key: 'c1', label: 'Quanto si pretende, $c_1$', type: 'number', min: 0.05, max: 0.9, passo: 0.05 },
  ],
  defaults: { f: 'a', c1: 0.25 },
  random: (r) => ({ f: r.pick(FA).id, c1: r.pick([0.1, 0.25, 0.5]) }),
  run: ({ f: id, c1: c }) => {
    const s = FA.find((x) => x.id === id) ?? FA[0]
    const c1 = Number(c)
    const g = gradiente(s.f)(...s.da)
    const p: P = [-g[0], -g[1]]
    const fi = (al: number) => s.f(s.da[0] + al * p[0], s.da[1] + al * p[1])
    const f0 = fi(0)
    const m = g[0] * p[0] + g[1] * p[1]
    const tetto = (al: number) => f0 + c1 * al * m
    const { prove } = cerca((v) => s.f(v[0], v[1]), (v) => gradiente(s.f)(v[0], v[1]), s.da, 1, 0.5, c1)
    const scena = (k: number): PlotView => {
      const x: P = [-0.06 * prove[Math.max(0, k - 2)].alfa, prove[Math.max(0, k - 2)].alfa * 1.1]
      const y0 = Math.min(tetto(x[1]), ...Array.from({ length: 60 }, (_, i) => fi((x[1] * i) / 59)))
      const y: P = stretto(Math.max(y0, -f0 * 1.4), Math.min(Math.max(fi(x[1]), f0 * 1.1), f0 * 3), 0.1)
      return {
        kind: 'plot',
        x,
        y,
        etX: '\\alpha',
        curve: [{ f: fi, da: 0 }, { f: tetto, tinta: 'c', tratti: true, da: 0 }],
        punti: [
          { x: 0, y: f0, tinta: 'ink', tex: 'f(x)', lato: 'destra', r: 5 },
          ...prove.slice(0, k + 1).filter((q) => q.alfa <= x[1]).map((q, i, l) => ({ x: q.alfa, y: Math.min(q.f, y[1] - (y[1] - y[0]) * 0.03), tinta: (q.ok ? 'ok' : 'b') as 'ok' | 'b', r: i === l.length - 1 ? 7.5 : 4.5 })),
        ],
        seg: k >= 0 ? [{ da: [prove[k].alfa, Math.min(prove[k].f, y[1])], a: [prove[k].alfa, tetto(prove[k].alfa)], tinta: prove[k].ok ? 'ok' : 'b', tratti: true }] : [],
        descr: 'Il valore di f lungo la direzione, la retta di Armijo e i passi provati',
      }
    }
    const vetta = (v: P) => `(${v.map((t) => fr(+t.toFixed(6))).join(',\\; ')})`
    const frames: Frame[] = [
      { view: pila(scena(0), formula(`p = -\\nabla f(x) = ${vetta(p)}, \\qquad \\nabla f(x)^Tp = ${cifra(m, 3)}`)), line: 3, msg: `Si parte da $x = ${vetta(s.da)}$ e ci si muove in linea retta lungo $p$. La curva blu è $f$ lungo questa strada, la retta tratteggiata è quanto ci si accontenta di scendere.`, vars: { fx: cifra(f0), m: cifra(m, 3) } },
    ]
    ;(frames[0].view as any).views[0] = { ...scena(0), punti: [{ x: 0, y: f0, tinta: 'ink', tex: 'f(x)', lato: 'destra', r: 5 }], seg: [] }
    prove.forEach((q, k) => {
      frames[frames.length - 1].ask = k < 3 ? scegli(`Si prova $\\alpha = ${fr(q.alfa)}$. $f$ vale $${cifra(q.f, 3)}$ e la retta vale $${cifra(q.tetto, 3)}$. Va bene?`, q.ok ? ['Sì, $f$ sta sotto la retta', 'No, bisogna dimezzare'] : ['No, bisogna dimezzare', 'Sì, $f$ sta sotto la retta'], k + id.length, 'La condizione è $f(x + \\alpha p) \\le f(x) + c_1\\alpha\\nabla f(x)^Tp$.') : undefined
      frames.push({ view: pila(scena(k), formula(`f(x + ${fr(q.alfa)}\\,p) = ${cifra(q.f, 3)} ${q.ok ? '\\le' : '>'} ${cifra(q.tetto, 3)}`)), line: q.ok ? 6 : 4, msg: q.ok ? `Con $\\alpha = ${fr(q.alfa)}$ il punto sta sotto la retta. Il passo è accettato.` : `Con $\\alpha = ${fr(q.alfa)}$ la funzione è ancora sopra la retta${q.f > f0 ? ', addirittura più in alto della partenza' : ''}. Si dimezza.`, vars: { alfa: String(q.alfa) } })
    })
    return frames
  },
  explain: `## La condizione

$$f(x + \\alpha p) \\le f(x) + c_1\\,\\alpha\\,\\nabla f(x)^Tp$$

A destra c’è una retta che scende, perché la pendenza $\\nabla f(x)^Tp$ è negativa. Con $c_1$ piccolo la retta è quasi orizzontale e si accetta quasi tutto, con $c_1$ vicino a 1 si pretende la discesa della tangente.

## Perché non basta che f scenda

Una discesa sempre più minuscola può fermarsi lontano dal minimo. Con $f = x^2$ e passi $2^{-k}$ da $x_0 = -3$ si arriva a $-1$ e non si va oltre. Armijo vieta le discese ridicole.

## Perché finisce sempre

Se $p$ è di discesa, vicino ad $\\alpha = 0$ la curva sta sotto la retta. Continuando a dimezzare prima o poi ci si arriva.

Con la condizione sulla **curvatura**, che vieta i passi troppo corti, si ottengono le condizioni di **Wolfe**.`,
  costs: [{ op: 'Ogni prova', worst: 'una $f$', note: 'il gradiente si calcola una volta sola' }],
}

/* ------------------------------------------------- Eulero */
const EQ = [
  { id: 'dec', tex: "y' = -2y", f: (_: number, y: number) => -2 * y, y: (t: number, c: number) => c * Math.exp(-2 * t), y0: 1, h: 0.2 },
  { id: 'tmy', tex: "y' = t - y", f: (t: number, y: number) => t - y, y: (t: number, c: number) => t - 1 + (c + 1) * Math.exp(-t), y0: 1, h: 0.5 },
  { id: 'ymt', tex: "y' = y - t", f: (t: number, y: number) => y - t, y: (t: number, c: number) => t + 1 + (c - 1) * Math.exp(t), y0: 2, h: 0.5 },
  { id: 'ty', tex: "y' = t\\,y", f: (t: number, y: number) => t * y, y: (t: number, c: number) => c * Math.exp((t * t) / 2), y0: 1, h: 0.5 },
  { id: 'log', tex: "y' = y\\,(1 - y)", f: (_: number, y: number) => y * (1 - y), y: (t: number, c: number) => c / (c + (1 - c) * Math.exp(-t)), y0: 0.2, h: 1 },
]
export const euleroAlgo: Algorithm = {
  id: 'eulero',
  name: 'Eulero esplicito',
  chapter: 12,
  important: true,
  blurb: 'Si legge la pendenza dove si è, si fa un passo dritto in quella direzione e si ricomincia.',
  pseudo: [
    'def eulero(f, t, y, h, N):',
    '    punti = [(t, y)]',
    '    for n in range(N):',
    '        m = f(t, y)',
    '        y = y + h * m',
    '        t = t + h',
    '        punti.append((t, y))',
    '    return punti',
  ],
  fields: [
    { key: 'f', label: 'L’equazione', type: 'select', options: opzioni(EQ) },
    { key: 'y0', label: 'Valore iniziale $y_0$', type: 'number', min: -1, max: 3, passo: 0.1 },
    { key: 'h', label: 'Passo $h$', type: 'number', min: 0.1, max: 1.2, passo: 0.1 },
    { key: 'N', label: 'Quanti passi', type: 'number', min: 2, max: 10 },
  ],
  defaults: { f: 'dec', y0: 1, h: 0.2, N: 5 },
  random: (r) => {
    const s = r.pick(EQ)
    return { f: s.id, y0: r.pick([s.y0, 1, 2]), h: r.pick([s.h, 0.5, 0.1, 0.2]), N: r.int(3, 5) }
  },
  run: ({ f: id, y0, h: hh, N }) => {
    const s = EQ.find((x) => x.id === id) ?? EQ[0]
    const h = Number(hh)
    const n = Number(N)
    const pts: P[] = [[0, Number(y0)]]
    for (let k = 0; k < n; k++) pts.push([pts[k][0] + h, pts[k][1] + h * s.f(...pts[k])])
    const T = n * h
    const esatta = Array.from({ length: 60 }, (_, i) => s.y((T * i) / 59, Number(y0)))
    const tutti = [...pts.map((p) => p[1]), ...esatta, 0]
    const y = stretto(Math.min(...tutti), Math.max(...tutti), 0.12)
    const scena = (k: number, tang: boolean): PlotView => ({
      kind: 'plot',
      x: [-0.05 * T, T * 1.05],
      y: [Math.max(-20, y[0]), Math.min(40, y[1])],
      etX: 't',
      curve: [{ f: (t) => s.y(t, Number(y0)), da: 0, tinta: 'grigio', tratti: true }, { pts: pts.slice(0, k + 1), tinta: 'b' }],
      seg: tang && k < n ? [{ da: pts[k], a: pts[k + 1], tinta: 'ink', freccia: true, spesso: 2.6 }] : [],
      punti: pts.slice(0, k + 1).map((p, i) => ({ x: p[0], y: p[1], tinta: 'b' as const, r: i === k ? 7 : 4.5, tex: i === k ? `y_{${k}}` : undefined, lato: 'su' as const })),
      descr: `Soluzione esatta tratteggiata e ${k} passi di Eulero`,
    })
    const frames: Frame[] = [{ view: scena(0, false), line: 1, msg: `$${s.tex}$ con $y(0) = ${cifra(Number(y0))}$ e passo $h = ${cifra(h)}$. Tratteggiata c’è la soluzione vera, che di solito non si conosce.`, vars: { t: 0, y: cifra(Number(y0)) } }]
    for (let k = 0; k < n; k++) {
      const [t, v] = pts[k]
      const m = s.f(t, v)
      frames.push({
        view: scena(k, true),
        line: 4,
        msg: `In $(${cifra(t)},\\, ${cifra(v)})$ la pendenza è $m = f(t_{${k}}, y_{${k}}) = ${cifra(m)}$. Si va dritti in quella direzione per un tratto $h$.`,
        vars: { t: cifra(t), y: cifra(v), m: cifra(m) },
        ask: k < 3 ? quanto(`Quanto vale $y_{${k + 1}}$?`, pts[k + 1][1], `$${cifra(v)} + ${cifra(h)} \\cdot ${m < 0 ? `(${cifra(m)})` : cifra(m)}$`, 0.0051) : undefined,
      })
      frames.push({ view: pila(scena(k + 1, false), formula(`y_{${k + 1}} = ${cifra(v)} + ${cifra(h)} \\cdot ${m < 0 ? `(${cifra(m)})` : cifra(m)} = ${cifra(pts[k + 1][1])}`)), line: 5, msg: `$t_{${k + 1}} = ${cifra(pts[k + 1][0])}$ e $y_{${k + 1}} = ${cifra(pts[k + 1][1])}$. Il valore vero sarebbe $${cifra(s.y(pts[k + 1][0], Number(y0)))}$.`, vars: { t: cifra(pts[k + 1][0]), y: cifra(pts[k + 1][1]) } })
    }
    const err = Math.abs(pts[n][1] - s.y(T, Number(y0)))
    frames[frames.length - 1].ask = scegli('Se $h$ si dimezza, che cosa succede all’errore finale?', ['Circa si dimezza', 'Si divide circa per quattro', 'Non cambia'], n, 'Eulero ha ordine 1.')
    frames.push({ view: scena(n, false), line: 8, msg: `Alla fine l’errore è $${cifra(err)}$. ${id === 'dec' && h > 1 ? 'Con $h > 1$ questa equazione **esplode**, anche se la soluzione vera va a zero.' : 'Con metà del passo servono il doppio dei conti e l’errore circa si dimezza.'}` })
    return frames
  },
  explain: `## La formula

$$y_{n+1} = y_n + h\\,f(t_n, y_n) \\qquad t_{n+1} = t_n + h$$

Viene dal rapporto incrementale. Se $y'(t_n) \\approx \\frac{y_{n+1} - y_n}{h}$, allora si ricava $y_{n+1}$.

## Due errori diversi

L’errore **locale**, quello di un solo passo, è dell’ordine di $h^2$. I passi sono circa $1/h$, quindi l’errore **globale** è dell’ordine di $h$. Per questo si dice che il metodo ha ordine 1.

## Quando esplode

Per $y' = \\lambda y$ con $\\lambda < 0$ ogni passo moltiplica per $1 + h\\lambda$. La soluzione numerica resta limitata solo se

$$|1 + h\\lambda| < 1, \\quad\\text{cioè}\\quad h < \\frac{2}{|\\lambda|}$$

## Un errore tipico

Per il passo dal punto $n$ al punto $n + 1$ si usa $t_n$, non $t_{n+1}$. In $y' = ty$ con $t_0 = 0$ il primo passo non cambia niente.`,
  costs: [{ op: 'A ogni passo', worst: 'una $f$' }, { op: 'Errore globale', worst: '$O(h)$' }],
}

export const euleroImplicitoAlgo: Algorithm = {
  id: 'eulero-implicito',
  name: 'Eulero implicito',
  chapter: 12,
  blurb: 'Si usa la pendenza del punto d’arrivo. Costa un’equazione da risolvere a ogni passo e in cambio non esplode mai.',
  pseudo: [
    'def eulero_implicito(lam, y, h, N):',
    '    valori = [y]',
    '    for n in range(N):',
    '        y = y / (1 - h * lam)',
    '        valori.append(y)',
    '    return valori',
  ],
  fields: [
    { key: 'lam', label: '$\\lambda$ in $y\' = \\lambda y$', type: 'number', min: -20, max: -1 },
    { key: 'h', label: 'Passo $h$', type: 'number', min: 0.05, max: 1, passo: 0.05 },
    { key: 'N', label: 'Quanti passi', type: 'number', min: 2, max: 10 },
  ],
  defaults: { lam: -10, h: 0.25, N: 5 },
  random: (r) => ({ lam: -r.pick([2, 4, 5, 10, 10, 20]), h: r.pick([0.1, 0.25, 0.5, 0.2]), N: r.int(4, 5) }),
  run: ({ lam, h: hh, N }) => {
    const [l, h, n] = [Number(lam), Number(hh), Number(N)]
    const im: P[] = [[0, 1]]
    const es: P[] = [[0, 1]]
    for (let k = 0; k < n; k++) {
      im.push([(k + 1) * h, im[k][1] / (1 - h * l)])
      es.push([(k + 1) * h, es[k][1] * (1 + h * l)])
    }
    const T = n * h
    const scena = (k: number, conEs: boolean): PlotView => {
      const v = [...im.slice(0, k + 1), ...(conEs ? es.slice(0, k + 1) : []), [0, 0] as P].map((p) => p[1])
      const y = stretto(Math.max(-12, Math.min(-0.2, ...v)), Math.min(12, Math.max(1, ...v)), 0.12)
      return {
        kind: 'plot',
        x: [-0.05 * T, T * 1.05],
        y,
        etX: 't',
        curve: [{ f: (t) => Math.exp(l * t), da: 0, tinta: 'grigio', tratti: true }, { pts: im.slice(0, k + 1), tinta: 'ok' }, ...(conEs ? [{ pts: es.slice(0, k + 1), tinta: 'b' as const }] : [])],
        punti: [...im.slice(0, k + 1).map((p, i) => ({ x: p[0], y: p[1], tinta: 'ok' as const, r: i === k ? 7 : 4.5, tex: i === k && i ? '\\text{implicito}' : undefined, lato: 'su' as const })), ...(conEs ? es.slice(0, k + 1).map((p, i) => ({ x: p[0], y: p[1], tinta: 'b' as const, r: i === k ? 7 : 4.5, tex: i === k && i ? '\\text{esplicito}' : undefined, lato: (p[1] < 0 ? 'giu' : 'su') as 'giu' | 'su' })) : [])],
        descr: `Soluzione esatta, Eulero implicito${conEs ? ' ed esplicito' : ''} dopo ${k} passi`,
      }
    }
    const den = 1 - h * l
    const amp = 1 + h * l
    const frames: Frame[] = [
      { view: pila(scena(0, false), formula(`y_{n+1} = y_n + h\\lambda\\,y_{n+1}`)), line: 1, msg: `$y' = ${l}\\,y$ con $y(0) = 1$ e $h = ${cifra(h)}$. Il valore nuovo compare da tutte e due le parti, quindi va ricavato.`, ask: scegli('Ricavando $y_{n+1}$ che cosa si ottiene?', ['$y_{n+1} = \\frac{y_n}{1 - h\\lambda}$', '$y_{n+1} = (1 + h\\lambda)\\,y_n$', '$y_{n+1} = \\frac{y_n}{1 + h\\lambda}$'], n, 'Si porta $h\\lambda y_{n+1}$ a sinistra e si raccoglie.') },
      { view: pila(scena(0, false), formula(`y_{n+1} = \\dfrac{y_n}{1 - h\\lambda} = \\dfrac{y_n}{1 - ${cifra(h)} \\cdot (${l})} = \\dfrac{y_n}{${cifra(den)}}`)), line: 4, msg: `Ogni passo divide per $${cifra(den)}$, che è più grande di 1 qualunque sia $h$. La soluzione può solo scendere.`, ask: quanto('Quanto vale $y_1$? Tre decimali bastano.', im[1][1], `$1 / ${cifra(den)}$`, 0.0011) },
    ]
    for (let k = 1; k <= n; k++) frames.push({ view: scena(k, false), line: 4, msg: `$y_{${k}} = ${cifra(im[k][1], 6)}$, il valore vero è $${cifra(Math.exp(l * k * h), 6)}$.`, vars: { n: k, y: cifra(im[k][1], 6) } })
    frames[frames.length - 1].ask = scegli(`E Eulero esplicito con lo stesso passo? Moltiplica ogni volta per $1 + h\\lambda = ${cifra(amp)}$.`, Math.abs(amp) > 1 + 1e-9 ? ['Oscilla e cresce', 'Va a zero oscillando', 'Va a zero senza oscillare'] : Math.abs(amp) > 1 - 1e-9 ? ['Oscilla senza smorzarsi', 'Oscilla e cresce', 'Va a zero'] : amp < 0 ? ['Va a zero oscillando', 'Oscilla e cresce', 'Va a zero senza oscillare'] : ['Va a zero senza oscillare', 'Oscilla e cresce', 'Va a zero oscillando'], n, 'Il segno del fattore dice se si oscilla, il modulo dice se si cresce.')
    frames.push({ view: scena(n, true), line: 6, msg: Math.abs(amp) > 1 ? `Con lo stesso passo l’esplicito **esplode**, perché $|1 + h\\lambda| = ${cifra(Math.abs(amp))}$ è più grande di 1. Dovrebbe usare $h < ${cifra(2 / -l)}$.` : `Qui anche l’esplicito va bene, perché $h < 2/|\\lambda| = ${cifra(2 / -l)}$. Prova ad alzare $h$.` })
    return frames
  },
  explain: `## La differenza in una riga

$$y_{n+1} = y_n + h\\,f(t_{n+1}, y_{n+1})$$

La pendenza è quella del punto dove si deve arrivare, che però non si conosce ancora. A ogni passo c’è un’equazione da risolvere, e se $f$ non è lineare si usa Newton.

## Che cosa si guadagna

Per $y' = \\lambda y$ con $\\lambda < 0$ ogni passo divide per $1 - h\\lambda > 1$. La soluzione numerica va a zero **per qualunque** $h$. Il metodo si dice incondizionatamente stabile.

## Che cosa non si guadagna

La precisione. L’ordine è sempre 1, come per l’esplicito. Stabile vuol dire che non esplode, non che è preciso.`,
  costs: [{ op: 'A ogni passo', worst: 'un’equazione', note: 'un sistema, se $y$ è un vettore' }, { op: 'Errore globale', worst: '$O(h)$' }],
}
