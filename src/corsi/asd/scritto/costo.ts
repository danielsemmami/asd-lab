import type { Famiglia, Passo, Svolgimento } from '../../../scritto/tipi'
import type { Rng } from '../../../lib/types'
import { LIN, LOG, NLN, QUA, RAD, UNO, cr, espo, master, piano, resti, scegliClasse, somma, th, tn, vale, type Cr } from './crescita'

/*
  Esercizio 1 dello scritto, il costo di una funzione che ne chiama un'altra. Ogni
  funzione si compone di pezzi con un costo noto, e `conta` esegue davvero il conto
  delle operazioni: la usano le prove automatiche per controllare il risultato.
*/
export interface Mistero {
  codice: string[]
  passi: Passo[]
  soluzione: string
  finali: { cr: Cr; conta: (n: number) => number; fino?: number }[] // fin dove si può contare, se non è il solito
}

/* ------------------------------------------------- conti, per le prove */
const LONTANO = 1e12 // le ricorrenze che dividono si contano anche per n enormi
function dividi(a: number, b: number, f: (n: number) => number) {
  const m = new Map<number, number>()
  const T = (n: number): number => {
    if (n <= 1) return 1
    const c = m.get(n)
    if (c !== undefined) return c
    const x = a * T(Math.floor(n / b)) + f(n)
    m.set(n, x)
    return x
  }
  return T
}
function scala(f: (k: number) => number) {
  const S = [1]
  return (n: number) => {
    for (let k = S.length; k <= n; k++) S.push(S[k - 1] + f(k))
    return S[Math.max(0, Math.floor(n))]
  }
}

/* ------------------------------------------------- la funzione chiamata */
interface Due {
  corpo: string[]
  ok: [string, string, string]
  cr: Cr
  spiega: string // come si risolve la sua ricorrenza
  corta: string // la ricorrenza in TeX
  conta: (n: number) => number
  lenta?: boolean // va contata un passo alla volta
}
const RUMORE = [' + 1', ' + n² + n + 1', ' + n³ + n²', ' + n', '']
const chiamate = (f: string, arg: string, a: number) => Array(a).fill(`${f}(${arg})`).join(' + ')
/** Il nome del valore restituito inganna: sommare n³ costa quanto sommare 1. */
const avviso = (rumore: string) => (/n/.test(rumore) ? ' I termini sommati nel `return` sono numeri, non cicli, e una somma costa $\\Theta(1)$.' : '')

type CheDue = 'log' | 'radice' | 'lineare' | 'linciclo' | 'trucco' | 'nlogn' | 'quadrato' | 'quadciclo' | 'meno' | 'log32'
function due(r: Rng, che: CheDue): Due {
  const rum = r.pick(RUMORE)
  const div = (a: number, b: number, ciclo: 0 | 1 | 2): Due => {
    const f = [UNO, LIN, QUA][ciclo]
    const M = master(a, b, f, "T'")
    const passo = r.pick(['x + i', 'x + 1', '2 × x'])
    const corpo =
      ciclo === 0
        ? [`return ${chiamate('mystery2', `n/${b}`, a)}${rum}`]
        : ciclo === 1
          ? ['x = 1', 'for i = 1, …, n do', `  x = ${passo}`, `return ${chiamate('mystery2', `n/${b}`, a)} + x`]
          : ['x = 0', 'for i = 1, …, n do', '  for j = 1, …, n do', '    x = x + 1', `return ${chiamate('mystery2', `n/${b}`, a)} + x`]
    return {
      corpo,
      ok: [String(a), `n/${b}`, piano(f)],
      cr: M.ris,
      corta: `T'(n) = ${a === 1 ? '' : a}T'(n/${b}) + \\Theta(${tn(f)})`,
      spiega: `${ciclo ? `Il ciclo${ciclo === 2 ? ' doppio' : ''} fa $${tn(f)}$ giri.` : `Fuori dalle chiamate il costo è costante.${avviso(rum)}`} ${M.testo}`,
      conta: dividi(a, b, (n) => (ciclo === 0 ? 1 : n ** ciclo)),
    }
  }
  switch (che) {
    case 'log':
      return div(1, r.pick([2, 2, 3, 4]), 0)
    case 'radice':
      return div(...r.pick<[number, number]>([[2, 4], [2, 4], [3, 9]]), 0)
    case 'lineare':
      return div(...r.pick<[number, number]>([[2, 2], [3, 3], [2, 2]]), 0)
    case 'log32':
      return div(2, 3, 0)
    case 'linciclo':
      return div(...r.pick<[number, number]>([[1, 2], [2, 3], [1, 3]]), 1)
    case 'nlogn':
      return div(2, 2, 1)
    case 'quadrato':
      return div(4, 2, r.pick([0, 1]))
    case 'quadciclo':
      return div(r.pick([1, 2]), 2, 2)
    case 'trucco':
      return {
        corpo: ['k = n', 'for i = 1, …, n/2 do', '  k = k − 1', `return mystery2(k) + k²`],
        ok: ['1', 'n/2', 'n'],
        cr: LIN,
        corta: "T'(n) = T'(n/2) + \\Theta(n)",
        spiega: `Il ciclo toglie 1 a \`k\` per $n/2$ volte, quindi costa $\\Theta(n)$ e lascia $k = n/2$. ${master(1, 2, LIN, "T'").testo}`,
        conta: dividi(1, 2, (n) => n),
      }
    case 'meno':
      return {
        corpo: [`return ${r.pick(['mystery2(n − 1)', '2 × mystery2(n − 1)'])}${rum}`],
        ok: ['1', 'n − 1', '1'],
        cr: LIN,
        corta: "T'(n) = T'(n-1) + \\Theta(1)",
        spiega: `L’input cala di 1 e non si divide, quindi il Master Theorem non si può usare. Iterando si fanno $n$ chiamate di costo costante, e $T'(n) = \\Theta(n)$.${avviso(rum)} Un «2 ×» davanti alla chiamata raddoppia il risultato, non il numero di chiamate.`,
        conta: scala(() => 1),
        lenta: true,
      }
  }
}

const DIM = ['n/2', 'n/3', 'n/4', 'n/9', 'n − 1', 'n − 2', 'n']
const funz = (nome: string, corpo: string[], base = 'n ≤ 0', torna = '1', arg = 'Int n'): string[] => [`function ${nome}(${arg}) → Int`, `  if ${base} then`, `    return ${torna}`, '  else', ...corpo.map((x) => `    ${x}`)]
const senzaBase = (nome: string, corpo: string[], arg = 'Int n'): string[] => [`function ${nome}(${arg}) → Int`, ...corpo.map((x) => `  ${x}`)]

function passiDue(r: Rng, d: Due): Passo[] {
  return [
    { k: 'ricorrenza', t: 'Comincia dalla funzione che non ne chiama altre, `mystery2`. Scrivi la sua ricorrenza.', nome: "T'", ok: d.ok, argomenti: DIM, resti: resti(), punti: 1.5, aiuto: 'Conta quante volte `mystery2` chiama sé stessa e su che dimensione. Il resto è tutto quello che fa fuori da quelle chiamate, cicli compresi.', perche: `$${d.corta}$. ${d.spiega.split('. ')[0]}.` },
    { k: 'scelta', t: 'Quanto costa `mystery2`?', ...scegliClasse(r, d.cr, [LOG, LIN, RAD]), punti: 1.5, aiuto: d.ok[1].includes('−') ? 'L’input cala di 1 a ogni chiamata. Prova a iterare la ricorrenza due o tre volte.' : 'Master Theorem. Calcola $\\alpha = \\log_b a$ e confrontalo con l’esponente del resto.', perche: d.spiega },
  ]
}
const chiudi = (r: Rng, c: Cr, perche: string, vicine: Cr[] = [], t = 'Quindi quanto costa `mystery1`?'): Passo => ({ k: 'scelta', t, ...scegliClasse(r, c, vicine), punti: 2, perche })
const ricUno = (a: number, arg: string, f: Cr, perche: string): Passo => ({ k: 'ricorrenza', t: 'Scrivi la ricorrenza di `mystery1`.', nome: 'T', ok: [String(a), arg, piano(f)], argomenti: DIM, resti: resti(f), punti: 1.5, aiuto: 'Nel resto finisce anche il costo della chiamata a `mystery2`, sommato a quello dei cicli. Conta solo il termine più grande.', perche })

