import type { Generator } from '../../../exercises/types'
import { cardinalita, inBase } from '../num/binario'
import { conto } from '../num/conto'
import { normaTex, numero, testo } from '../num/decimale'
import { arange, linspace, ritaglia, stampa } from '../num/fette'
import { frMat } from '../num/frazioni'
import { mat, norma1, normaInf, normaP, tr, type Mat } from '../num/matrici'
import { elenco, n, nonZero, par, quanto, r, tre, vet } from './base'

const stampaRiga = (v: number | number[] | number[][]) => `~${stampa(v).replace(/\n\s*/g, ' ')}~`
const interi = (g: { int: (a: number, b: number) => number }, m: number, k: number, a: number, b: number): Mat => Array.from({ length: m }, () => Array.from({ length: k }, () => g.int(a, b)))

/* ------------------------------------------------------------ 1. errori */
const cap1: Generator[] = [
  {
    id: 'c-base2', chapter: 1, name: 'Da decimale a binario', level: 1,
    gen(g) {
      const x = g.int(9, 120)
      const b = inBase(x)
      const pot = [...b].map((c, i) => (c === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean)
      return { prompt: `Scrivi $${x}$ in base 2.`, kind: 'text', answer: b, placeholder: 'solo 0 e 1', explain: `Si toglie ogni volta la potenza di 2 più grande che ci sta. $${x} = ${pot.join(' + ')}$, quindi si accendono quelle cifre e viene $${b}$.` }
    },
  },
  {
    id: 'c-dabase2', chapter: 1, name: 'Da binario a decimale', level: 1,
    gen(g) {
      const i = g.int(3, 15)
      const d = g.pick([2, 3])
      const f = g.int(1, 2 ** d - 1)
      const s = `${inBase(i)}.${inBase(f).padStart(d, '0')}`
      const v = i + f / 2 ** d
      return quanto(`Quanto vale in base 10 il numero $(${s})_2$?`, v, `La parte prima del punto vale $${i}$. Dopo il punto le cifre pesano $\\tfrac12$, $\\tfrac14$, $\\tfrac18$ e danno $${n(f / 2 ** d)}$. In tutto $${n(v)}$.`, 1e-6)
    },
  },
  {
    id: 'c-cardinalita', chapter: 1, name: 'Quanti numeri macchina', level: 2,
    gen(g) {
      const b = g.pick([2, 2, 3, 10])
      const t = b === 10 ? g.int(1, 2) : g.int(2, 4)
      const [L, U] = [-g.int(1, 3), g.int(1, 3)]
      const v = cardinalita(b, t, L, U)
      const e = U - L + 1
      return tre(g, `$${v}$`, g.shuffle([v - 1, (v - 1) / 2 + 1, 2 * (b - 1) * b ** (t - 1) * (U - L) + 1, 2 * (b - 1) * b ** t * e + 1]).map((x) => `$${x}$`), `Quanti numeri contiene $F(${b}, ${t}, ${L}, ${U})$, contando anche lo zero?`, r`$2(\beta - 1)\beta^{t-1}(U - L + 1) = 2 \cdot ${b - 1} \cdot ${b ** (t - 1)} \cdot ${e} = ${v - 1}$, e con lo zero $${v}$. Gli esponenti da $${L}$ a $${U}$ sono ${e}, perché si conta anche lo 0.`)
    },
  },
  {
    id: 'c-fl', chapter: 1, name: 'Un conto con poche cifre', level: 2,
    gen(g) {
      const t = g.int(3, 4)
      const modo = g.next() < 0.75 ? 'tronca' : 'arrotonda'
      const op = g.pick(['+', '-', '*'] as const)
      const x = (g.int(1100, 29990) / 1000).toFixed(3)
      const y = op === '*' ? (g.int(110, 9990) / 1000).toFixed(3) : (g.int(1100, 99900) / 10 ** g.int(5, 6)).toFixed(6).replace(/0+$/, '')
      const c = conto(x, y, op, t, modo)
      const v = numero(c.ris)
      const seg = { '+': '+', '-': '-', '*': r`\cdot` }[op]
      return quanto(
        r`In $F(10, ${t}, -5, 5)$ con **${modo === 'tronca' ? 'troncamento' : 'arrotondamento'}** calcola $\mathrm{fl}\big(\mathrm{fl}(${x}) ${seg} \mathrm{fl}(${y})\big)$.`,
        v,
        r`Prima i dati diventano $${testo(c.fx)}$ e $${testo(c.fy)}$. Il risultato esatto è $${testo(c.esatto)}$ e tenendo ${t} cifre resta $${testo(c.ris)} = ${normaTex(c.ris)}$. ${modo === 'tronca' ? 'Con il troncamento il resto si butta via.' : 'Con l’arrotondamento si guarda la prima cifra che si toglie.'}`,
        Math.abs(v) * 1e-7,
        'il risultato in macchina',
      )
    },
  },
  {
    id: 'c-err-vettore', chapter: 1, name: 'Errore relativo fra vettori', level: 2,
    gen(g) {
      const M = g.pick([100, 200, 500, 1000, 2000, 4000])
      const m = g.int(1, 9)
      const [d1, d2] = [g.int(1, 3), g.int(1, 4)]
      const v = g.next() < 0.5 ? [m, M] : [M, m]
      const s = [g.pick([-1, 1]), g.pick([-1, 1])]
      const w = [v[0] * s[0], v[1] * s[1]]
      const z = [w[0] + d1 * g.pick([-1, 1]), w[1] + d2 * g.pick([-1, 1])]
      const inf = g.next() < 0.6
      const num = inf ? Math.max(d1, d2) : d1 + d2
      const den = inf ? M : M + m
      const f = (a: number, b: number) => r`$\dfrac{${a}}{${b}}$`
      return tre(g, f(num, den), [inf ? f(d1 + d2, M + m) : f(Math.max(d1, d2), M), f(num, inf ? M + m : M), `$${num}$`], r`Il vettore $v = ${vet(w)}$ è approssimato da $\tilde v = ${vet(z)}$. Quanto vale l’errore relativo in **norma ${inf ? 'infinito' : '1'}**?`, inf ? `Le differenze sono ${d1} e ${d2} e si prende la più grande. Si divide per il valore assoluto più grande di $v$, che è ${M}.` : `Le differenze si sommano, $${d1} + ${d2} = ${num}$. Sotto si sommano i valori assoluti di $v$, $${Math.abs(w[0])} + ${Math.abs(w[1])} = ${den}$.`)
    },
  },
  {
    id: 'c-estremi', chapter: 1, name: 'Il più grande e il più piccolo', level: 2,
    gen(g) {
      const t = g.int(2, 4)
      const [L, U] = [-g.int(1, 3), g.int(1, 3)]
      const grande = g.next() < 0.5
      const nove = `0.${'9'.repeat(t)}`
      const uno = `0.1${'0'.repeat(t - 1)}`
      const giusta = grande ? r`$${nove} \cdot 10^{${U}}$` : r`$${uno} \cdot 10^{${L}}$`
      const altre = grande ? [r`$1 \cdot 10^{${U}}$`, r`$${nove} \cdot 10^{${U + 1}}$`, r`$${uno} \cdot 10^{${U}}$`] : [r`$0.${'0'.repeat(t - 1)}1 \cdot 10^{${L}}$`, r`$${nove} \cdot 10^{${L}}$`, r`$${uno} \cdot 10^{${L - 1}}$`]
      return tre(g, giusta, altre, `Qual è il più ${grande ? 'grande numero' : 'piccolo numero positivo'} di $F(10, ${t}, ${L}, ${U})$?`, grande ? 'Tutte le cifre della mantissa valgono 9 e l’esponente è quello massimo.' : 'La prima cifra della mantissa non può essere zero, quindi la mantissa più piccola comincia con 1. L’esponente è quello minimo.')
    },
  },
]

/* ------------------------------------------------------------ 2. Python */
const RIGHE = ['0', '1', '-1', ':', '1:', ':2', '::-1', '0:1', '1:2']
const cap2: Generator[] = [
  {
    id: 'c-fetta', chapter: 2, name: 'Che cosa prende la fetta', level: 2,
    gen(g) {
      const [m, k] = [3, g.int(3, 4)]
      const A = Array.from({ length: m }, (_, i) => Array.from({ length: k }, (_, j) => i * k + j + 1))
      const [a, b] = [g.pick(RIGHE), g.pick(RIGHE)]
      const v = ritaglia(A, a, b)!
      const giusta = stampaRiga(v.val)
      const altre = g.shuffle(RIGHE).flatMap((x) => [ritaglia(A, a, x)!, ritaglia(A, x, b)!]).map((x) => stampaRiga(x.val)).filter((x) => x !== giusta && Math.abs(x.length - giusta.length) < 16)
      return tre(g, giusta, altre, `Sia ~A = np.arange(1, ${m * k + 1}).reshape((${m}, ${k}))~, cioè $A = ${frMat(A)}$. Che cosa stampa ~print(A[${a}, ${b}])~?`, `Le righe prese sono ${v.righe.length ? v.righe.map((x) => `la ${x}`).join(', ') : 'nessuna'} e le colonne ${v.colonne.length ? v.colonne.map((x) => `la ${x}`).join(', ') : 'nessuna'}, contando da 0. ${v.shape === 'un numero' ? 'Con due indici singoli esce un numero.' : `La shape è ~${v.shape}~.`}`)
    },
  },
  {
    id: 'c-shape', chapter: 2, name: 'Che shape ha', level: 2,
    gen(g) {
      const [m, k] = [g.int(3, 5), g.int(3, 5)]
      const A = interi(g, m, k, 0, 9)
      const tipo = g.int(0, 2)
      if (tipo === 0) {
        const p = g.int(2, 6)
        return tre(g, `~(${m}, ${p})~`, [`~(${k}, ${k})~`, `~(${p}, ${m})~`, `~(${m}, ${k}, ${p})~`], `~A~ ha shape ~(${m}, ${k})~ e ~B~ ha shape ~(${k}, ${p})~. Che shape ha ~A @ B~?`, `I due ${k} in mezzo coincidono e spariscono. Restano le righe di ~A~ e le colonne di ~B~.`)
      }
      if (tipo === 1) {
        return tre(g, `~(${m},)~`, [`~(${m}, 1)~`, `~(${k},)~`, `~(1, ${m})~`], `~A~ ha shape ~(${m}, ${k})~ e ~x~ ha shape ~(${k},)~. Che shape ha ~A @ x~?`, 'Matrice per vettore dà un numero per ogni riga. Il vettore ha una dimensione sola e il risultato pure.')
      }
      const a = g.pick([':', '1:', ':2', '1:-1'])
      const b = g.pick(['0', '-1', '0:1', '-1:', '1:'])
      const v = ritaglia(A, a, b)!
      const q = v.righe.length
      return tre(g, `~${v.shape}~`, [`~(${q},)~`, `~(${q}, 1)~`, `~(1, ${q})~`, `~(${q}, ${k})~`], `~A~ ha shape ~(${m}, ${k})~. Che shape ha ~A[${a}, ${b}]~?`, `Le righe prese sono ${q}. ${/^-?\d+$/.test(b) ? 'Un indice singolo sulle colonne fa sparire quella dimensione.' : 'Una fetta tiene la dimensione, anche quando prende una colonna sola.'}`)
    },
  },
  {
    id: 'c-range', chapter: 2, name: 'arange o linspace', level: 1,
    gen(g) {
      const st = (v: number[]) => (v.every(Number.isInteger) ? `~[${v.join(' ')}]~` : `~[${v.map((x) => (Number.isInteger(x) ? `${x}.` : String(x))).join(' ')}]~`)
      if (g.next() < 0.5) {
        const a = g.int(0, 4)
        const h = g.int(2, 4)
        const b = a + h * g.int(3, 4) + (g.next() < 0.5 ? 0 : 1)
        const v = arange(a, b, h)
        return tre(g, st(v), [st([...v, v[v.length - 1] + h]), st(v.slice(0, -1)), st(linspace(a, b, h).map((x) => +x.toFixed(2)))], `Quanto vale ~np.arange(${a}, ${b}, ${h})~?`, `Si parte da ${a} e si aggiunge ${h} finché si resta sotto ${b}. L’estremo finale non viene mai preso.`)
      }
      const a = g.int(0, 3)
      const k = g.int(3, 6)
      const h = g.pick([0.5, 1, 2])
      const b = a + h * (k - 1)
      const v = linspace(a, b, k)
      const f = (x: number[]) => `~[${x.map((y) => (Number.isInteger(y) ? `${y}.` : String(y))).join(' ')}]~`
      return tre(g, f(v), [f(v.slice(0, -1)), f(linspace(a, b, k + 1).map((x) => +x.toFixed(2))), f(arange(a, b, h * 2))], `Quanto vale ~np.linspace(${a}, ${n(b)}, ${k})~?`, `Sono ${k} punti con gli estremi compresi. Gli intervalli sono ${k - 1}, ognuno lungo $\\frac{${n(b)} - ${a}}{${k - 1}} = ${n(h)}$.`)
    },
  },
  {
    id: 'c-lambda', chapter: 2, name: 'Funzioni in una riga', level: 1,
    gen(g) {
      const [x, y] = [g.int(-4, 6), g.int(-4, 6)]
      const F = [
        { t: 'x*y if x > y else x + y', f: (a: number, b: number) => (a > b ? a * b : a + b) },
        { t: 'x if x > y else y', f: (a: number, b: number) => (a > b ? a : b) },
        { t: 'x**2 if x < 0 else y - x', f: (a: number, b: number) => (a < 0 ? a * a : b - a) },
        { t: 'x - y if x >= y else y - x', f: (a: number, b: number) => (a >= b ? a - b : b - a) },
        { t: '2*x if y == 0 else x + y**2', f: (a: number, b: number) => (b === 0 ? 2 * a : a + b * b) },
        { t: '1 if x*y > 0 else -1 if x*y < 0 else 0', f: (a: number, b: number) => Math.sign(a * b) },
      ]
      const f = g.pick(F)
      const v = f.f(x, y)
      return quanto(`Sia ~f = lambda x, y: ${f.t}~. Quanto vale ~f(${x}, ${y})~?`, v, `Si guarda prima la condizione dopo ~if~ con $x = ${x}$ e $y = ${y}$. Se è vera vale quello che sta prima di ~if~, altrimenti quello che sta dopo ~else~. Il risultato è $${v}$.`, 1e-9, 'numero')
    },
  },
  {
    id: 'c-ciclo', chapter: 2, name: 'Che cosa stampa il ciclo', level: 2,
    gen(g) {
      const [a, b] = [g.int(1, 3), g.int(5, 7)]
      const h = g.int(2, 3)
      const casi = [
        () => {
          let s = 0
          const giri: number[] = []
          for (let k = a; k < b; k++) giri.push((s += k))
          return { c: `s = 0\nfor k in range(${a}, ${b}):\n    s = s + k\nprint(s)`, v: s, w: `~k~ va da ${a} a ${b - 1}. ~s~ diventa via via ${giri.join(', ')}.` }
        },
        () => {
          let p = 1
          const giri: number[] = []
          for (let k = 1; k < b - 1; k += h) giri.push((p *= k + 1))
          return { c: `p = 1\nfor k in range(1, ${b - 1}, ${h}):\n    p = p * (k + 1)\nprint(p)`, v: p, w: `~k~ parte da 1 e sale di ${h} restando sotto ${b - 1}. ~p~ diventa via via ${giri.join(', ')}.` }
        },
        () => {
          let x = g.int(20, 90)
          const da = x
          let k = 0
          while (x > 5) {
            x = Math.floor(x / 2)
            k++
          }
          return { c: `x = ${da}\nk = 0\nwhile x > 5:\n    x = x // 2\n    k = k + 1\nprint(k)`, v: k, w: `~//~ è la divisione intera. Si dimezza ${k} volte prima di scendere a 5 o meno, e alla fine ~x~ vale ${x}.` }
        },
        () => {
          const l = Array.from({ length: b }, (_, k) => k).filter((k) => k % h === 0)
          return { c: `v = [k**2 for k in range(${b}) if k % ${h} == 0]\nprint(sum(v))`, v: l.reduce((s, k) => s + k * k, 0), w: `Restano i ~k~ divisibili per ${h}, cioè ${l.join(', ')}. Si sommano i loro quadrati.` }
        },
      ]
      const q = g.pick(casi)()
      return quanto(`Che cosa stampa questo codice?\n\`\`\`\n${q.c}\n\`\`\``, q.v, `${q.w} Stampa $${q.v}$.`, 1e-9, 'numero')
    },
  },
  {
    id: 'c-prodotti', chapter: 2, name: 'Asterisco o chiocciola', level: 2,
    gen(g) {
      const A = interi(g, 2, 2, -3, 5)
      const B = interi(g, 2, 2, -3, 5)
      const [i, j] = [g.int(0, 1), g.int(0, 1)]
      const puntuale = g.next() < 0.4
      const v = puntuale ? A[i][j] * B[i][j] : mat(A, B)[i][j]
      return quanto(`Siano $A = ${frMat(A)}$ e $B = ${frMat(B)}$ due array. Quanto vale ~(A ${puntuale ? '*' : '@'} B)[${i}, ${j}]~?`, v, puntuale ? `L’asterisco moltiplica i due elementi nello stesso posto, $${par(A[i][j])} \\cdot ${par(B[i][j])} = ${v}$.` : `La chiocciola fa riga ${i} di $A$ per colonna ${j} di $B$, $${par(A[i][0])} \\cdot ${par(B[0][j])} + ${par(A[i][1])} \\cdot ${par(B[1][j])} = ${v}$.`, 1e-9, 'numero')
    },
  },
  {
    id: 'c-asse', chapter: 2, name: 'Somme lungo un asse', level: 1,
    gen(g) {
      const A = interi(g, 2, 3, 0, 9)
      const T = tr(A)
      const ax = g.int(0, 1)
      const op = g.pick([['sum', 'una somma', (v: number[]) => v.reduce((a, b) => a + b, 0)], ['max', 'un massimo', (v: number[]) => Math.max(...v)]] as const)
      const giu = `~[${T.map(op[2]).join(' ')}]~`
      const su = `~[${A.map(op[2]).join(' ')}]~`
      return tre(g, ax ? su : giu, [ax ? giu : su, `~${op[2](A.flat())}~`, `~[${A[1].join(' ')}]~`], `Sia $A = ${frMat(A)}$. Quanto vale ~A.${op[0]}(axis=${ax})~?`, ax ? `Con ~axis=1~ si percorre ogni riga e resta ${op[1]} per riga.` : `Con ~axis=0~ si scende lungo le righe e resta ${op[1]} per colonna.`)
    },
  },
]

/* --------------------------------------------------- 3. dati e modelli */
const SCENARI: [string, number, string][] = [
  ['Dalle misure di un fiore si vuole dire a quale specie appartiene.', 0, 'La risposta è una categoria.'],
  ['Da migliaia di mail già etichettate si vuole riconoscere lo spam.', 0, 'Due categorie, spam o no.'],
  ['Da una radiografia si vuole dire se la frattura c’è.', 0, 'La risposta è sì o no.'],
  ['Dalla foto di una cifra scritta a mano si vuole sapere quale cifra è.', 0, 'Le cifre sono dieci categorie. Anche se si scrivono con numeri, non serve una scala continua.'],
  ['Da superficie e zona si vuole prevedere il prezzo di una casa.', 1, 'La risposta è un numero su una scala continua.'],
  ['Dai dati di ieri si vuole prevedere la temperatura di domani a mezzogiorno.', 1, 'La temperatura è un numero.'],
  ['Dalle spese in pubblicità si vuole prevedere il fatturato.', 1, 'Il fatturato è un numero.'],
  ['Da età e peso si vuole stimare la pressione di un paziente.', 1, 'La pressione è un numero.'],
  ['Si calcolano media e deviazione standard dei voti di un esame.', 2, 'Si riassume quello che è già nei dati.'],
  ['Si disegna un istogramma delle altezze di una classe.', 2, 'Un grafico che mostra come sono fatti i dati, senza cercare gruppi e senza prevedere.'],
  ['Si riportano le vendite medie per mese dell’anno scorso.', 2, 'È un riassunto di quello che è successo.'],
  ['Si cercano gruppi di clienti simili senza sapere quanti siano.', 3, 'Si cerca una struttura che nessuno ha etichettato.'],
  ['Si riduce una tabella con 50 colonne a due direzioni per vedere se saltano fuori gruppi.', 3, 'È una ricerca di struttura nascosta, come nell’analisi delle componenti principali.'],
  ['Si vuole scoprire quali prodotti vengono comprati spesso insieme.', 3, 'Si cercano legami che prima non si conoscevano.'],
]
const TIPI = ['Classificazione', 'Regressione', 'Analisi descrittiva', 'Analisi esplorativa']
const cap3: Generator[] = [
  {
    id: 'c-scenario', chapter: 3, name: 'Che problema è', level: 1,
    gen(g) {
      const [t, k, w] = g.pick(SCENARI)
      return { prompt: `${t} Che problema è?`, kind: 'choice', options: TIPI, answer: k, explain: `${w} È ${k > 1 ? 'un’' : ''}${TIPI[k].toLowerCase()}.` }
    },
  },
  {
    id: 'c-centroide', chapter: 3, name: 'Il centro di una classe', level: 1,
    gen(g) {
      const c = [g.int(1, 6), g.int(1, 6)]
      const d = [[g.int(-2, 2), g.int(-2, 2)], [g.int(-2, 2), g.int(-2, 2)]]
      const P = [[c[0] + d[0][0], c[1] + d[0][1]], [c[0] + d[1][0], c[1] + d[1][1]], [c[0] - d[0][0] - d[1][0], c[1] - d[0][1] - d[1][1]]]
      return elenco(`Una classe ha tre esempi, $${P.map((p) => vet(p)).join('$, $')}$. Quali sono le due coordinate del suo centroide?`, c, `Si fa la media di ogni coordinata. $\\frac{${P.map((p) => par(p[0])).join(' + ')}}3 = ${c[0]}$ e $\\frac{${P.map((p) => par(p[1])).join(' + ')}}3 = ${c[1]}$.`, 'prima, seconda')
    },
  },
  {
    id: 'c-vicino', chapter: 3, name: 'La classe più vicina', level: 1,
    gen(g) {
      const [a, b] = [[g.int(0, 3), g.int(0, 6)], [g.int(4, 8), g.int(0, 6)]]
      const p = [g.int(1, 6), g.int(0, 6)]
      const d = (q: number[]) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
      const [da, db] = [d(a), d(b)]
      const options = ['Nella prima', 'Nella seconda', 'È alla stessa distanza da tutte e due']
      return { prompt: `Due classi hanno centroidi $c_1 = ${vet(a)}$ e $c_2 = ${vet(b)}$. In quale classe finisce il punto $${vet(p)}$?`, kind: 'choice', options, answer: da < db ? 0 : db < da ? 1 : 2, explain: `Le distanze al quadrato sono $${da}$ e $${db}$. La radice non serve, perché non cambia chi è più vicino.` }
    },
  },
  {
    id: 'c-perdita', chapter: 3, name: 'Quanto sbaglia il modello', level: 2,
    gen(g) {
      const k = g.int(3, 4)
      const y = Array.from({ length: k }, () => g.int(0, 9))
      const e = Array.from({ length: k }, () => g.int(-3, 3))
      if (e.every((v) => !v)) e[0] = 2
      const z = y.map((v, i) => v + e[i])
      const quadri = e.reduce((s, v) => s + v * v, 0)
      const ass = e.reduce((s, v) => s + Math.abs(v), 0)
      const tipo = g.int(0, 2)
      const v = [quadri, ass, quadri / k][tipo]
      const nome = [r`$\sum_i (f(x_i) - y_i)^2$`, r`$\sum_i |f(x_i) - y_i|$`, r`l’errore quadratico medio $\frac1{${k}}\sum_i (f(x_i) - y_i)^2$`][tipo]
      return quanto(`I valori veri sono $y = ${vet(y)}$ e il modello risponde $${vet(z)}$. Quanto vale ${nome}?`, v, `Gli scarti sono $${vet(e)}$. ${tipo === 1 ? `Si sommano i valori assoluti e viene ${ass}.` : `I quadrati sono $${e.map((x) => x * x).join(' + ')} = ${quadri}$${tipo === 2 ? `, e si divide per ${k}.` : '.'}`}`)
    },
  },
  {
    id: 'c-adatta', chapter: 3, name: 'Troppo semplice o troppo furbo', level: 1,
    gen(g) {
      const k = g.int(0, 2)
      const tr0 = [g.int(1, 3), g.int(28, 40), g.int(4, 7)][k]
      const te = [g.int(25, 40), tr0 + g.int(0, 3), tr0 + g.int(0, 2)][k]
      const options = ['Overfitting', 'Underfitting', 'Il modello generalizza bene']
      return { prompt: `Un classificatore sbaglia ${tr0 === 1 ? 'l’1' : `il ${tr0}`}% dei dati di addestramento e il ${te}% di quelli di test. Come lo descriveresti?`, kind: 'choice', options, answer: k, explain: ['Sui dati che conosce va benissimo e su quelli nuovi no. Ha imparato a memoria.', 'Sbaglia tanto anche sui dati che ha visto. È troppo semplice per quel problema.', 'I due errori sono bassi e vicini fra loro, quindi quello che ha imparato vale anche su dati nuovi.'][k] }
    },
  },
]

/* ---------------------------------------------------- 4. norme e matrici */
const cap4: Generator[] = [
  {
    id: 'c-norma-vettore', chapter: 4, name: 'Norme di un vettore', level: 1,
    gen(g) {
      const base = g.pick([[3, 4, 0], [2, 3, 6], [1, 2, 2], [4, 4, 7], [2, 6, 9], [6, 8, 0], [1, 4, 8]])
      const v = g.shuffle(base).map((x) => x * g.pick([-1, 1]))
      const p = g.pick([1, 2, Infinity])
      const val = normaP(v, p)
      return quanto(r`Quanto vale $\|v\|_{${p === Infinity ? r`\infty` : p}}$ per $v = ${vet(v)}$?`, val, p === 1 ? `Si sommano i valori assoluti, $${v.map((x) => Math.abs(x)).join(' + ')} = ${val}$.` : p === 2 ? `Si sommano i quadrati, $${v.map((x) => x * x).join(' + ')} = ${val * val}$, e si fa la radice.` : 'È il valore assoluto più grande.')
    },
  },
  {
    id: 'c-norma-matrice', chapter: 4, name: 'Norma 1 e norma infinito', level: 1,
    gen(g) {
      const A = interi(g, 3, 3, -4, 5)
      const uno = g.next() < 0.5
      const s = (uno ? tr(A) : A).map((x) => normaP(x, 1))
      return quanto(r`Quanto vale $\|A\|_{${uno ? 1 : r`\infty`}}$ per $A = ${frMat(A)}$?`, uno ? norma1(A) : normaInf(A), `La norma ${uno ? '1 guarda le **colonne**' : 'infinito guarda le **righe**'}. Le somme dei valori assoluti sono ${s.slice(0, 2).join(', ')} e ${s[2]} e si prende la più grande.`, 1e-6, 'numero')
    },
  },
  {
    id: 'c-frobenius', chapter: 4, name: 'Norma di Frobenius', level: 1,
    gen(g) {
      const A = interi(g, 2, 2, -4, 5)
      A[0][0] ||= 1
      const q = A.flat().reduce((s, v) => s + v * v, 0)
      return quanto(r`Quanto vale $\|A\|_F$ per $A = ${frMat(A)}$? Puoi scriverlo anche come √${q > 40 ? 20 : 45}.`, Math.sqrt(q), r`Si sommano i quadrati di tutti gli elementi, $${A.flat().map((v) => v * v).join(' + ')} = ${q}$, e si fa la radice. $\sqrt{${q}} \approx ${n(Math.sqrt(q), 3)}$.`, 0.01, 'anche √30')
    },
  },
  {
    id: 'c-raggio', chapter: 4, name: 'Raggio spettrale', level: 2,
    gen(g) {
      if (g.next() < 0.6) {
        const d = [nonZero(g, -6, 6), nonZero(g, -6, 6), nonZero(g, -6, 6)]
        const su = g.next() < 0.5
        const A = d.map((v, i) => d.map((_, j) => (i === j ? v : (su ? j > i : j < i) ? g.int(-5, 7) : 0)))
        const v = Math.max(...d.map(Math.abs))
        return quanto(r`Quanto vale $\rho(A)$ per $A = ${frMat(A)}$?`, v, `La matrice è triangolare e gli autovalori sono sulla diagonale, ${d.join(', ')}. Il più grande in valore assoluto è ${v}. Gli altri elementi non contano.`, 1e-6, 'numero')
      }
      const [a, b] = [g.int(-3, 5), nonZero(g, -4, 4)]
      const v = Math.max(Math.abs(a + b), Math.abs(a - b))
      return quanto(r`Quanto vale $\rho(A)$ per $A = ${frMat([[a, b], [b, a]])}$?`, v, `Gli autovettori sono $(1,1)$ e $(1,-1)$, con autovalori $${a} + ${par(b)} = ${a + b}$ e $${a} - ${par(b)} = ${a - b}$. Si prende il valore assoluto più grande.`, 1e-6, 'numero')
    },
  },
  {
    id: 'c-autovettore', chapter: 4, name: 'Trova l’autovalore', level: 1,
    gen(g) {
      const [p, q] = g.pick([[1, 1], [2, 1], [1, 2], [1, -1], [3, 1], [1, -2]])
      const l = nonZero(g, -4, 6)
      const [s, t] = [nonZero(g, -2, 2), nonZero(g, -2, 2)]
      const A = [[l + s * q, -s * p], [t * q, l - t * p]]
      return quanto(`Il vettore $v = (${p}, ${q})^T$ è un autovettore di $A = ${frMat(A)}$. Quale autovalore gli corrisponde?`, l, `Si calcola $Av = (${l * p}, ${l * q})^T$, che è $${l}$ volte $v$. Non serve il polinomio caratteristico.`, 1e-6, 'numero')
    },
  },
  {
    id: 'c-tipo-matrice', chapter: 4, name: 'Che matrice è', level: 2,
    gen(g) {
      const s = g.pick([-1, 1])
      const [a, b] = g.pick([[r`\frac35`, r`\frac45`], [r`\frac45`, r`\frac35`], [r`\frac{5}{13}`, r`\frac{12}{13}`]])
      const m = (x: (string | number)[]) => r`\begin{pmatrix} ${x[0]} & ${x[1]} \\ ${x[2]} & ${x[3]} \end{pmatrix}`
      const k = g.int(0, 3)
      const d = g.int(2, 6)
      const o = g.int(1, d - 1) * s
      const t = [m([a, s > 0 ? `-${b}` : b, s > 0 ? b : `-${b}`, a]), m([d, o, o, d]), m([o, d, d, o]), m([d, o, -o, d + 1])][k]
      const options = ['Ortogonale', 'Simmetrica definita positiva', 'Simmetrica ma non definita positiva', 'Nessuna delle altre']
      return { prompt: `La matrice $${t}$ è`, kind: 'choice', options, answer: k, explain: ['Le due colonne sono lunghe 1 e perpendicolari. È una rotazione, e non è simmetrica.', `È simmetrica e gli autovalori $${d - Math.abs(o)}$ e $${d + Math.abs(o)}$ sono positivi.`, `È simmetrica, ma il determinante $${o * o - d * d}$ è negativo, quindi un autovalore è negativo.`, 'Fuori dalla diagonale ci sono due numeri opposti, quindi non è simmetrica. Le colonne sono più lunghe di 1, quindi non è ortogonale.'][k] }
    },
  },
  {
    id: 'c-defpos', chapter: 4, name: 'Per quali valori è definita positiva', level: 3,
    gen(g) {
      const a = g.int(1, 4)
      const b = a * nonZero(g, -3, 3)
      const l = (b * b) / a
      return tre(g, `$k > ${l}$`, [`$k > ${Math.abs(b)}$`, '$k > 0$', `$k < ${l}$`], `Per quali $k$ la matrice $\\begin{pmatrix} ${a} & ${b} \\\\ ${b} & k \\end{pmatrix}$ è definita positiva?`, `Il primo minore di testa è ${a}, positivo. Serve anche il determinante positivo, $${a}k - ${b * b} > 0$.`)
    },
  },
]
export const G1 = [...cap1, ...cap2, ...cap3, ...cap4]
