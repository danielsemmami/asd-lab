import type { Algorithm, Frame, Tone } from '../../../lib/types'
import { divisioni, frazioneTex, moltiplicazioni } from '../num/binario'
import { conto, type Op } from '../num/conto'
import { cifre, dec, numero, testo, type Modo } from '../num/decimale'
import { fila, formula, griglia, pila, quanto, scegli } from './base'

const pulito = (s: unknown, riserva: string) => {
  const t = String(s ?? '').trim().replace(',', '.')
  return /^-?\d{1,5}(\.\d{1,8})?$/.test(t) ? t : riserva
}

export const binario: Algorithm = {
  id: 'divisioni',
  name: 'Da decimale a binario',
  chapter: 1,
  important: true,
  blurb: 'A sinistra della virgola si divide per 2, a destra si moltiplica per 2. I resti e le cifre che escono sono il numero in base due.',
  pseudo: [
    'def binario(x, massimo=12):',
    '    intero = int(x)',
    '    parte = x - intero',
    '    resti = []',
    '    while intero > 0:',
    '        resti.append(intero % 2)',
    '        intero = intero // 2',
    '    resti.reverse()',
    '    cifre = []',
    '    while parte > 0 and len(cifre) < massimo:',
    '        parte = 2 * parte',
    '        cifre.append(int(parte))',
    '        parte = parte - int(parte)',
    '    return resti, cifre',
  ],
  fields: [{ key: 'x', label: 'Numero da convertire, per esempio 13.35', type: 'text' }],
  defaults: { x: '13.35' },
  random: (r) => ({ x: `${r.int(3, 60)}.${r.pick(['5', '25', '75', '125', '375', '2', '4', '6', '8', '1', '3', '7', '9', '35', '15', '65', '85', '45', '55', '625'])}` }),
  run: ({ x }) => {
    const s = pulito(x, '13.35').replace('-', '')
    const [i, f = '0'] = s.split('.')
    const n = Math.min(4095, Number(i))
    const [D, F] = [n ? divisioni(n) : [], moltiplicazioni(`0.${f}`, 12)]
    const frames: Frame[] = []
    const vista = (a: number, b: number, tonoA: Tone = 'active', tonoB: Tone = 'active', fine = false) => {
      const sx = griglia(D.slice(0, a).map((p) => [p.n, p.q, p.r]), 'Parte intera', a ? { [`${a - 1},2`]: tonoA, ...(fine || b ? Object.fromEntries(D.slice(0, a).map((_, k) => [`${k},2`, 'done' as Tone])) : {}) } : {}, { colHeads: ['n', '\\text{quoziente}', '\\text{resto}'] })
      const dx = griglia(F.passi.slice(0, b).map((p) => [p.x, p.doppio, p.cifra]), 'Dopo la virgola', b ? { [`${b - 1},2`]: tonoB, ...(fine ? Object.fromEntries(F.passi.slice(0, b).map((_, k) => [`${k},2`, F.periodo !== null && k >= F.periodo ? 'path' : 'done'] as [string, Tone])) : {}) } : {}, { colHeads: ['x', '2x', '\\text{cifra}'] })
      return fila(...(a ? [sx] : []), ...(b ? [dx] : []))
    }
    frames.push({ view: formula(`${s} = ${n} + 0.${f}`), line: 1, msg: `Si separano la parte intera, $${n}$, e quella dopo la virgola, $0.${f}$. Si convertono in due modi diversi.` })
    D.forEach((p, k) => {
      frames.push({
        view: vista(k + 1, 0, 'active'),
        line: 6,
        msg: `$${p.n} : 2$ fa $${p.q}$ con resto $${p.r}$. ${p.q ? 'Si continua con il quoziente.' : 'Il quoziente è zero, quindi le divisioni finiscono qui.'}`,
        vars: { intero: p.q, resto: p.r },
      })
    })
    // la domanda sul resto sta sul fotogramma prima, quando la riga non si vede ancora
    D.slice(0, 3).forEach((p, k) => {
      frames[k].ask = scegli(`Che resto dà $${p.n}$ diviso $2$?`, [String(p.r), String(1 - p.r)], p.n >> 1, 'Il resto è 0 per i numeri pari e 1 per quelli dispari.')
    })
    if (D.length) {
      const bit = D.map((p) => p.r).reverse().join('')
      frames.push({
        view: pila(vista(D.length, 0, 'done', 'active', true), formula(`${n} = (${bit})_2`)),
        line: 8,
        msg: 'I resti si leggono **dal basso verso l’alto**. L’ultimo resto è la cifra più importante.',
      })
      frames[frames.length - 2].ask = scegli(`In che ordine si leggono i resti di $${n}$?`, ['Dal basso verso l’alto', 'Dall’alto verso il basso'], n, 'Il primo resto dice se il numero è pari o dispari, quindi è l’ultima cifra.')
    }
    if (Number(f) === 0) return frames
    const base = frames.length
    F.passi.forEach((p, k) => {
      frames.push({
        view: vista(D.length, k + 1),
        line: 12,
        msg: `$2 \\cdot ${p.x} = ${p.doppio}$. La cifra prima della virgola è $${p.cifra}$, il resto da raddoppiare è $${p.resto}$.`,
        vars: { cifra: p.cifra, parte: p.resto },
      })
    })
    F.passi.slice(0, 4).forEach((p, k) => {
      frames[base - 1 + k].ask ??= scegli(`Si raddoppia $${p.x}$. Quale cifra esce?`, [String(p.cifra), String(1 - p.cifra)], k + n, `$2 \\cdot ${p.x} = ${p.doppio}$. Esce 1 se il doppio arriva almeno a 1.`)
    })
    const tutto = `(${n ? D.map((p) => p.r).reverse().join('') : '0'}.${frazioneTex(`0.${f}`, 12).slice(2)})_2`
    const come = F.finita ? 'Il resto è diventato zero, quindi le cifre finiscono.' : F.periodo !== null ? `Il resto $${F.passi[F.periodo].x}$ era già comparso, quindi da lì le cifre si ripetono per sempre. È un numero **periodico** in base due e il computer lo deve tagliare.` : 'Le cifre non si fermano. Qui ci si ferma a dodici, il computer si ferma a 52.'
    frames.push({ view: pila(vista(D.length, F.passi.length, 'done', 'done', true), formula(`${s} = ${tutto}`)), line: 14, msg: `Le cifre dopo la virgola si leggono **dall’alto verso il basso**. ${come}` })
    if (F.periodo !== null) frames[frames.length - 2].ask = scegli(`Il prossimo numero da raddoppiare è $${F.passi[F.periodo].x}$, che era già nella tabella. Che cosa succede?`, ['Da qui le cifre si ripetono', 'Il procedimento finisce', 'C’è un errore nei conti'], n, 'Stesso numero di partenza, stessi conti, stesse cifre.')
    return frames
  },
  explain: `## Perché funziona

Un numero intero in base due si scrive $n = 2q + r$. Il resto $r$ è l’ultima cifra e $q$ è il numero formato da tutte le altre. Rifacendo la stessa cosa su $q$ si ottengono le cifre una alla volta, partendo dall’ultima.

Dopo la virgola succede il contrario. Se $x = 0.d_1d_2d_3\\ldots$ in base due, allora $2x = d_1.d_2d_3\\ldots$ e la prima cifra salta davanti alla virgola.

## Quando le cifre non finiscono

Una frazione ha un numero finito di cifre in base due solo se il denominatore, ridotto ai minimi termini, è una potenza di 2. Per questo $0.1 = \\frac{1}{10}$ è periodico e nessun computer lo memorizza esatto.

## Attenzione nei quiz

La stessa tabella dà due risposte diverse se si legge al contrario. Resti dal basso verso l’alto, cifre dopo la virgola dall’alto verso il basso.`,
  costs: [
    { op: 'Divisioni', worst: '$\\lfloor \\log_2 n \\rfloor + 1$', note: 'una per ogni cifra della parte intera' },
    { op: 'Moltiplicazioni', worst: 'fino al periodo', note: 'oppure fino alle cifre che servono' },
  ],
}