/* ------------------------------------------------- 1. due funzioni ricorsive */
const ricorsivi: ((r: Rng) => Mistero)[] = [
  // una chiamata a mystery2 e alcune ricorsive
  (r) => {
    const [che, a, b] = r.pick<[CheDue, number, number]>([['radice', 2, 3], ['radice', 2, 4], ['linciclo', 2, 2], ['trucco', 4, 2], ['meno', 1, 2], ['meno', 3, 2], ['quadciclo', 4, 2], ['quadrato', 4, 2], ['quadrato', 3, 2], ['log', 2, 2], ['lineare', 2, 2], ['log32', 1, 2]])
    const d = due(r, che)
    const M = master(a, b, d.cr)
    const c2 = dividi(a, b, (n) => 1 + d.conta(n))
    return {
      codice: [...funz('mystery1', ['x = mystery2(n)', `return x + ${chiamate('mystery1', `n/${b}`, a)}`]), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d),
        ricUno(a, `n/${b}`, d.cr, `Le chiamate ricorsive sono ${a}, su $n/${b}$. Il resto è la chiamata \`mystery2(n)\`, che costa ${th(d.cr)}.`),
        chiudi(r, M.ris, M.testo, [d.cr]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Costo di mystery1.** Richiama sé stessa ${a} ${a === 1 ? 'volta' : 'volte'} su $n/${b}$ e una volta \`mystery2(n)\`, che costa ${th(d.cr)}. La ricorrenza è $T(n) = ${a === 1 ? '' : a}T(n/${b}) + \\Theta(${tn(d.cr)})$.\n\n${M.testo}`,
      finali: [{ cr: M.ris, conta: c2, fino: d.lenta ? undefined : LONTANO }],
    }
  },
  // l'argomento è una potenza di n
  (r) => {
    const [che, e, a] = r.pick<[CheDue, number, number]>([['radice', 4, 4], ['radice', 2, 2], ['radice', 4, 3], ['log', 4, 2]])
    const d = due(r, che)
    const f = d.cr.q ? LOG : cr(d.cr.p * e)
    const M = master(a, 2, f)
    const E = e === 4 ? 'n⁴' : 'n²'
    const perche = d.cr.q ? `$T'(n^${e}) = \\Theta(\\log n^${e}) = \\Theta(${e}\\log n) = \\Theta(\\log n)$, perché l’esponente esce dal logaritmo come fattore costante.` : `$T'(n^${e}) = \\Theta(\\sqrt{n^${e}}) = \\Theta(${tn(f)})$. Il costo si calcola sull’input che riceve, non su $n$.`
    return {
      codice: [...funz('mystery1', [`x = mystery2(${E})`, `return x + ${chiamate('mystery1', 'n/2', a)}`]), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d),
        { k: 'scelta', t: `Quanto costa la chiamata \`mystery2(${E})\`?`, ...scegliClasse(r, f, [d.cr, cr(e)]), punti: 1.5, aiuto: `Metti $n^${e}$ al posto di $n$ nel costo che hai appena trovato.`, perche },
        ricUno(a, 'n/2', f, `Le chiamate ricorsive sono ${a} su $n/2$, e il resto costa ${th(f)}.`),
        chiudi(r, M.ris, M.testo, [f]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**La chiamata dentro mystery1.** ${perche}\n\n**Costo di mystery1.** $T(n) = ${a}T(n/2) + \\Theta(${tn(f)})$. ${M.testo}`,
      finali: [{ cr: M.ris, conta: dividi(a, 2, (n) => d.conta(n ** e)), fino: LONTANO }],
    }
  },
  // n − 1 e una chiamata
  (r) => {
    const d = due(r, r.pick<CheDue>(['log', 'log', 'linciclo', 'trucco', 'radice', 'lineare', 'nlogn', 'quadciclo']))
    const f = somma(d.cr)
    const S = `T(n) = \\Theta(1) + \\sum_{k=1}^{n} ${tn(d.cr, 'k')}`
    const conto = d.cr.q === 1 && d.cr.p === 0 ? '$\\sum_{k=1}^{n} \\log k = \\log n! = \\Theta(n \\log n)$.' : d.cr.p === 1 && !d.cr.q ? '$\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2} = \\Theta(n^2)$.' : `La somma ha $n$ termini e almeno la metà vale quanto l’ultimo a meno di una costante, quindi fa $\\Theta(n \\cdot ${tn(d.cr)}) = \\Theta(${tn(f)})$.`
    return {
      codice: [...funz('mystery1', [`return mystery1(n − 1) + mystery2(n)${r.pick(['', ' + n', ' + n² + 1'])}`]), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d),
        ricUno(1, 'n − 1', d.cr, `Una chiamata su $n - 1$, più \`mystery2(n)\` che costa ${th(d.cr)}.`),
        { k: 'scelta', t: 'Come si risolve questa ricorrenza?', ...mescola(r, ['Per iterazione, sommando i costi di ogni chiamata', 'Con il Master Theorem, primo caso', 'Con il Master Theorem, terzo caso', 'Non si può risolvere']), punti: 1, perche: 'Il Master Theorem vuole un input diviso per una costante. Qui cala di 1, quindi si itera e si sommano i costi.' },
        chiudi(r, f, `$${S}$. ${conto}`, [d.cr, cr(d.cr.p + 1, d.cr.q ? 0 : 1)]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Costo di mystery1.** $T(n) = T(n-1) + \\Theta(${tn(d.cr)})$. L’input cala di 1, quindi si procede per iterazione.\n\n$$T(n) = T(n-1) + ${tn(d.cr)} = T(n-2) + ${tn(d.cr, '(n-1)').replace('\\log((n-1))', '\\log (n-1)')} + ${tn(d.cr)} = \\dots = T(n-i) + \\sum_{k=n-i+1}^{n} ${tn(d.cr, 'k')}$$\n\nLa ricorsione finisce con $i = n$, e resta $${S}$. ${conto} In conclusione ${th(f)}.`,
      finali: [{ cr: f, conta: scala((k) => 1 + d.conta(k)) }],
    }
  },
  // la chiamata riceve 2^n
  (r) => {
    const d = due(r, r.pick<CheDue>(['log', 'log', 'lineare']))
    const lin = d.cr.p === 1
    const f = lin ? espo(2) : LIN
    const g = lin ? espo(2) : QUA
    const perche = lin ? "$T'(2^n) = \\Theta(2^n)$, perché `mystery2` è lineare nel numero che riceve." : "$T'(2^n) = \\Theta(\\log 2^n) = \\Theta(n)$. Il logaritmo annulla l’esponenziale."
    const conto = lin ? '$\\sum_{k=1}^{n} 2^k = 2^{n+1} - 2 = \\Theta(2^n)$. In una somma di potenze conta solo l’ultima.' : '$\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2} = \\Theta(n^2)$.'
    return {
      codice: [...funz('mystery1', ['return mystery1(n − 1) + mystery2(2ⁿ) + n³ + n²'], 'n ≤ 0', '0'), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d),
        { k: 'scelta', t: 'Quanto costa la chiamata `mystery2(2ⁿ)`?', ...scegliClasse(r, f, [LOG, espo(2), LIN]), punti: 1.5, aiuto: 'Metti $2^n$ al posto di $n$ nel costo di `mystery2`.', perche },
        ricUno(1, 'n − 1', f, `Una chiamata su $n - 1$, più ${th(f)} per \`mystery2(2ⁿ)\`. Le somme $n^3 + n^2$ sono operazioni singole.`),
        chiudi(r, g, `Per iterazione. ${conto}`, [QUA, cr(3), NLN]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**La chiamata.** ${perche}\n\n**Costo di mystery1.** $T(n) = T(n-1) + \\Theta(${tn(f)})$. L’input cala di 1, quindi si itera fino a $T(0)$ e si sommano i costi. ${conto} In conclusione ${th(g)}.`,
      finali: [{ cr: g, conta: scala((k) => d.conta(2 ** k)), fino: 512 }],
    }
  },
  // il ciclo dentro la ricorsione chiama mystery2 su numeri che raddoppiano
  (r) => {
    const base = r.pick([2, 3])
    const [che, a, b] = r.pick<[CheDue, number, number]>([['log', 1, 3], ['log', 4, 2], ['log', 1, 1], ['lineare', 1, 1], ['log', 2, 2]])
    const d = due(r, che)
    const lin = d.cr.p === 1
    const f = lin ? espo(base) : QUA
    const meno = b === 1
    const M = meno ? null : master(a, b, f)
    const g = M ? M.ris : lin ? espo(base) : cr(3)
    const ciclo = lin ? `Al giro $i$ la variabile vale $${base}^i$ e la chiamata costa $\\Theta(${base}^i)$. La somma è $\\sum_{i=1}^{n} ${base}^i = \\Theta(${base}^n)$, perché conta solo l’ultimo termine.` : `Al giro $i$ la variabile vale $${base}^i$ e la chiamata costa $\\Theta(\\log ${base}^i) = \\Theta(i)$. La somma è $\\sum_{i=1}^{n} i = \\Theta(n^2)$.`
    const fine = M ? M.testo : lin ? `Per iterazione, $T(n) = \\sum_{k=1}^{n} ${base}^k = \\Theta(${base}^n)$.` : 'Per iterazione, $T(n) = \\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6} = \\Theta(n^3)$.'
    return {
      codice: [...funz('mystery1', ['k = 1', 'for i = 1, …, n do', `  k = ${base} × k`, '  mystery2(k)', `return ${chiamate('mystery1', meno ? 'n − 1' : `n/${b}`, a)} + k`], 'n ≤ 0', '0'), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d),
        { k: 'scelta', t: 'Quanto costa in tutto il ciclo `for` dentro `mystery1`?', ...scegliClasse(r, f, [NLN, LIN, QUA, espo(base)]), punti: 1.5, aiuto: `Scrivi quanto vale \`k\` al giro $i$, poi il costo di \`mystery2(k)\`, poi somma su tutti i giri.`, perche: ciclo },
        ricUno(a, meno ? 'n − 1' : `n/${b}`, f, `Il resto è il ciclo, che costa ${th(f)}.`),
        chiudi(r, g, fine, [f, cr(2, 1)]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Il ciclo.** ${ciclo}\n\n**Costo di mystery1.** $T(n) = ${a === 1 ? '' : a}T(${meno ? 'n-1' : `n/${b}`}) + \\Theta(${tn(f)})$. ${fine}`,
      finali: [{ cr: g, fino: 512, conta: meno ? scala((n) => { let s = 0; for (let i = 1; i <= n; i++) s += d.conta(base ** i); return s }) : dividi(a, b, (n) => { let s = 0; for (let i = 1; i <= n; i++) s += Math.log2(base) * i; return s }) }],
    }
  },
  // il ciclo while x² < n
  (r) => {
    const [che, a] = r.pick<[CheDue, number]>([['log', 2], ['log', 1], ['lineare', 2], ['quadciclo', 2], ['quadciclo', 1]])
    const d = due(r, che)
    const f = d.cr.p === 2 ? LIN : RAD
    const M = master(a, 4, f)
    const chiama = d.cr.q ? '$T\'(\\sqrt n) = \\Theta(\\log \\sqrt n) = \\Theta(\\log n)$, meno del ciclo.' : d.cr.p === 1 ? "$T'(\\sqrt n) = \\Theta(\\sqrt n)$, quanto il ciclo." : "$T'(\\sqrt n) = \\Theta((\\sqrt n)^2) = \\Theta(n)$, più del ciclo."
    return {
      codice: [...funz('mystery1', ['x = 0', 'while x² < n do', '  x = x + 1', `return ${chiamate('mystery1', 'n/4', a)} + mystery2(x)`]), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d),
        { k: 'scelta', t: 'Quante volte gira il `while` di `mystery1`?', ...scegliClasse(r, RAD, [LOG, LIN, QUA]), punti: 1, aiuto: 'Si ferma quando $x^2 \\ge n$, e `x` cresce di 1 alla volta.', perche: 'Il ciclo si ferma appena $x^2 \\ge n$, cioè $x \\ge \\sqrt n$. Crescendo di 1 alla volta servono $\\Theta(\\sqrt n)$ giri, e alla fine `x` vale $\\Theta(\\sqrt n)$.' },
        ricUno(a, 'n/4', f, `Il ciclo costa $\\Theta(\\sqrt n)$. La chiamata riceve $x \\approx \\sqrt n$, quindi ${chiama} Il resto costa ${th(f)}.`),
        chiudi(r, M.ris, M.testo, [RAD, LIN, cr(0.5, 1)]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Il ciclo di mystery1.** Si ferma quando $x^2 \\ge n$, quindi fa $\\Theta(\\sqrt n)$ giri e lascia $x \\approx \\sqrt n$. ${chiama}\n\n**Costo di mystery1.** $T(n) = ${a === 1 ? '' : a}T(n/4) + \\Theta(${tn(f)})$. ${M.testo}`,
      finali: [{ cr: M.ris, conta: dividi(a, 4, (n) => Math.ceil(Math.sqrt(n)) + d.conta(Math.ceil(Math.sqrt(n)))), fino: LONTANO }],
    }
  },
  // un ciclo che somma, e poi la chiamata sul totale
  (r) => {
    const d = due(r, r.pick<CheDue>(['linciclo', 'lineare', 'radice', 'log']))
    const f = d.cr.p === 1 ? QUA : LIN
    const a = r.pick([2, 2, 3])
    const M = master(a, 2, f)
    const arg = d.cr.p === 1 ? "$T'(x) = \\Theta(x) = \\Theta(n^2)$" : d.cr.p === 0.5 ? "$T'(x) = \\Theta(\\sqrt{x}) = \\Theta(\\sqrt{n^2}) = \\Theta(n)$" : "$T'(x) = \\Theta(\\log x) = \\Theta(\\log n^2) = \\Theta(\\log n)$"
    const costoCiclo = d.cr.p === 1 ? 'Il ciclo costa solo $\\Theta(n)$, quindi domina la chiamata.' : d.cr.p === 0.5 ? 'Anche il ciclo costa $\\Theta(n)$.' : 'Il ciclo però costa $\\Theta(n)$, quindi domina lui.'
    return {
      codice: [...funz('mystery1', ['x = 0', 'for i = 1, …, n do', '  x = x + i', `return ${chiamate('mystery1', 'n/2', a)} + mystery2(x)`], 'n ≤ 1'), '', ...funz('mystery2', d.corpo, 'n ≤ 1')],
      passi: [
        ...passiDue(r, d),
        { k: 'scelta', t: 'Dopo il ciclo di `mystery1`, quanto vale `x`?', ...mescola(r, ['$\\Theta(n^2)$, perché somma i numeri da 1 a $n$', '$\\Theta(n)$, perché il ciclo fa $n$ giri', '$\\Theta(\\log n)$', '$\\Theta(2^n)$']), punti: 1, aiuto: 'È la somma $1 + 2 + \\dots + n$.', perche: '$x = 1 + 2 + \\dots + n = \\frac{n(n+1)}{2} = \\Theta(n^2)$. Il ciclo fa $n$ giri, ma il numero che lascia è molto più grande.' },
        ricUno(a, 'n/2', f, `${arg}. ${costoCiclo} Il resto costa ${th(f)}.`),
        chiudi(r, M.ris, M.testo, [f, LIN, QUA]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Prima della ricorsione.** Il ciclo fa $n$ giri e lascia $x = \\frac{n(n+1)}{2}$, quindi ${arg}. ${costoCiclo}\n\n**Costo di mystery1.** $T(n) = ${a}T(n/2) + \\Theta(${tn(f)})$. ${M.testo}`,
      finali: [{ cr: M.ris, conta: dividi(a, 2, (n) => n + d.conta((n * (n + 1)) / 2)), fino: LONTANO }],
    }
  },
  // un ciclo fino a n² (o n) con una chiamata per giro
  (r) => {
    const [che, quad, a] = r.pick<[CheDue, boolean, number]>([['lineare', true, 1], ['lineare', false, 1], ['lineare', false, 4], ['meno', false, 2], ['radice', true, 1]])
    const d = due(r, che)
    const s = somma(d.cr)
    const f = quad ? cr(s.p * 2) : s
    const M = master(a, 2, f)
    const fin = quad ? 'n^2' : 'n'
    const conto = d.cr.p === 1 ? `$\\sum_{i=1}^{${fin}} i = \\frac{${fin}(${fin}+1)}{2} = \\Theta(${tn(f)})$` : `$\\sum_{i=1}^{${fin}} \\sqrt i = \\Theta((${fin})^{3/2}) = \\Theta(${tn(f)})$`
    return {
      codice: [...funz('mystery1', ['x = 0', `for i = 1, …, ${quad ? 'n²' : 'n'} do`, '  x = x + mystery2(i)', `return ${chiamate('mystery1', 'n/2', a)} + x`]), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d),
        { k: 'scelta', t: 'Quanto costa in tutto il ciclo di `mystery1`?', ...scegliClasse(r, f, [cr(quad ? 2 : 1), cr(3), QUA]), punti: 1.5, aiuto: `Al giro $i$ la chiamata riceve $i$. Somma i costi per $i$ da 1 a $${fin}$.`, perche: `${conto}.` },
        ricUno(a, 'n/2', f, `Il resto è il ciclo, che costa ${th(f)}.`),
        chiudi(r, M.ris, M.testo, [f]),
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Il ciclo di mystery1.** Al giro $i$ si chiama \`mystery2(i)\`, quindi il costo è ${conto}.\n\n**Costo di mystery1.** $T(n) = ${a === 1 ? '' : a}T(n/2) + \\Theta(${tn(f)})$. ${M.testo}`,
      finali: [{ cr: M.ris, conta: dividi(a, 2, (n) => vale(f, n)), fino: LONTANO }],
    }
  },
]

/* ------------------------------------------------- 2. cicli che chiamano funzioni */
const cicli: ((r: Rng) => Mistero)[] = [
  // for i = 1..n
  (r) => {
    const d = due(r, r.pick<CheDue>(['log', 'lineare', 'linciclo', 'radice', 'quadciclo', 'nlogn']))
    const f = somma(d.cr)
    const conto = d.cr.q === 1 && !d.cr.p ? '$\\sum_{i=1}^{n} \\log i = \\log n! = \\Theta(n \\log n)$' : `$\\sum_{i=1}^{n} ${tn(d.cr, 'i')} = \\Theta(${tn(f)})$`
    return semplice(r, d, ['x = 0', 'for i = 1, …, n do', '  x = x + mystery2(i)', 'return x'], f, `Al giro $i$ la chiamata riceve $i$ e costa $\\Theta(${tn(d.cr, 'i')})$. Sommando, ${conto}.`, 'Che input riceve `mystery2` al giro $i$?', ['$i$', '$n$', '$n/i$', '$\\log i$'], '`mystery2(i)` riceve l’indice del ciclo, che cambia a ogni giro.', [d.cr, cr(d.cr.p + 1, d.cr.q ? 0 : 1)], (n) => { let s = 0; for (let i = 1; i <= n; i++) s += d.conta(i); return s })
  },
  // for i = 1..log n
  (r) => {
    const d = due(r, r.pick<CheDue>(['trucco', 'linciclo', 'lineare', 'quadciclo']))
    const f = cr(0, d.cr.p + 1)
    return semplice(r, d, ['x = 0', 'for i = 1, …, log n do', '  x = x + mystery2(i)', 'return x'], f, `Il ciclo fa $\\log n$ giri e al giro $i$ costa $\\Theta(${tn(d.cr, 'i')})$. La somma fino a $\\log n$ è ${d.cr.p === 1 ? '$\\frac{\\log n(\\log n + 1)}{2}$' : '$\\Theta((\\log n)^3)$'}, quindi ${th(f)}.`, 'Quanti giri fa il ciclo?', ['$\\Theta(\\log n)$', '$\\Theta(n)$', '$\\Theta(n \\log n)$', '$\\Theta(\\sqrt n)$'], 'L’indice arriva fino a $\\log n$, crescendo di 1.', [LOG, NLN, cr(0, 2), LIN], (n) => { let s = 0; for (let i = 1; i <= Math.log2(n); i++) s += 1 + d.conta(i); return s })
  },
  // raddoppio
  (r) => {
    const d = due(r, r.pick<CheDue>(['log', 'log', 'log', 'lineare']))
    const lin = d.cr.p === 1
    const f = lin ? espo(2) : QUA
    return semplice(r, d, ['x = 1', 'y = 0', 'for i = 1, …, n do', '  x = 2 × x', '  y = y + mystery2(x)', 'return y'], f, lin ? 'Al giro $i$ la chiamata riceve $2^i$ e costa $\\Theta(2^i)$. La somma $2 + 4 + \\dots + 2^n = 2^{n+1} - 2$ fa $\\Theta(2^n)$.' : 'Al giro $i$ la chiamata riceve $2^i$ e costa $\\Theta(\\log 2^i) = \\Theta(i)$. La somma $1 + 2 + \\dots + n$ fa $\\Theta(n^2)$.', 'Che input riceve `mystery2` al giro $i$?', ['$2^i$', '$2i$', '$i^2$', '$i$'], '`x` parte da 1 e raddoppia a ogni giro, quindi al giro $i$ vale $2^i$.', [NLN, LIN, QUA, espo(2)], (n) => { let s = 0; for (let i = 1; i <= n; i++) s += d.conta(2 ** i); return s }, 512)
  },
  // while che divide, con la chiamata dentro
  (r) => {
    const B = r.pick([2, 3])
    const d = due(r, r.pick<CheDue>(['linciclo', 'lineare', 'meno', 'quadciclo']))
    const f = cr(0, d.cr.p + 1)
    return semplice(r, d, ['x = 0', 'res = 1', 'while n ≥ 1 do', `  n = n/${B}`, '  x = x + 1', '  res = res + mystery2(2 × x)', 'return res'], f, `Il ciclo fa $\\Theta(\\log n)$ giri e \`x\` conta i giri, quindi le chiamate ricevono $2, 4, 6, \\dots, 2\\log n$. La somma dei costi è ${d.cr.p === 1 ? '$\\Theta(1 + 2 + \\dots + \\log n)$' : '$\\Theta(1^2 + 2^2 + \\dots + \\log^2 n)$'}, cioè ${th(f)}.`, 'Quanto vale `x` alla fine del ciclo?', ['$\\Theta(\\log n)$', '$\\Theta(n)$', '$\\Theta(\\sqrt n)$', '$\\Theta(n \\log n)$'], `Dopo $k$ giri \`n\` vale $n/${B}^k$, e il ciclo si ferma quando scende sotto 1, cioè per $k > \\log_{${B}} n$.`, [LOG, cr(0, 2), NLN, LIN], (n) => { let s = 0; let x = 0; while (n >= 1) { n = Math.floor(n / B); x++; s += 1 + d.conta(2 * x) } return s })
  },
  // while che divide, con la chiamata dopo
  (r) => {
    const d = due(r, r.pick<CheDue>(['quadciclo', 'quadciclo', 'linciclo', 'log']))
    const f = d.cr.p === 2 ? cr(0, 2) : LOG
    return semplice(r, d, ['x = 0', 'while n ≥ 1 do', '  n = n/2', '  x = x + 1', 'return mystery2(x)'], f, `Il ciclo costa $\\Theta(\\log n)$ e lascia $x = \\Theta(\\log n)$. ${d.cr.p === 2 ? 'La chiamata costa $\\Theta(x^2) = \\Theta(\\log^2 n)$ e domina.' : d.cr.p === 1 ? 'La chiamata costa $\\Theta(x) = \\Theta(\\log n)$, quanto il ciclo.' : 'La chiamata costa $\\Theta(\\log x) = \\Theta(\\log \\log n)$, meno del ciclo, che quindi domina.'}`, 'Che input riceve `mystery2`?', ['$\\Theta(\\log n)$, il numero di giri del ciclo', '$\\Theta(n)$', '1, perché `n` è stato dimezzato fino in fondo', '$\\Theta(n^2)$'], '`x` cresce di 1 a ogni giro, e i giri sono quante volte si può dimezzare $n$.', [d.cr, LOG, cr(0, 2), QUA], (n) => { let x = 0; while (n >= 1) { n = Math.floor(n / 2); x++ } return x + d.conta(x) })
  },
  // n / i
  (r) => {
    const d = due(r, r.pick<CheDue>(['lineare', 'lineare', 'linciclo']))
    const enorme = r.next() < 0.5
    return semplice(r, d, ['x = 0', 'for i = 2, …, n do', `  x = x + mystery2(${enorme ? '2¹⁰⁰ × ' : ''}n/i)`, 'return x'], NLN, `Al giro $i$ la chiamata costa $\\Theta(n/i)$${enorme ? ', perché $2^{100}$ è una costante' : ''}. La somma è $n \\sum_{i=2}^{n} \\frac{1}{i}$, e la serie armonica cresce come $\\ln n$, quindi $\\Theta(n \\log n)$.`, 'Quanto vale $\\sum_{i=2}^{n} \\frac{1}{i}$?', ['$\\Theta(\\log n)$', '$\\Theta(n)$', '$\\Theta(1)$', '$\\Theta(\\sqrt n)$'], 'È la serie armonica, che cresce come il logaritmo naturale.', [LIN, QUA, LOG], (n) => { let s = 0; for (let i = 2; i <= n; i++) s += d.conta(Math.floor(n / i)); return s })
  },
  // log(i^100)
  (r) => {
    const E = r.pick([100, 50, 10])
    const d = due(r, r.pick<CheDue>(['lineare', 'lineare', 'quadciclo']))
    const f = cr(1, d.cr.p)
    const su = ({ 100: '¹⁰⁰', 50: '⁵⁰', 10: '¹⁰' } as Record<number, string>)[E]
    return semplice(r, d, ['x = 0', 'for i = 1, …, n do', `  x = x + mystery2(log(i${su}))`, 'return x'], f, `Al giro $i$ la chiamata riceve $\\log i^{${E}} = ${E} \\log i$ e costa $\\Theta(${d.cr.p === 1 ? '\\log i' : '\\log^2 i'})$. ${d.cr.p === 1 ? '$\\sum_{i=1}^{n} \\log i = \\log n! = \\Theta(n \\log n)$.' : 'Sommando $n$ termini, di cui almeno metà vale $\\Theta(\\log^2 n)$, si ha $\\Theta(n \\log^2 n)$.'}`, `Come si semplifica $\\log i^{${E}}$?`, [`$${E} \\log i$`, `$(\\log i)^{${E}}$`, `$${E}\\, i$`, `$\\log i + ${E}$`], 'L’esponente di un logaritmo esce come fattore, e i fattori costanti spariscono dentro il $\\Theta$.', [LIN, NLN, QUA, cr(1, 2)], (n) => { let s = 0; for (let i = 1; i <= n; i++) s += d.conta(Math.floor(E * Math.log2(i))); return s })
  },
  // l'indice raddoppia, la chiamata è sempre la stessa
  (r) => {
    const d = due(r, r.pick<CheDue>(['linciclo', 'lineare', 'quadciclo', 'radice']))
    const f: Cr = { ...d.cr, q: 1 }
    return semplice(r, d, ['i = 1', 'j = 0', 'while i ≤ n do', '  i = 2 × i', '  j = j + mystery2(n/2) + mystery2(n/2)', 'return j'], f, `L’indice raddoppia, quindi i giri sono $\\Theta(\\log n)$. Ogni giro costa $2\\,T'(n/2) = \\Theta(${tn(d.cr)})$, sempre uguale, e il totale è ${th(f)}.`, 'Quanti giri fa il `while`?', ['$\\Theta(\\log n)$', '$\\Theta(n)$', '$\\Theta(n/2)$', '$\\Theta(\\sqrt n)$'], '`i` vale $1, 2, 4, 8, \\dots$ e dopo $k$ giri vale $2^k$. Supera $n$ quando $k > \\log_2 n$.', [d.cr, somma(d.cr)], (n) => { let s = 0; for (let i = 1; i <= n; i *= 2) s += 1 + 2 * d.conta(Math.floor(n / 2)); return s }, LONTANO)
  },
]
function mescola(r: Rng, opz: string[]): { opz: string[]; ok: number } {
  const x = r.shuffle(opz)
  return { opz: x, ok: x.indexOf(opz[0]) }
}
function semplice(r: Rng, d: Due, corpo: string[], f: Cr, perche: string, domanda: string, opz: string[], perche2: string, vicine: Cr[], conta: (n: number) => number, fino?: number): Mistero {
  return {
    codice: [...senzaBase('mystery1', corpo), '', ...funz('mystery2', d.corpo)],
    passi: [...passiDue(r, d).map((p) => ({ ...p, punti: 2 })), { k: 'scelta', t: `Ora \`mystery1\`. ${domanda}`, ...mescola(r, opz), punti: 1.5, perche: perche2 }, { ...chiudi(r, f, perche, vicine), punti: 2.5, aiuto: 'Scrivi il costo di un giro qualsiasi, poi somma su tutti i giri.' }],
    soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Costo di mystery1.** ${perche2} ${perche}`,
    finali: [{ cr: f, conta, fino }],
  }
}

/* ------------------------------------------------- 3. caso ottimo e caso pessimo */
const casi: ((r: Rng) => Mistero)[] = [
  (r) => {
    const a = r.pick([2, 3, 4])
    const chiam = ['mystery(A, a, b)', 'mystery(A, b + 1, c)', "mystery(A, a', c')", "mystery(A, a', c')"].slice(0, a)
    const O = master(a, 2, LIN)
    const P = master(a, 2, QUA)
    return {
      codice: ['function mystery(Array A[1..n], Int a, Int c)', '  if a < c then', '    b = (a + c)/2', "    a' = (a + b)/2          ▷ metà della prima parte", "    c' = (b + 1 + c)/2      ▷ metà della seconda", "    insertionsort(A, a', c')", ...chiam.map((x) => `    ${x}`)],
      passi: [
        { k: 'scelta', t: "Il pezzo di array da `a'` a `c'` è lungo circa $n/2$. Quanto costa ordinarlo con InsertionSort nel caso **ottimo**?", ...scegliClasse(r, LIN, [NLN, QUA, LOG]), punti: 1, perche: 'Se il pezzo è già ordinato InsertionSort fa un confronto per elemento e nessuno spostamento, quindi $\\Theta(n/2) = \\Theta(n)$.' },
        { k: 'ricorrenza', t: 'Scrivi la ricorrenza di `mystery` nel caso ottimo.', nome: 'T', ok: [String(a), 'n/2', 'n'], argomenti: DIM, resti: resti(), punti: 1.5, aiuto: 'Conta le chiamate a `mystery` nel corpo, e guarda quanto è lungo ogni pezzo.', perche: `Le chiamate ricorsive sono ${a}, tutte su pezzi lunghi $n/2$.` },
        { k: 'scelta', t: 'Quanto costa nel caso ottimo?', ...scegliClasse(r, O.ris, [LIN, NLN, QUA]), punti: 1.5, perche: O.testo },
        { k: 'scelta', t: 'E nel caso **pessimo**, quando InsertionSort lavora ogni volta su un pezzo ordinato al contrario?', ...scegliClasse(r, P.ris, [QUA, cr(2, 1), cr(3)]), punti: 2, aiuto: 'Cambia solo il resto, che diventa $\\Theta(n^2)$. Rifai il confronto fra $\\alpha$ e $\\beta$.', perche: `InsertionSort nel caso pessimo costa $\\Theta(n^2)$ e la ricorrenza diventa $T(n) = ${a}T(n/2) + \\Theta(n^2)$. ${P.testo}` },
        { k: 'scelta', t: 'Se $a \\ge c$ la funzione finisce subito, in tempo costante. È questo il caso ottimo?', ...mescola(r, ['No, quello è solo un input piccolo', 'Sì, il caso ottimo costa $\\Theta(1)$']), punti: 2, perche: 'Il caso ottimo si cerca fra tutti gli input di dimensione $n$, con $n$ grande quanto si vuole. Un array di un elemento è un input piccolo, non un input fortunato.' },
      ],
      soluzione: `La funzione chiama InsertionSort su un pezzo lungo $n/2$ e poi sé stessa ${a} volte su pezzi lunghi $n/2$. Il suo costo dipende da quello di InsertionSort.\n\n**Caso ottimo.** InsertionSort trova ogni volta il pezzo già ordinato e costa $\\Theta(n)$. La ricorrenza è $T(n) = ${a}T(n/2) + \\Theta(n)$. ${O.testo}\n\n**Caso pessimo.** InsertionSort costa $\\Theta(n^2)$ e la ricorrenza è $T(n) = ${a}T(n/2) + \\Theta(n^2)$. ${P.testo}\n\nLa terminazione immediata per $a \\ge c$ non è il caso ottimo, perché riguarda solo input di dimensione costante.`,
      finali: [{ cr: O.ris, conta: dividi(a, 2, (n) => n), fino: LONTANO }, { cr: P.ris, conta: dividi(a, 2, (n) => n * n), fino: LONTANO }],
    }
  },
]

/* ------------------------------------------------- 4. dentro c'è una struttura dati */
const strutture: ((r: Rng) => Mistero)[] = [
  // inserimenti o ricerche in due strutture diverse
  (r) => {
    const v = r.pick(['alberi', 'array', 'ricerca'])
    const d = due(r, 'log')
    const [A, B] = v === 'array' ? ['`A` è ordinato e `search` fa una ricerca binaria', '`A` non è ordinato e `search` fa una ricerca lineare'] : ['`T` è un albero binario di ricerca', '`T` è un albero AVL']
    const [ca, cb] = v === 'array' ? [NLN, QUA] : [QUA, NLN]
    const corpo =
      v === 'alberi'
        ? ['T = Tree()', 'for i = 1, …, n do', '  insert(T, i, mystery2(i))']
        : v === 'array'
          ? ['k = 0', 'for i = 1, …, n do', '  if search(A, mystery2(i)) then', '    k = k + 1', 'return k']
          : ['n = countnodes(T)          ▷ visita in post-ordine', 'k = 0', 'for i = 1, …, n do', '  if search(T, mystery2(i)) then', '    k = k + 1', 'return k']
    const perA = v === 'alberi' ? 'Le chiavi arrivano in ordine crescente, quindi l’albero diventa una lista. L’inserimento numero $i$ scende per $i$ nodi, e $1 + 2 + \\dots + n = \\Theta(n^2)$.' : v === 'array' ? 'Ogni ricerca binaria costa $\\Theta(\\log n)$ nel caso pessimo. Con $n$ ricerche si arriva a $\\Theta(n \\log n)$, quanto le chiamate a `mystery2`.' : 'Un BST può essere alto quanto il numero dei nodi. Ogni ricerca costa $\\Theta(n)$ nel caso pessimo, e $n$ ricerche costano $\\Theta(n^2)$.'
    const perB = v === 'alberi' ? 'Un AVL con $i$ nodi è alto $\\Theta(\\log i)$, quindi l’inserimento numero $i$ costa $\\Theta(\\log i)$ e in tutto si ha $\\Theta(\\log n!) = \\Theta(n \\log n)$.' : v === 'array' ? 'Ogni ricerca lineare costa $\\Theta(n)$ nel caso pessimo, quando il valore non c’è. Con $n$ ricerche si arriva a $\\Theta(n^2)$.' : 'Un AVL è sempre alto $\\Theta(\\log n)$, quindi $n$ ricerche costano $\\Theta(n \\log n)$.'
    const arg = v === 'array' ? 'Array A[1..n]' : v === 'alberi' ? 'Int n' : 'Tree T'
    return {
      codice: [...senzaBase('mystery1', corpo, arg), '', ...funz('mystery2', d.corpo)],
      passi: [
        ...passiDue(r, d).map((p) => ({ ...p, punti: 1 })),
        { k: 'scelta', t: 'Quanto costano in tutto le $n$ chiamate a `mystery2`?', ...scegliClasse(r, NLN, [LOG, LIN, QUA]), punti: 2, aiuto: 'La somma dei logaritmi è il logaritmo del prodotto.', perche: '$\\sum_{i=1}^{n} \\log i = \\log n! = \\Theta(n \\log n)$.' },
        { k: 'scelta', t: `Quanto costa \`mystery1\` nel caso pessimo se ${A}?`, ...scegliClasse(r, ca, [NLN, QUA, cr(2, 1)]), punti: 2, perche: `${perA}${v === 'ricerca' ? ' Contare i nodi aggiunge solo $\\Theta(n)$.' : ''}` },
        { k: 'scelta', t: `E se ${B}?`, ...scegliClasse(r, cb, [NLN, QUA, LIN]), punti: 2, perche: `${perB} Si somma $\\Theta(n \\log n)$ per \`mystery2\`, e il totale è ${th(cb)}.` },
      ],
      soluzione: `**Costo di mystery2.** $${d.corta}$. ${d.spiega}\n\n**Le chiamate a mystery2.** Il ciclo ne fa $n$, con input $1, 2, \\dots, n$. In tutto $\\sum_{i=1}^{n} \\log i = \\log n! = \\Theta(n \\log n)$.\n\n**Se ${A}.** ${perA} Sommando le chiamate a \`mystery2\`, il costo è ${th(ca)}.\n\n**Se ${B}.** ${perB} Il costo totale è ${th(cb)}.`,
      finali: [
        { cr: ca, conta: (n) => { let s = 0; for (let i = 1; i <= n; i++) s += d.conta(i) + (v === 'alberi' ? i : v === 'array' ? Math.log2(n) : n); return s } },
        { cr: cb, conta: (n) => { let s = 0; for (let i = 1; i <= n; i++) s += d.conta(i) + (v === 'alberi' ? Math.log2(i + 1) : v === 'array' ? n : Math.log2(n)); return s } },
      ],
    }
  },
  // heap: costruzione lineare ed estrazioni poche
  (r) => {
    const v = r.pick(['doppio', 'tutti'])
    const f = v === 'doppio' ? LIN : NLN
    return {
      codice: ['function mystery(Array A[1..n])', '  heapify(A)', '  i = 1', '  while i ≤ n do', '    print(findMax(A))', '    deleteMax(A)', v === 'doppio' ? '    i = i + i' : '    i = i + 1'],
      passi: [
        { k: 'scelta', t: 'Quanto costa `heapify(A)`?', ...scegliClasse(r, LIN, [NLN, LOG, QUA]), punti: 2, aiuto: 'La sua ricorrenza è $T(n) = 2T(n/2) + O(\\log n)$.', perche: 'Con $T(n) = 2T(n/2) + O(\\log n)$ si ha $\\alpha = 1$ e il resto cresce meno di $n$, quindi $\\Theta(n)$.' },
        { k: 'scelta', t: 'Quanti giri fa il `while`?', ...scegliClasse(r, v === 'doppio' ? LOG : LIN, [LOG, LIN, RAD]), punti: 2, perche: v === 'doppio' ? '`i` raddoppia a ogni giro, quindi i giri sono $\\Theta(\\log n)$.' : '`i` cresce di 1, quindi i giri sono $n$.' },
        { k: 'scelta', t: 'Quanto costa un giro del `while`, nel caso pessimo?', ...mescola(r, ['$O(\\log n)$, per `deleteMax`', '$O(1)$, il massimo è in cima', '$O(n)$, per cercare il massimo', '$O(n \\log n)$']), punti: 2, perche: '`findMax` costa $O(1)$. `deleteMax` sposta l’ultimo elemento in radice e lo fa scendere, in $O(\\log n)$.' },
        { ...chiudi(r, f, v === 'doppio' ? 'Il ciclo costa $O(\\log n \\cdot \\log n) = O(\\log^2 n)$, che cresce meno di $n$. Domina `heapify`, quindi $\\Theta(n)$.' : 'Il ciclo costa $\\log n + \\log(n-1) + \\dots = \\Theta(n \\log n)$ e domina su `heapify`. È HeapSort.', [NLN, LIN, cr(0, 2), QUA], 'Quindi quanto costa `mystery`?'), punti: 2 },
      ],
      soluzione: `\`heapify\` trasforma l’array in un max-heap in $\\Theta(n)$. ${v === 'doppio' ? 'Nel ciclo \`i\` raddoppia, quindi i giri sono $\\Theta(\\log n)$. In ognuno `findMax` costa $O(1)$ e `deleteMax` costa $O(\\log n)$, perché l’heap non ha mai più di $n$ elementi. Il ciclo costa $O(\\log^2 n)$.\n\nVisto che $\\log n = O(n^{1/2})$, si ha $\\log^2 n = O(n)$. Il costo totale è $T(n) = \\Theta(n) + O(\\log^2 n) = \\Theta(n)$.' : 'Il ciclo fa $n$ giri e in ognuno `deleteMax` costa $O(\\log n)$. In tutto $\\log n + \\log(n-1) + \\dots + \\log 1 = \\log n! = \\Theta(n \\log n)$.\n\nIl costo totale è $T(n) = \\Theta(n) + \\Theta(n \\log n) = \\Theta(n \\log n)$.'}`,
      finali: [{ cr: f, conta: (n) => { let s = 2 * n; let h = n; for (let i = 1; i <= n; i = v === 'doppio' ? 2 * i : i + 1) s += Math.log2(Math.max(2, h--)); return s } }],
    }
  },
  // union-find
  (r) => {
    const qf = r.next() < 0.5
    const B = r.pick([2, 4])
    const f = qf ? NLN : LIN
    const nome = qf ? 'QuickFind' : 'QuickUnion con euristica sul rango'
    return {
      codice: ['function mystery(Int n) → Int', '  UnionFind UF', '  for j = 1, …, n do UF.makeSet(j)', '  u = 1', '  v = n', '  while u ≤ n do', '    UF.union(UF.find(u), UF.find(v))', `    u = ${B} × u`, '    v = v/2', '  return UF.find(1)'],
      passi: [
        { k: 'scelta', t: `La struttura è realizzata con **${nome}**. Quanto costa il ciclo \`for\` iniziale?`, ...scegliClasse(r, LIN, [LOG, NLN]), punti: 1.5, perche: 'Sono $n$ `makeSet`, ognuna di costo costante.' },
        { k: 'scelta', t: 'Quanti giri fa il `while`?', ...scegliClasse(r, LOG, [LIN, RAD]), punti: 1.5, perche: `\`u\` si moltiplica per ${B} a ogni giro, quindi i giri sono $\\Theta(\\log n)$.` },
        { k: 'scelta', t: 'Quanto costa un giro del `while`, nel caso pessimo?', ...mescola(r, qf ? ['$O(n)$, per la `union`', '$O(1)$', '$O(\\log n)$, per le `find`', '$O(n^2)$'] : ['$O(\\log n)$, per le `find`', '$O(1)$', '$O(n)$, per la `union`', '$O(n \\log n)$']), punti: 2.5, aiuto: qf ? 'In QuickFind la `find` è immediata, ma unire due insiemi vuol dire aggiornare i puntatori di uno dei due.' : 'In QuickUnion la `union` sposta un puntatore solo. La `find` risale fino alla radice.', perche: qf ? 'Con QuickFind `find` costa $O(1)$ e `union` $O(n)$, perché cambia il padre a tutti gli elementi di un insieme.' : 'Con l’euristica sul rango gli alberi sono alti al più $\\log n$, quindi `find` costa $O(\\log n)$. La `union` costa $O(1)$.' },
        { ...chiudi(r, f, qf ? 'Il `while` costa $O(\\log n) \\cdot O(n) = O(n \\log n)$ e domina sul `for`.' : 'Il `while` costa $O(\\log n \\cdot \\log n) = O(\\log^2 n)$, che cresce meno di $n$. Domina il `for`.', [LIN, NLN, cr(0, 2)], 'Quindi quanto costa `mystery` nel caso pessimo?'), punti: 2.5 },
      ],
      soluzione: `Il \`for\` fa $n$ \`makeSet\` di costo costante, in tutto $\\Theta(n)$. Nel \`while\` la variabile \`u\` si moltiplica per ${B}, quindi i giri sono $\\Theta(\\log n)$.\n\n${qf ? 'Con QuickFind `find` costa $O(1)$ e `union` costa $O(n)$ nel caso pessimo. Il `while` costa quindi $O(n \\log n)$, e la `find` finale $O(1)$.\n\n$T(n) = \\Theta(n) + O(n \\log n) + O(1) = O(n \\log n)$.' : 'Con QuickUnion ed euristica sul rango `union` costa $O(1)$ e `find` costa $O(\\log n)$. Il `while` costa quindi $O(\\log^2 n)$, e la `find` finale $O(\\log n)$.\n\nVisto che $\\log^2 n = O(n)$, $T(n) = \\Theta(n) + O(\\log^2 n) = \\Theta(n)$.'}`,
      finali: [{ cr: f, conta: (n) => { let s = n; for (let u = 1; u <= n; u *= B) s += qf ? n : 2 * Math.log2(n); return s }, fino: LONTANO }],
    }
  },
  // la lista usata come pila o come coda
  (r) => {
    const prima = r.next() < 0.6 // si inserisce prima x − 1 e poi x/2
    const pila = prima ? LOG : LIN
    const [i1, i2] = prima ? ['x − 1', 'x/2'] : ['x/2', 'x − 1']
    const estratti = prima ? 'n, n/2, n/4, \\dots, 1' : 'n, n-1, n-2, \\dots, 1'
    return {
      codice: ['function mystery(Int n) → Int', '  L = lista vuota', '  insert(L, n)', '  while L ≠ NIL do', '    x = head_delete(L)', '    if x ≤ 1 then', '      return x', '    else', `      insert(L, ${i1})`, `      insert(L, ${i2})          ▷ divisione intera`],
      passi: [
        { k: 'scelta', t: 'Se `insert` aggiunge **in testa**, la lista si comporta come una pila. Quale valore si estrae subito dopo `n`?', ...mescola(r, prima ? ['`n/2`', '`n − 1`', '`n`', '1'] : ['`n − 1`', '`n/2`', '`n`', '1']), punti: 2, aiuto: 'In una pila esce l’ultimo entrato.', perche: `Entra per ultimo \`${i2.replace('x', 'n')}\`, quindi esce per primo.` },
        { k: 'scelta', t: 'Quanto costa allora `mystery`, con la pila?', ...scegliClasse(r, pila, [LOG, LIN, QUA]), punti: 2, perche: `Le estrazioni sono $${estratti}$. ${prima ? 'A ogni giro il valore si dimezza, e dopo $\\Theta(\\log n)$ giri è arrivato a 1.' : 'A ogni giro il valore cala di 1, quindi servono $\\Theta(n)$ giri.'} Ogni giro costa $O(1)$.` },
        { k: 'scelta', t: 'Se invece `insert` aggiunge **in coda**, in che ordine escono i valori?', ...mescola(r, ['Livello per livello nell’albero in cui ogni `x` ha figli `x − 1` e `x/2`', 'Sempre dimezzando', 'Dal più piccolo al più grande', 'Sempre calando di 1']), punti: 1.5, aiuto: 'Disegna un albero binario. La radice è `n`, e ogni nodo ha come figli i due valori che inserisce.', perche: 'È una visita in ampiezza di quell’albero. Prima di arrivare a un livello si estraggono tutti i valori dei livelli sopra.' },
        { k: 'scelta', t: 'Quanto costa `mystery` con la coda?', ...scegliClasse(r, LIN, [LOG, NLN, QUA, espo(2)]), punti: 2.5, aiuto: 'Il primo 1 si trova seguendo sempre `x/2`. A che profondità sta, e quanti nodi ci sono sopra?', perche: 'Il primo valore $\\le 1$ sta a profondità $\\log_2 n$, in fondo al ramo che dimezza sempre. Sopra di lui ci sono $1 + 2 + 4 + \\dots + 2^{\\log_2 n} = 2n - 1$ nodi, quindi $\\Theta(n)$ estrazioni.' },
      ],
      soluzione: `Ogni giro del \`while\` costa $O(1)$, quindi conta quante estrazioni servono per trovare un valore $\\le 1$. I valori inseriti formano un albero binario con radice $n$ in cui ogni $x$ ha come figli $x - 1$ e $x/2$.\n\n**Come pila.** Esce sempre l’ultimo inserito, cioè \`${i2}\`. Le estrazioni sono $${estratti}$, e il costo è ${th(pila)}.\n\n**Come coda.** I valori escono livello per livello. Il primo valore $\\le 1$ è in fondo al ramo che dimezza sempre, a profondità $\\log_2 n$. Prima vanno estratti tutti i nodi dei livelli precedenti, che sono $\\sum_{i=0}^{\\log_2 n} 2^i = 2^{\\log_2 n + 1} - 1 = 2n - 1$. Il costo è $\\Theta(n)$.`,
      finali: [
        { cr: pila, conta: (n) => simulaLista(n, prima, true) },
        { cr: LIN, conta: (n) => simulaLista(n, prima, false) },
      ],
    }
  },
]
function simulaLista(n: number, prima: boolean, pila: boolean): number {
  const L = [n]
  let testa = 0
  for (let giri = 1; ; giri++) {
    const x = pila ? L.pop()! : L[testa++]
    if (x <= 1) return giri
    const [a, b] = prima ? [x - 1, Math.floor(x / 2)] : [Math.floor(x / 2), x - 1]
    L.push(a, b)
  }
}

/* ------------------------------------------------- 5. funzioni che si chiamano a vicenda */
const mutui: ((r: Rng) => Mistero)[] = [
  (r) => {
    const v = r.pick([0, 1, 2])
    if (v === 0) {
      // cicli lineari, input che cala di 1
      const stesso = r.next() < 0.5
      const arg = stesso ? 'n' : 'n − 1'
      const passo = stesso ? 1 : 2
      return {
        codice: [...funz('mystery1', ['v = 0', 'for i = 1, …, n do', '  v = v + i', `return v + mystery2(${arg})`], 'n ≤ 1'), '', ...funz('mystery2', ['w = 0', 'for j = m, …, 1 do', '  w = w + j', 'return w + mystery1(m − 1)'], 'm ≤ 1', '1', 'Int m')],
        passi: [
          { k: 'scelta', t: 'Scrivi le due ricorrenze, poi sostituisci quella di `mystery2` dentro quella di `mystery1`. Che cosa ottieni?', ...mescola(r, [`$T(n) = T(n-${passo}) + \\Theta(n)$`, `$T(n) = 2T(n-1) + \\Theta(n)$`, '$T(n) = T(n/2) + \\Theta(n)$', `$T(n) = T(n-${passo}) + \\Theta(1)$`]), punti: 3, aiuto: `$T(n) = \\Theta(n) + T'(${stesso ? 'n' : 'n-1'})$ e $T'(m) = \\Theta(m) + T(m-1)$.`, perche: `$T(n) = \\Theta(n) + T'(${stesso ? 'n' : 'n-1'})$ e $T'(m) = \\Theta(m) + T(m-1)$. Sostituendo, $T(n) = \\Theta(n) + \\Theta(n) + T(n-${passo}) = T(n-${passo}) + \\Theta(n)$.` },
          { k: 'scelta', t: 'Come si risolve?', ...mescola(r, ['Per iterazione', 'Con il Master Theorem']), punti: 1.5, perche: 'L’input cala di una costante, quindi si itera.' },
          { ...chiudi(r, QUA, `Iterando, $T(n) = \\Theta(n) + \\Theta(n-${passo}) + \\Theta(n-${2 * passo}) + \\dots$, una somma di $\\Theta(n)$ termini che fa $\\Theta(n^2)$.`, [NLN, LIN, espo(2)]), punti: 3.5 },
        ],
        soluzione: `Siano $T(n)$ e $T'(m)$ i costi di \`mystery1\` e \`mystery2\`. Le funzioni si chiamano a vicenda, quindi\n\n$$T(n) = \\Theta(n) + T'(${stesso ? 'n' : 'n-1'}), \\qquad T'(m) = \\Theta(m) + T(m-1)$$\n\nSostituendo la seconda nella prima si ha $T(n) = T(n-${passo}) + \\Theta(n)$. Si itera fino al caso base. La somma $\\Theta(n) + \\Theta(n-${passo}) + \\dots + \\Theta(1)$ vale $\\Theta(n^2)$, quindi $T(n) = \\Theta(n^2)$.`,
        finali: [{ cr: QUA, conta: (n) => { let s = 0; for (let k = n; k > 1; k -= passo) s += 2 * k; return s } }],
      }
    }
    if (v === 1) {
      // tre mezze chiamate nascoste
      const extra = r.pick([1, 2])
      const a = extra + 1
      const M = master(a, 2, QUA)
      return {
        codice: [...funz('mystery1', ['v = 0', 'for i = 1, …, n do', '  for j = n, …, 1 do', '    v = v + i − j', `return v + ${extra === 2 ? 'mystery1(n/2) − ' : ''}mystery2(n)`], 'n ≤ 1'), '', 'function mystery2(Int m) → Int', '  x = mystery1(m/2)', extra === 2 ? '  return 2 × x − mystery1(m/2)' : '  return 2 × x − mystery1(m/2)'],
        passi: [
          { k: 'scelta', t: 'Quante volte in tutto `mystery1(n)` finisce per chiamare `mystery1(n/2)`, contando anche quelle fatte da `mystery2`?', ...mescola(r, [String(extra === 2 ? 3 : 2), '1', '4', extra === 2 ? '2' : '3']), punti: 2, aiuto: '`mystery2(n)` chiama `mystery1(n/2)` due volte. Il `2 × x` riusa un risultato già calcolato.', perche: `\`mystery2(n)\` fa due chiamate a \`mystery1(n/2)\`${extra === 2 ? ', e una terza parte direttamente da `mystery1`' : ''}. Il prodotto $2 \\times x$ non è una chiamata.` },
          { k: 'ricorrenza', t: 'Scrivi la ricorrenza di `mystery1`, dopo aver sostituito `mystery2`.', nome: 'T', ok: [String(extra === 2 ? 3 : 2), 'n/2', 'n²'], argomenti: DIM, resti: resti(), punti: 2.5, perche: `I due cicli annidati costano $\\Theta(n^2)$, e le chiamate su $n/2$ sono ${extra === 2 ? 'tre' : 'due'}.` },
          { ...chiudi(r, QUA, master(extra === 2 ? 3 : 2, 2, QUA).testo, [cr(2, 1), cr(3), NLN]), punti: 3.5 },
        ],
        soluzione: `Sia $T'(m)$ il costo di \`mystery2\`. Fa due chiamate a \`mystery1(m/2)\`, quindi $T'(m) = 2T(m/2) + \\Theta(1)$.\n\nIn \`mystery1\` i due cicli annidati costano $\\Theta(n^2)$, e ci sono ${extra === 2 ? 'una chiamata a \`mystery1(n/2)\` e ' : ''}una chiamata a \`mystery2(n)\`. Sostituendo, $T(n) = ${extra === 2 ? 3 : 2}T(n/2) + \\Theta(n^2)$.\n\n${master(extra === 2 ? 3 : 2, 2, QUA).testo}`,
        finali: [{ cr: M.ris, conta: dividi(extra === 2 ? 3 : 2, 2, (n) => n * n), fino: LONTANO }],
      }
    }
    // lavoro costante, dimezzando a turno
    const doppia = r.next() < 0.5
    const a = doppia ? 4 : 2
    const M = master(a, 4, UNO)
    const M2 = master(a, 4, LIN)
    const ciclo = r.next() < 0.5
    const fin = ciclo ? M2 : M
    return {
      codice: [...funz('mystery1', [...(ciclo ? ['v = 0', 'for i = 1, …, n do', '  v = v + i'] : ['v = n']), `return v + ${chiamate('mystery2', 'n/2', doppia ? 2 : 1)}`], 'n ≤ 1'), '', ...funz('mystery2', ['return mystery1(m/2) + mystery1(m/2) + 1'], 'm ≤ 1', '1', 'Int m')],
      passi: [
        { k: 'ricorrenza', t: 'Sostituisci `mystery2` dentro `mystery1`. Che ricorrenza viene?', nome: 'T', ok: [String(a), 'n/4', ciclo ? 'n' : '1'], argomenti: DIM, resti: resti(), punti: 4, aiuto: 'Ogni chiamata a `mystery2(n/2)` ne fa due a `mystery1`, su metà della metà.', perche: `\`mystery2(n/2)\` chiama due volte \`mystery1(n/4)\`${doppia ? ', e in `mystery1` ce ne sono due' : ''}. In tutto ${a} chiamate su $n/4$, più ${ciclo ? 'il ciclo di costo $\\Theta(n)$' : 'un costo costante'}.` },
        { ...chiudi(r, fin.ris, fin.testo, [LIN, NLN, RAD, LOG]), punti: 4 },
      ],
      soluzione: `\`mystery1(n)\` ${ciclo ? 'fa un ciclo di costo $\\Theta(n)$ e ' : ''}chiama \`mystery2(n/2)\` ${doppia ? 'due volte' : 'una volta'}, e ognuna di queste chiama \`mystery1\` due volte su $n/4$. Sostituendo si ha $T(n) = ${a}T(n/4) + \\Theta(${ciclo ? 'n' : '1'})$.\n\n${fin.testo}`,
      finali: [{ cr: fin.ris, conta: dividi(a, 4, (n) => (ciclo ? n : 1)), fino: LONTANO }],
    }
  },
]

export const MISTERI: Record<string, ((r: Rng) => Mistero)[]> = { ricorsivo: ricorsivi, ciclo: cicli, casi, strutture, mutuo: mutui }
const TESTI: Record<string, [titolo: string, testo: string]> = {
  ricorsivo: ['Il costo di mystery1', 'Calcola la complessità $T(n)$ dell’algoritmo `mystery1`.'],
  ciclo: ['Il costo di mystery1', 'Calcola la complessità $T(n)$ dell’algoritmo `mystery1`.'],
  casi: ['Caso ottimo e caso pessimo', 'Calcola la complessità $T(n)$ di `mystery` nel caso ottimo e nel caso pessimo, dove $n = c - a + 1$ è la lunghezza del pezzo di array su cui lavora.'],
  strutture: ['Il costo dipende dalla struttura', 'Calcola la complessità $T(n)$ nel caso pessimo.'],
  mutuo: ['Due funzioni che si chiamano a vicenda', 'Calcola la complessità $T(n)$ dell’algoritmo `mystery1`.'],
}
const varianti = (che: string) =>
  MISTERI[che].map((f) => (r: Rng): Svolgimento => {
    const m = f(r)
    return { titolo: TESTI[che][0], testo: TESTI[che][1], codice: m.codice, passi: m.passi, soluzione: m.soluzione }
  })
export const famiglieCosto: Famiglia[] = [
  { id: 'costo-ricorsivo', tipo: 1, nome: 'Funzioni ricorsive', cap: [2, 1], varianti: varianti('ricorsivo') },
  { id: 'costo-ciclo', tipo: 1, nome: 'Cicli che chiamano funzioni', cap: [2, 1], varianti: varianti('ciclo') },
  { id: 'costo-strutture', tipo: 1, nome: 'Strutture dati nel codice', cap: [2, 5, 6, 8, 9], varianti: varianti('strutture') },
  { id: 'costo-casi', tipo: 1, nome: 'Caso ottimo e pessimo', cap: [2, 3], varianti: varianti('casi') },
  { id: 'costo-mutuo', tipo: 1, nome: 'Funzioni a vicenda', cap: [2, 1], varianti: varianti('mutuo') },
]