export const sommaMacchina: Algorithm = {
  id: 'somma-macchina',
  name: 'Un’operazione in F(10, t)',
  chapter: 1,
  important: true,
  blurb: 'Si tagliano i due numeri, si fa il conto esatto, si taglia il risultato. Sono i tre passaggi che chiede l’esame.',
  pseudo: (d) => ['def operazione(x, y, t):', '    fx = fl(x, t)', '    fy = fl(y, t)', `    z = fx ${d.op} fy`, '    return fl(z, t)'],
  fields: [
    { key: 'x', label: 'Primo numero', type: 'text' },
    { key: 'op', label: 'Operazione', type: 'select', options: [{ value: '+', label: '$+$' }, { value: '-', label: '$-$' }, { value: '*', label: '$\\times$' }] },
    { key: 'y', label: 'Secondo numero', type: 'text' },
    { key: 't', label: 'Cifre della mantissa', type: 'number', min: 2, max: 6 },
    { key: 'modo', label: 'Taglio', type: 'select', options: [{ value: 'tronca', label: 'Troncamento' }, { value: 'arrotonda', label: 'Arrotondamento' }] },
  ],
  defaults: { x: '0.00589', op: '+', y: '2.38', t: 4, modo: 'tronca' },
  random: (r) => {
    const uno = () => {
      const k = r.int(3, 5)
      const c = String(r.int(1, 9)) + Array.from({ length: k - 1 }, () => r.int(0, 9)).join('')
      const p = r.int(-1, 2)
      return p <= 0 ? `0.${'0'.repeat(-p)}${c}` : `${c.slice(0, p)}.${c.slice(p)}`
    }
    return { x: uno(), op: r.pick(['+', '+', '-', '*']), y: uno(), t: r.int(2, 4), modo: r.pick(['tronca', 'tronca', 'arrotonda']) }
  },
  run: ({ x, y, op, t, modo }) => {
    const [a, b] = [pulito(x, '0.00589'), pulito(y, '2.38')]
    const c = conto(a, b, op as Op, Number(t), modo as Modo)
    const righe = c.passi.map((p) => p.tex)
    const linee = c.passi.map((_, k) => (k === 0 ? 2 : k === c.passi.length - 1 ? 5 : 4))
    const nomeOp = op === '*' ? '\\cdot' : op
    const frames: Frame[] = [{ view: formula(`\\mathrm{fl}\\bigl(\\mathrm{fl}(${testo(dec(a))}) ${nomeOp} \\mathrm{fl}(${testo(dec(b))})\\bigr)`), line: 1, msg: `Si lavora con ${t} cifre significative e ${modo === 'tronca' ? 'si tronca' : 'si arrotonda'}. L’ordine è sempre lo stesso, prima i due numeri, poi il conto, poi il risultato.` }]
    c.passi.forEach((p, k) => frames.push({ view: formula(...righe.slice(0, k + 1)), line: linee[k], msg: p.nota }))
    frames[0].ask = quanto(`Quanto vale $\\mathrm{fl}(${testo(dec(a))})$ con ${t} cifre?`, numero(c.fx), 'Si contano le cifre significative a partire dalla prima diversa da zero.', 1e-12)
    if (cifre(c.esatto).length > Number(t)) frames[frames.length - 2].ask = quanto('Manca l’ultimo taglio. Quanto viene il risultato finale?', numero(c.ris), `Il valore esatto è $${testo(c.esatto)}$ e ne restano ${t} cifre.`, 1e-12)
    return frames
  },
  explain: `## Le tre operazioni in fila

Il computer non vede $x$ e $y$, vede $\\mathrm{fl}(x)$ e $\\mathrm{fl}(y)$. Fa il conto esatto fra questi due e poi deve far entrare il risultato nelle $t$ cifre, quindi taglia un’altra volta.

$$x \\oplus y = \\mathrm{fl}\\bigl(\\mathrm{fl}(x) + \\mathrm{fl}(y)\\bigr)$$

## Dove si sbaglia di solito

- Le cifre significative partono dalla prima **diversa da zero**. In $0.00589$ sono tre, 5, 8 e 9.
- Quando si allineano gli esponenti non si taglia niente. Il taglio arriva solo alla fine.
- Troncare vuol dire buttare via, arrotondare vuol dire guardare la cifra dopo. Se il testo non dice niente si tronca.

## Che cosa si perde

Se i due numeri sono quasi uguali e si sottraggono, le prime cifre si annullano e restano quelle meno affidabili. È la **cancellazione**.`,
  costs: [{ op: 'Tagli', worst: '3', note: 'uno per ogni dato e uno per il risultato' }],
}
