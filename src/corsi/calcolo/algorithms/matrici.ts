import type { Algorithm, Frame, Rng, Tone } from '../../../lib/types'
import { frazione, frMat, frVet } from '../num/frazioni'
import { autoSim, copia, id, mat, mv, norma1, normaInf, tr, type Mat, type Vet } from '../num/matrici'
import { cifra, colonna, fila, formula, griglia, pila, quanto, radice, scegli, segnato, suColonna, suRiga, tonda, type Casella } from './base'

const fr = frazione
const nz = (r: Rng, a: number, b: number) => r.int(a, b) || 1

/* ------------------------------------------------- prodotto fra matrici */
export const prodotto: Algorithm = {
  id: 'prodotto',
  name: 'Il prodotto A @ B',
  chapter: 2,
  blurb: 'Una riga di A incontra una colonna di B. Si moltiplica casella per casella e si somma.',
  pseudo: [
    'def prodotto(A, B):',
    '    m, n = A.shape',
    '    n, p = B.shape',
    '    C = np.zeros((m, p))',
    '    for i in range(m):',
    '        for j in range(p):',
    '            C[i, j] = np.sum(A[i, :] * B[:, j])',
    '    return C',
  ],
  fields: [
    { key: 'A', label: 'La matrice $A$', type: 'matrice', righe: 2, colonne: 3, max: 20 },
    { key: 'B', label: 'La matrice $B$', type: 'matrice', righe: 3, colonne: 2, max: 20 },
  ],
  defaults: { A: [[1, 2, 0], [3, -1, 2]], B: [[2, 1], [0, 4], [1, -2]] },
  random: (r) => ({ A: [0, 1].map(() => [0, 1, 2].map(() => r.int(-3, 4))), B: [0, 1, 2].map(() => [0, 1].map(() => r.int(-3, 4))) }),
  run: ({ A, B }: { A?: Mat; B?: Mat }) => {
    const [a, b] = [A!, B!]
    const [m, n, p] = [a.length, b.length, b[0].length]
    const C: Casella[][] = Array.from({ length: m }, () => Array(p).fill(null))
    const quadro = (ta = {}, tb = {}, tc = {}, ...sotto: string[]) => pila(fila(griglia(a, 'A', ta), griglia(b, 'B', tb), griglia(C.map((r) => [...r]), 'C', tc)), ...(sotto.length ? [formula(...sotto)] : []))
    const frames: Frame[] = [
      {
        view: quadro(),
        line: 4,
        msg: `$A$ ha forma ~(${m}, ${n})~ e $B$ ha forma ~(${n}, ${p})~. I due numeri in mezzo coincidono, quindi il prodotto esiste e ha forma ~(${m}, ${p})~.`,
        ask: scegli('Che forma avrà ~A @ B~?', [`~(${m}, ${p})~`, `~(${n}, ${n})~`, `~(${m}, ${n})~`], 1, 'Restano i due numeri esterni.'),
      },
    ]
    for (let i = 0; i < m; i++)
      for (let j = 0; j < p; j++) {
        const v = a[i].reduce((s, x, k) => s + x * b[k][j], 0)
        const conto = `c_{${i + 1}${j + 1}} = ${a[i].map((x, k) => `${tonda(x)} \\cdot ${tonda(b[k][j])}`).join(' + ')}`
        frames.push({
          view: quadro(suRiga(i, n, 'active'), suColonna(j, n, 'compare'), { [`${i},${j}`]: 'frontier' }, conto),
          line: 7,
          msg: `Riga ${i + 1} di $A$ e colonna ${j + 1} di $B$.`,
          vars: { i, j },
          ask: i === j || (i === 0 && j === 1) ? quanto(`Quanto vale $c_{${i + 1}${j + 1}}$?`, v, 'Si moltiplicano le caselle nella stessa posizione e si sommano i tre prodotti.') : undefined,
        })
        C[i][j] = v
        frames.push({ view: quadro({}, {}, { [`${i},${j}`]: 'done' }, `${conto} = ${fr(v)}`), line: 7, msg: `La somma dei prodotti è $${fr(v)}$ e va nella casella ~C[${i}, ${j}]~.`, vars: { i, j } })
      }
    frames.push({ view: quadro({}, {}, Object.fromEntries(C.flatMap((r, i) => r.map((_, j) => [`${i},${j}`, 'path' as Tone])))), line: 8, msg: `$C$ è completa. Con ~A * B~ invece NumPy avrebbe dato errore, perché il prodotto casella per casella vuole forme compatibili.` })
    return frames
  },
  explain: `## Righe per colonne

$$c_{ij} = \\sum_{k=1}^{n} a_{ik}\\,b_{kj}$$

Il numero in posizione $(i, j)$ è il prodotto scalare fra la riga $i$ di $A$ e la colonna $j$ di $B$.

## I due prodotti di NumPy

- ~A @ B~ è il prodotto fra matrici. Vuole che le colonne di $A$ siano tante quante le righe di $B$.
- ~A * B~ moltiplica casella per casella. Vuole la stessa forma, oppure forme che il *broadcasting* sa allargare.

Per due matrici quadrate funzionano tutti e due e danno risultati diversi. È una delle domande preferite.`,
  costs: [{ op: 'Moltiplicazioni', worst: '$m \\cdot n \\cdot p$', note: 'per matrici quadrate $n^3$' }],
}

/* ------------------------------------------------- norme di matrice */
export const norme: Algorithm = {
  id: 'norme',
  name: 'Le norme di una matrice',
  chapter: 4,
  important: true,
  blurb: 'Colonne per la norma 1, righe per la norma infinito, tutti i quadrati per Frobenius, un autovalore per la norma 2.',
  pseudo: [
    'def norme(A):',
    '    colonne = np.sum(np.abs(A), axis=0)',
    '    uno = np.max(colonne)',
    '    righe = np.sum(np.abs(A), axis=1)',
    '    inf = np.max(righe)',
    '    fro = np.sqrt(np.sum(A ** 2))',
    '    autovalori = np.linalg.eigvalsh(A.T @ A)',
    '    due = np.sqrt(np.max(autovalori))',
    '    return uno, inf, fro, due',
  ],
  fields: [{ key: 'A', label: 'La matrice $A$', type: 'matrice', righe: 3, colonne: 3, max: 20 }],
  defaults: { A: [[1, -4, 2], [3, 0, -1], [2, 2, 1]] },
  random: (r) => ({ A: [0, 1, 2].map(() => [0, 1, 2].map(() => r.int(-5, 5))) }),
  run: ({ A }: { A?: Mat }) => {
    const a = A!
    const n = 3
    const sc = tr(a).map((c) => c.reduce((s, v) => s + Math.abs(v), 0))
    const sr = a.map((c) => c.reduce((s, v) => s + Math.abs(v), 0))
    const [uno, inf] = [norma1(a), normaInf(a)]
    const q = a.flat().reduce((s, v) => s + v * v, 0)
    const AtA = mat(tr(a), a)
    const lam = Math.max(...autoSim(AtA).val)
    const frames: Frame[] = [{ view: griglia(a, 'A'), line: 1, msg: 'Quattro numeri diversi che misurano la stessa matrice. Nei quiz conta soprattutto non scambiare righe e colonne.' }]
    frames[0].ask = scegli('Per la norma $\\|A\\|_1$ si sommano i valori assoluti…', ['di ogni colonna', 'di ogni riga', 'di tutta la matrice'], Math.round(q), 'La norma 1 guarda le colonne. L’1 è una stanghetta verticale, come una colonna.')
    const visti: number[] = []
    for (let j = 0; j < n; j++) {
      visti.push(sc[j])
      frames.push({
        view: pila(griglia(a, 'A', suColonna(j, n, 'active')), formula(`\\text{colonna ${j + 1}} \\;\\; ${a.map((r) => `|${fr(r[j])}|`).join(' + ')} = ${fr(sc[j])}`)),
        line: 2,
        msg: `La colonna ${j + 1} somma a $${fr(sc[j])}$ in valore assoluto.`,
        vars: { colonne: `[${visti.map((v) => cifra(v)).join(', ')}]` },
      })
    }
    frames[frames.length - 1].ask = quanto('Le tre somme per colonna sono pronte. Quanto vale $\\|A\\|_1$?', uno, `Le somme sono ${sc.map((v) => cifra(v)).join(', ')} e si prende la più grande.`)
    frames.push({ view: pila(griglia(a, 'A', suColonna(sc.indexOf(uno), n, 'path')), formula(`\\|A\\|_1 = \\max(${sc.map(fr).join(', ')}) = ${fr(uno)}`)), line: 3, msg: `La colonna più pesante vince, quindi $\\|A\\|_1 = ${fr(uno)}$.`, vars: { uno: cifra(uno) } })
    const visteR: number[] = []
    for (let i = 0; i < n; i++) {
      visteR.push(sr[i])
      frames.push({
        view: pila(griglia(a, 'A', suRiga(i, n, 'active')), formula(`\\text{riga ${i + 1}} \\;\\; ${a[i].map((v) => `|${fr(v)}|`).join(' + ')} = ${fr(sr[i])}`)),
        line: 4,
        msg: `La riga ${i + 1} somma a $${fr(sr[i])}$.`,
        vars: { righe: `[${visteR.map((v) => cifra(v)).join(', ')}]` },
      })
    }
    frames[frames.length - 1].ask = quanto('E $\\|A\\|_\\infty$ quanto vale?', inf, `Le somme per riga sono ${sr.map((v) => cifra(v)).join(', ')}.`)
    frames.push({ view: pila(griglia(a, 'A', suRiga(sr.indexOf(inf), n, 'path')), formula(`\\|A\\|_\\infty = \\max(${sr.map(fr).join(', ')}) = ${fr(inf)}`)), line: 5, msg: `La riga più pesante dà $\\|A\\|_\\infty = ${fr(inf)}$.`, vars: { inf: cifra(inf) } })
    const tutti = Object.fromEntries(a.flatMap((r, i) => r.map((_, j) => [`${i},${j}`, 'active' as Tone])))
    frames.push({ view: pila(griglia(a, 'A', tutti), formula(`\\|A\\|_F = \\sqrt{${a.flat().filter((v) => v).map((v) => `${tonda(v)}^2`).join(' + ') || '0'}} = \\sqrt{${fr(q)}} \\approx ${cifra(Math.sqrt(q))}`)), line: 6, msg: 'Frobenius tratta la matrice come un vettore lungo, con la radice della somma di tutti i quadrati.', vars: { fro: cifra(Math.sqrt(q)) } })
    frames[frames.length - 1].ask = scegli('Per la norma 2 quale matrice si deve guardare?', ['$A^TA$', '$A + A^T$', '$A^{-1}$'], uno, 'Gli autovalori di $A^TA$ sono i quadrati dei valori singolari di $A$.')
    frames.push({ view: fila(griglia(a, 'A'), griglia(AtA, 'Aᵀ A', suRiga(0, 0, 'active'))), line: 7, msg: `Per la norma 2 si costruisce $A^TA$ e si cerca il suo autovalore più grande, qui $\\lambda_{\\max} \\approx ${cifra(lam, 3)}$.` })
    frames.push({ view: formula(`\\|A\\|_1 = ${fr(uno)} \\qquad \\|A\\|_\\infty = ${fr(inf)}`, `\\|A\\|_F = \\sqrt{${fr(q)}} \\approx ${cifra(Math.sqrt(q))} \\qquad \\|A\\|_2 = \\sqrt{\\lambda_{\\max}(A^TA)} \\approx ${cifra(Math.sqrt(lam))}`), line: 9, msg: 'Un controllo veloce. Deve sempre valere $\\|A\\|_2 \\le \\|A\\|_F$ e anche $\\|A\\|_2^2 \\le \\|A\\|_1\\,\\|A\\|_\\infty$.', vars: { due: cifra(Math.sqrt(lam)) } })
    return frames
  },
  explain: `## Quattro ricette

$$\\|A\\|_1 = \\max_j \\sum_i |a_{ij}| \\qquad \\|A\\|_\\infty = \\max_i \\sum_j |a_{ij}|$$

$$\\|A\\|_2 = \\sqrt{\\lambda_{\\max}(A^TA)} \\qquad \\|A\\|_F = \\sqrt{\\sum_{i,j} a_{ij}^2}$$

## Il modo per non confondersi

L’1 è una stanghetta in piedi, come una colonna. L’infinito è un otto sdraiato, come una riga.

## Tre fatti che tornano sempre

- Le norme 1, 2 e infinito sono indotte da una norma sui vettori, quindi l’identità vale 1. Frobenius no, perché $\\|I\\|_F = \\sqrt n$.
- La radice nella norma 2 serve davvero. Senza radice si ottiene $\\|A\\|_2^2$.
- Se $A$ è simmetrica la norma 2 è il più grande autovalore in modulo.`,
  costs: [
    { op: 'Norma 1, infinito, Frobenius', worst: '$n^2$' },
    { op: 'Norma 2', worst: '$n^3$', note: 'servono gli autovalori' },
  ],
}

/* ------------------------------------------------- autovalori di una 2 per 2 */
export const autovalori: Algorithm = {
  id: 'autovalori',
  name: 'Autovalori di una 2 per 2',
  chapter: 4,
  important: true,
  blurb: 'Traccia e determinante bastano. Da lì escono autovalori, raggio spettrale e segno della matrice.',
  pseudo: [
    'def autovalori(A):',
    '    (a, b), (c, d) = A',
    '    tr = a + d',
    '    det = a * d - b * c',
    '    delta = tr ** 2 - 4 * det',
    '    if delta < 0:',
    '        return None',
    '    l1 = (tr + np.sqrt(delta)) / 2',
    '    l2 = (tr - np.sqrt(delta)) / 2',
    '    return l1, l2',
  ],
  fields: [{ key: 'A', label: 'La matrice $A$', type: 'matrice', righe: 2, colonne: 2, max: 20 }],
  defaults: { A: [[4, 2], [1, 3]] },
  random: (r) => {
    if (r.next() < 0.15) return { A: [[r.int(-2, 2), -r.int(2, 4)], [r.int(2, 4), r.int(-2, 2)]] }
    // autovalori interi: A = S diag S⁻¹ con S di determinante uno
    const [l, m] = [r.int(-4, 6), r.int(-4, 6)]
    const [s, t] = [r.int(-2, 2), r.int(-1, 1)]
    const S = [[1, s], [t, 1 + s * t]]
    const I = [[1 + s * t, -s], [-t, 1]]
    return { A: mat(mat(S, [[l, 0], [0, m]]), I) }
  },
  run: ({ A }: { A?: Mat }) => {
    const [[a, b], [c, d]] = A!
    const [T, D] = [a + d, a * d - b * c]
    const delta = T * T - 4 * D
    const g = griglia(A!, 'A')
    const char = `\\lambda^2 ${segnato(-T)}\\lambda ${segnato(D)} = 0`
    const frames: Frame[] = [
      { view: g, line: 2, msg: 'Un numero $\\lambda$ è autovalore quando $\\det(A - \\lambda I) = 0$. Per una 2 per 2 è un’equazione di secondo grado.', ask: quanto('Quanto vale la traccia, cioè la somma della diagonale?', T, 'È $a_{11} + a_{22}$.') },
      { view: pila(griglia(A!, 'A', { '0,0': 'active', '1,1': 'active' }), formula(`\\operatorname{tr}A = ${fr(a)} ${segnato(d)} = ${fr(T)}`)), line: 3, msg: `La traccia è $${fr(T)}$, ed è anche la somma dei due autovalori.`, vars: { tr: cifra(T) }, ask: quanto('Quanto vale il determinante?', D, 'Prodotto della diagonale meno prodotto dell’antidiagonale.') },
      { view: pila(griglia(A!, 'A', { '0,0': 'active', '1,1': 'active', '0,1': 'compare', '1,0': 'compare' }), formula(`\\det A = ${tonda(a)} \\cdot ${tonda(d)} - ${tonda(b)} \\cdot ${tonda(c)} = ${fr(D)}`)), line: 4, msg: `Il determinante è $${fr(D)}$, ed è il prodotto dei due autovalori.`, vars: { tr: cifra(T), det: cifra(D) } },
      { view: pila(g, formula(char, `\\Delta = ${tonda(T)}^2 - 4 \\cdot ${tonda(D)} = ${fr(delta)}`)), line: 5, msg: `Il polinomio caratteristico è $\\lambda^2 - (\\operatorname{tr}A)\\lambda + \\det A$. Il discriminante vale $${fr(delta)}$.`, vars: { delta: cifra(delta) } },
    ]
    if (delta < -1e-12) {
      frames.push({ view: pila(g, formula(char, '\\Delta < 0')), line: 7, msg: `Il discriminante è negativo, quindi non ci sono autovalori reali. La matrice **ruota** e nessuna direzione resta al suo posto. In campo complesso i due autovalori hanno modulo $${radice(D)}$.` })
      return frames
    }
    const [l1, l2] = [(T + Math.sqrt(Math.max(0, delta))) / 2, (T - Math.sqrt(Math.max(0, delta))) / 2]
    frames[3].ask = quanto('Quanto vale l’autovalore più grande?', l1, `Si calcola $\\frac{${fr(T)} + \\sqrt{${fr(delta)}}}{2}$.`)
    frames.push({ view: pila(g, formula(`\\lambda_{1,2} = \\dfrac{${fr(T)} \\pm ${radice(delta)}}{2}`, `\\lambda_1 = ${fr(l1)}, \\qquad \\lambda_2 = ${fr(l2)}`)), line: 9, msg: `I due autovalori sono $${fr(l1)}$ e $${fr(l2)}$. Controllo, la somma fa $${fr(T)}$ e il prodotto $${fr(D)}$.`, vars: { l1: cifra(l1), l2: cifra(l2) } })
    const rho = Math.max(Math.abs(l1), Math.abs(l2))
    const sim = Math.abs(b - c) < 1e-12
    const segno = l2 > 1e-12 ? 'definita positiva' : l1 < -1e-12 ? 'definita negativa' : Math.abs(l2) <= 1e-12 && l1 > 0 ? 'semidefinita positiva' : Math.abs(l1) <= 1e-12 && l2 < 0 ? 'semidefinita negativa' : Math.abs(l1) <= 1e-12 ? 'nulla' : 'indefinita'
    frames[frames.length - 1].ask = quanto('Quanto vale il raggio spettrale $\\rho(A)$?', rho, 'È il più grande dei moduli, quindi non può essere negativo.')
    frames.push({ view: pila(g, formula(`\\rho(A) = \\max(|${fr(l1)}|, |${fr(l2)}|) = ${fr(rho)}`)), line: 10, msg: `Il raggio spettrale è $${fr(rho)}$. ${sim ? `$A$ è simmetrica e dai segni degli autovalori si legge che è **${segno}**.` : '$A$ non è simmetrica, quindi dai segni degli autovalori non si può dire che sia definita positiva.'}` })
    return frames
  },
  explain: `## Da dove vengono le formule

$$\\det(A - \\lambda I) = \\lambda^2 - (a + d)\\lambda + (ad - bc)$$

La somma delle radici è la traccia, il prodotto è il determinante. Con numeri piccoli spesso si indovinano senza usare la formula di secondo grado.

## Che cosa se ne ricava

- Il **raggio spettrale** è il più grande modulo. Per autovalori $3$ e $-4$ vale $4$.
- Se la matrice è **simmetrica**, due autovalori positivi vogliono dire definita positiva, segni diversi vogliono dire indefinita.
- Un autovalore zero significa determinante zero, quindi matrice singolare.

## Per le triangolari non si calcola niente

Gli autovalori di una matrice triangolare sono i numeri sulla diagonale.`,
  costs: [{ op: 'Matrice 2 per 2', worst: 'pochi conti', note: 'per $n$ grande si usano metodi iterativi, non il polinomio' }],
}

/* ------------------------------------------------- LU */
const LU_CON = [
  'def lu_pivoting(A):',
  '    U = A.copy()',
  '    n = len(U)',
  '    L, P = np.eye(n), np.eye(n)',
  '    for k in range(n - 1):',
  '        r = k + np.argmax(np.abs(U[k:, k]))',
  '        U[[k, r], k:] = U[[r, k], k:]',
  '        L[[k, r], :k] = L[[r, k], :k]',
  '        P[[k, r]] = P[[r, k]]',
  '        for i in range(k + 1, n):',
  '            L[i, k] = U[i, k] / U[k, k]',
  '            U[i, k:] = U[i, k:] - L[i, k] * U[k, k:]',
  '    return P, L, U',
]
const LU_SENZA = [
  'def lu_senza_pivoting(A):',
  '    U = A.copy()',
  '    n = len(U)',
  '    L = np.eye(n)',
  '    for k in range(n - 1):',
  '        if U[k, k] == 0:',
  '            raise ValueError("pivot nullo")',
  '        for i in range(k + 1, n):',
  '            L[i, k] = U[i, k] / U[k, k]',
  '            U[i, k:] = U[i, k:] - L[i, k] * U[k, k:]',
  '    return L, U',
]
export const lu: Algorithm = {
  id: 'lu',
  name: 'Fattorizzazione LU',
  chapter: 5,
  important: true,
  blurb: 'L’eliminazione di Gauss che si ricorda i moltiplicatori. Con gli scambi di righe non si ferma mai.',
  pseudo: (d) => (d.piv === 'no' ? LU_SENZA : LU_CON),
  fields: [
    { key: 'A', label: 'La matrice $A$', type: 'matrice', righe: 3, colonne: 3, max: 50 },
    { key: 'piv', label: 'Scambi di righe', type: 'select', options: [{ value: 'si', label: 'Pivoting parziale' }, { value: 'no', label: 'Senza scambi' }] },
  ],
  defaults: { A: [[2, 1, 1], [4, -6, 0], [-2, 7, 2]], piv: 'si' },
  random: (r) => {
    if (r.next() < 0.6) {
      // costruita da L e U con numeri piccoli, così senza scambi restano interi
      const L = [[1, 0, 0], [r.int(-2, 3), 1, 0], [r.int(-2, 3), r.int(-2, 3), 1]]
      const U = [[nz(r, 1, 3), r.int(-3, 3), r.int(-3, 3)], [0, nz(r, -3, 3), r.int(-3, 3)], [0, 0, nz(r, -4, 4)]]
      return { A: mat(L, U), piv: 'no' }
    }
    return { A: [0, 1, 2].map(() => [0, 1, 2].map(() => r.int(-4, 5))), piv: 'si' }
  },
  run: ({ A, piv }) => {
    const con = piv !== 'no'
    const U = copia(A as Mat)
    const n = U.length
    const L = id(n)
    const P = U.map((_, i) => i)
    const riga = (r: number) => (con ? r : { 1: 1, 2: 2, 4: 4, 5: 5, 11: 9, 12: 10, 13: 11 }[r] ?? r)
    const quadro = (tl: Record<string, Tone>, tu: Record<string, Tone>, ...f: string[]) => pila(fila(griglia(L, 'L', { ...tl }, { key: 'L' }), griglia(U, 'U', { ...tu }, { key: 'U' })), ...(f.length ? [formula(...f)] : []))
    const zeri = (k: number): Record<string, Tone> => Object.fromEntries(U.flatMap((_, i) => U.map((__, j) => [`${i},${j}`, 'muted' as Tone])).filter((_, q) => q % n < Math.min(k, Math.floor(q / n))))
    const frames: Frame[] = [{ view: quadro({}, {}), line: riga(4), msg: `Si parte con $U = A$ e $L = I$. In ogni colonna si annulla tutto quello che sta sotto la diagonale.` }]
    const spazio = (f: Frame) => frames.push(f)
    for (let k = 0; k < n - 1; k++) {
      let r = k
      if (con) {
        for (let i = k + 1; i < n; i++) if (Math.abs(U[i][k]) > Math.abs(U[r][k]) + 1e-12) r = i
        const top = Math.abs(U[r][k])
        const pari = U.map((x, i) => (i >= k && Math.abs(Math.abs(x[k]) - top) < 1e-12 ? `U:${i},${k}` : '')).filter(Boolean)
        spazio({
          view: quadro({}, { ...zeri(k), ...suColonna(k, n, 'compare', k) }),
          line: 6,
          msg: `Colonna ${k + 1}, dalla diagonale in giù. Come pivot si sceglie il numero più grande in valore assoluto.`,
          vars: { k },
          ask: top > 1e-12 ? { type: 'pick', target: 'matrix', prompt: `Tocca in $U$ il numero che diventa il pivot della colonna ${k + 1}`, answer: pari, hint: 'Conta il valore assoluto, quindi un numero negativo può vincere.' } : undefined,
        })
        if (top < 1e-12) {
          spazio({ view: quadro({}, { ...zeri(k), ...suColonna(k, n, 'bad', k) }), line: 11, msg: `La colonna è già tutta nulla. La matrice è **singolare**. $PA = LU$ esiste lo stesso, con uno zero sulla diagonale di $U$.` })
          continue
        }
        if (r !== k) {
          ;[U[k], U[r]] = [U[r], U[k]]
          ;[P[k], P[r]] = [P[r], P[k]]
          for (let j = 0; j < k; j++) [L[k][j], L[r][j]] = [L[r][j], L[k][j]]
          spazio({ view: quadro(k ? { ...suRiga(k, k, 'swap'), ...suRiga(r, k, 'swap') } : {}, { ...zeri(k), ...suRiga(k, n, 'swap', k), ...suRiga(r, n, 'swap', k), [`${k},${k}`]: 'pivot' }, `R_{${k + 1}} \\leftrightarrow R_{${r + 1}}`), line: 7, msg: `Le righe ${k + 1} e ${r + 1} si scambiano${k ? ', anche nella parte di $L$ già scritta' : ''}. Ora il pivot è $${fr(U[k][k])}$.`, vars: { k, r } })
        }
      } else if (Math.abs(U[k][k]) < 1e-12) {
        spazio({ view: quadro({}, { ...zeri(k), [`${k},${k}`]: 'bad' }), line: 7, msg: `Il pivot è zero e per zero non si divide. Senza scambi di righe la fattorizzazione **non si può fare**. Prova con il pivoting.` })
        return frames
      }
      for (let i = k + 1; i < n; i++) {
        const prima = U[i][k]
        const m = prima / U[k][k]
        spazio({
          view: quadro({ [`${i},${k}`]: 'frontier' }, { ...zeri(k), [`${k},${k}`]: 'pivot', [`${i},${k}`]: 'active' }, `\\ell_{${i + 1}${k + 1}} = \\dfrac{${fr(prima)}}{${fr(U[k][k])}}`),
          line: riga(11),
          msg: `Per annullare $${fr(prima)}$ si divide per il pivot.`,
          vars: { k, i },
          ask: quanto(`Quanto vale il moltiplicatore $\\ell_{${i + 1}${k + 1}}$? Vanno bene anche le frazioni, per esempio 3/4.`, m, 'È il numero da annullare diviso il pivot, con il suo segno.'),
        })
        L[i][k] = m
        for (let j = k; j < n; j++) U[i][j] -= m * U[k][j]
        U[i][k] = 0
        spazio({
          view: quadro({ [`${i},${k}`]: 'done' }, { ...zeri(k), ...suRiga(i, n, 'active', k), [`${k},${k}`]: 'pivot', [`${i},${k}`]: 'done' }, `R_{${i + 1}} \\leftarrow R_{${i + 1}} ${m < 0 ? '+' : '-'} ${fr(Math.abs(m))}\\,R_{${k + 1}}`),
          line: riga(12),
          msg: Math.abs(m) < 1e-12 ? 'C’era già uno zero, quindi il moltiplicatore è 0 e la riga non cambia.' : `$${fr(m)}$ va in $L$, nello stesso posto del numero che ha annullato. Alla riga ${i + 1} di $U$ si toglie $${fr(m)}$ volte la riga ${k + 1}.`,
          vars: { k, i, 'L[i,k]': cifra(m) },
        })
      }
    }
    const diag = U.map((x, i) => x[i])
    const pari = P.reduce((s, _, i) => s + P.slice(i + 1).filter((x) => x < P[i]).length, 0) % 2 === 0
    const D = diag.reduce((s, v) => s * v, pari ? 1 : -1)
    const Pm = P.map((x) => P.map((_, j) => (x === j ? 1 : 0)))
    spazio({
      view: pila(fila(...(con ? [griglia(Pm, 'P')] : []), griglia(L, 'L', Object.fromEntries(L.flatMap((x, i) => x.map((_, j) => [`${i},${j}`, 'done' as Tone]).filter((_, j) => j < i)))), griglia(U, 'U', Object.fromEntries(diag.map((_, i) => [`${i},${i}`, 'path' as Tone])))), formula(`${con ? 'PA' : 'A'} = LU, \\qquad \\det A = ${con && !pari ? '-' : ''}${diag.map(tonda).join(' \\cdot ')} = ${fr(D)}`)),
      line: riga(13),
      msg: `Fatto. ${con ? 'Con il pivoting tutti i numeri di $L$ sono al massimo 1 in valore assoluto. ' : ''}Il determinante si legge dalla diagonale di $U$${con ? ', cambiando segno a ogni scambio' : ''}.`,
    })
    return frames
  },
  explain: `## L’idea

Risolvere un sistema triangolare è facile. Allora si scrive $A$ come prodotto di due triangolari, $L$ inferiore con gli 1 sulla diagonale e $U$ superiore.

$U$ è il risultato dell’eliminazione di Gauss. $L$ è il quaderno dove si annotano i moltiplicatori, ognuno nel posto del numero che ha annullato.

## Quando esiste senza scambi

$A = LU$ esiste ed è unica se tutti i minori principali di testa, dal primo al $(n-1)$-esimo, sono diversi da zero. Se un pivot è zero l’algoritmo si ferma, anche quando $A$ è invertibile.

## Perché il pivoting

Con gli scambi di righe si ottiene $PA = LU$, che esiste **per ogni** matrice quadrata. Inoltre i moltiplicatori non superano 1 in modulo e gli errori di arrotondamento restano sotto controllo.

## A che cosa serve

- Per risolvere $Ax = b$ si risolve $Ly = Pb$ e poi $Ux = y$.
- Per il determinante si moltiplica la diagonale di $U$ e si cambia segno per ogni scambio.
- Con un nuovo termine noto non si rifà la fattorizzazione, bastano altre $n^2$ operazioni.`,
  costs: [
    { op: 'Fattorizzazione', worst: '$\\tfrac{n^3}{3}$', note: 'raddoppiando $n$ il lavoro si moltiplica per otto' },
    { op: 'Ogni nuovo termine noto', worst: '$n^2$' },
  ],
}

/* ------------------------------------------------- Cholesky */
export const choleskyAlgo: Algorithm = {
  id: 'cholesky',
  name: 'Fattorizzazione di Cholesky',
  chapter: 5,
  important: true,
  blurb: 'Per le matrici simmetriche e definite positive ne basta una, L per la sua trasposta. Se si inceppa, la matrice non era definita positiva.',
  pseudo: [
    'def cholesky(A):',
    '    n = len(A)',
    '    L = np.zeros((n, n))',
    '    for j in range(n):',
    '        d = A[j, j] - np.sum(L[j, :j] ** 2)',
    '        if d <= 0:',
    '            raise ValueError("non definita positiva")',
    '        L[j, j] = np.sqrt(d)',
    '        for i in range(j + 1, n):',
    '            s = np.sum(L[i, :j] * L[j, :j])',
    '            L[i, j] = (A[i, j] - s) / L[j, j]',
    '    return L',
  ],
  fields: [{ key: 'A', label: 'La matrice $A$, da scrivere simmetrica', type: 'matrice', righe: 3, colonne: 3, max: 99 }],
  defaults: { A: [[4, 2, -2], [2, 10, 5], [-2, 5, 6]] },
  random: (r) => {
    const L = [[r.int(1, 3), 0, 0], [r.int(-2, 3), r.int(1, 3), 0], [r.int(-2, 3), r.int(-2, 3), r.int(1, 3)]]
    const A = mat(L, tr(L))
    if (r.next() < 0.22) A[2][2] -= L[2][2] ** 2 + r.int(0, 3)
    return { A }
  },
  run: ({ A }: { A?: Mat }) => {
    const a = A!
    const n = 3
    const L: Casella[][] = a.map((_, i) => a.map((__, j) => (j > i ? 0 : null)))
    const v = (i: number, j: number) => Number(L0[i][j])
    const L0 = Array.from({ length: n }, () => [0, 0, 0])
    const quadro = (ta: Record<string, Tone>, tl: Record<string, Tone>, ...f: string[]) => pila(fila(griglia(a, 'A', ta), griglia(L.map((r) => [...r]), 'L', { '0,1': 'muted', '0,2': 'muted', '1,2': 'muted', ...tl })), ...(f.length ? [formula(...f)] : []))
    const storta = a.flatMap((r, i) => r.map((x, j) => [i, j, x] as const)).filter(([i, j, x]) => x !== a[j][i])
    if (storta.length) return [{ view: griglia(a, 'A', Object.fromEntries(storta.map(([i, j]) => [`${i},${j}`, 'bad' as Tone]))), line: 1, msg: 'Questa matrice **non è simmetrica**, quindi Cholesky non si applica. I numeri evidenziati dovrebbero essere uguali a due a due.' }]
    const frames: Frame[] = [{ view: quadro({}, {}), line: 3, msg: '$A$ è simmetrica. Si cerca una sola matrice $L$, triangolare inferiore, tale che $A = LL^T$. Si riempie una colonna alla volta.' }]
    for (let j = 0; j < n; j++) {
      const prima = L0[j].slice(0, j)
      const d = a[j][j] - prima.reduce((s, x) => s + x * x, 0)
      const sotto = `${fr(a[j][j])}${prima.map((x) => ` - ${tonda(x)}^2`).join('')}`
      frames.push({
        view: quadro({ [`${j},${j}`]: 'active' }, { [`${j},${j}`]: 'frontier', ...(j ? suRiga(j, j, 'compare') : {}) }, `\\ell_{${j + 1}${j + 1}} = \\sqrt{${sotto}}`),
        line: 5,
        msg: j ? `Dal numero sulla diagonale di $A$ si tolgono i quadrati già scritti nella riga ${j + 1} di $L$. Poi si fa la radice.` : 'Il primo numero è la radice di $a_{11}$.',
        vars: { j },
        ask: d > 1e-12 ? quanto(`Quanto vale $\\ell_{${j + 1}${j + 1}}$?`, Math.sqrt(d), `Sotto radice c’è $${fr(d)}$.`) : scegli(`Sotto radice viene $${fr(d)}$. Che cosa vuol dire?`, ['$A$ non è definita positiva', 'Bisogna scambiare due righe', '$L$ ha un numero negativo sulla diagonale'], j, 'Cholesky funziona se e solo se tutte le radici si possono fare con numeri positivi.'),
      })
      if (d <= 1e-12) {
        frames.push({ view: quadro({ [`${j},${j}`]: 'bad' }, { [`${j},${j}`]: 'bad' }, `d = ${sotto} = ${fr(d)} \\le 0`), line: 7, msg: `Sotto radice c’è $${fr(d)}$, che non è positivo. L’algoritmo si ferma e intanto ha dimostrato che $A$ **non è definita positiva**. È il modo più economico per controllarlo.` })
        return frames
      }
      L0[j][j] = Math.sqrt(d)
      L[j][j] = radice(d)
      frames.push({ view: quadro({ [`${j},${j}`]: 'active' }, { [`${j},${j}`]: 'done' }, `\\ell_{${j + 1}${j + 1}} = \\sqrt{${sotto}} = ${radice(d)}`), line: 8, msg: `$\\ell_{${j + 1}${j + 1}} = ${radice(d)}$.${j < n - 1 ? ' Ora si divide per questo numero tutto quello che sta sotto.' : ''}`, vars: { j, d: cifra(d) } })
      for (let i = j + 1; i < n; i++) {
        const s = Array.from({ length: j }, (_, k) => v(i, k) * v(j, k)).reduce((x, y) => x + y, 0)
        const x = (a[i][j] - s) / L0[j][j]
        const sopra = `${fr(a[i][j])}${Array.from({ length: j }, (_, k) => ` - ${tonda(v(i, k))} \\cdot ${tonda(v(j, k))}`).join('')}`
        L0[i][j] = x
        L[i][j] = x
        frames.push({ view: quadro({ [`${i},${j}`]: 'active', [`${j},${i}`]: 'active' }, { [`${i},${j}`]: 'done', [`${j},${j}`]: 'pivot' }, `\\ell_{${i + 1}${j + 1}} = \\dfrac{${sopra}}{${radice(d)}} = ${fr(x)}`), line: 11, msg: j ? `Si toglie il prodotto fra le righe ${i + 1} e ${j + 1} di $L$, poi si divide per $\\ell_{${j + 1}${j + 1}}$.` : `$a_{${i + 1}1}$ diviso $\\ell_{11}$.`, vars: { i, j } })
      }
    }
    frames.push({ view: fila(griglia(L, 'L', Object.fromEntries([0, 1, 2].flatMap((i) => Array.from({ length: i + 1 }, (_, j) => [`${i},${j}`, 'path' as Tone])))), griglia(tr(L0).map((r) => r.map((x) => (Math.abs(x) < 1e-12 ? 0 : x))), 'Lᵀ')), line: 12, msg: 'Fatto, $A = LL^T$. Se si arriva in fondo $A$ è definita positiva, e il determinante è il quadrato del prodotto della diagonale di $L$.' })
    return frames
  },
  explain: `## Quando si può fare

$A = LL^T$ con diagonale positiva esiste **se e solo se** $A$ è simmetrica e definita positiva. In quel caso $L$ è unica.

## Come si ricordano le formule

Non serve ricordarle. Si scrive $LL^T$ con le incognite e si confronta con $A$, partendo dal primo numero in alto a sinistra e scendendo lungo la colonna. Ogni equazione ha una sola incognita nuova.

## Perché conviene

Costa metà della LU, non ha bisogno di scambi di righe ed è stabile. È anche il controllo più veloce per sapere se una matrice simmetrica è definita positiva. Per questo ~np.linalg.cholesky~ dà un errore quando non lo è.`,
  costs: [{ op: 'Fattorizzazione', worst: '$\\tfrac{n^3}{6}$', note: 'la metà della LU' }],
}

/* ------------------------------------------------- sostituzioni */
function sostituzione(verso: 'avanti' | 'indietro'): Algorithm {
  const giu = verso === 'avanti'
  const [N, y, b] = giu ? ['L', 'y', 'b'] : ['U', 'x', 'y']
  return {
    id: verso,
    name: giu ? 'Sostituzione in avanti' : 'Sostituzione all’indietro',
    chapter: 7,
    important: !giu,
    blurb: giu ? 'Con una matrice triangolare inferiore si parte dalla prima riga, che ha una sola incognita, e si scende.' : 'Con una matrice triangolare superiore si parte dall’ultima riga e si risale.',
    pseudo: giu
      ? ['def avanti(L, b):', '    n = len(b)', '    y = np.zeros(n)', '    for i in range(n):', '        s = np.sum(L[i, :i] * y[:i])', '        y[i] = (b[i] - s) / L[i, i]', '    return y']
      : ['def indietro(U, y):', '    n = len(y)', '    x = np.zeros(n)', '    for i in range(n - 1, -1, -1):', '        s = np.sum(U[i, i + 1:] * x[i + 1:])', '        x[i] = (y[i] - s) / U[i, i]', '    return x'],
    fields: [
      { key: 'M', label: `La matrice $${N}$`, type: 'matrice', righe: 3, colonne: 3, max: 50 },
      { key: 'b', label: `Il termine noto $${b}$`, type: 'matrice', righe: 3, colonne: 1, max: 99 },
    ],
    defaults: giu ? { M: [[3, 0, 0], [1, 2, 0], [2, -1, 4]], b: [6, 4, 15] } : { M: [[2, 1, -1], [0, 3, 2], [0, 0, 4]], b: [5, 4, -4] },
    random: (r) => {
      const M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? nz(r, 1, 4) * (r.next() < 0.2 ? -1 : 1) : (giu ? j < i : j > i) ? r.int(-3, 4) : 0)))
      return { M, b: mv(M, [0, 1, 2].map(() => r.int(-3, 4))) }
    },
    run: ({ M, b: t }) => {
      const m = (M as Mat).map((r, i) => r.map((v, j) => ((giu ? j > i : j < i) ? 0 : v)))
      const tn = t as Vet
      const sol: (number | null)[] = [null, null, null]
      const fuori = Object.fromEntries(m.flatMap((_, i) => m.map((__, j) => [`${i},${j}`, 'muted' as Tone])).filter((_, q) => (giu ? q % 3 > Math.floor(q / 3) : q % 3 < Math.floor(q / 3))))
      const quadro = (tm: Record<string, Tone>, ts: Record<string, Tone>, tb: Record<string, Tone>, ...f: string[]) => pila(fila(griglia(m, N, { ...fuori, ...tm }), griglia(colonna([...sol]), y, ts), griglia(colonna(tn), b, tb)), ...(f.length ? [formula(...f)] : []))
      const ordine = giu ? [0, 1, 2] : [2, 1, 0]
      const frames: Frame[] = [{
        view: quadro({}, {}, {}),
        line: 3,
        msg: `Il sistema $${N}${y} = ${b}$ ha gli zeri ${giu ? 'sopra' : 'sotto'} la diagonale. Una riga ha una sola incognita, e si comincia da quella.`,
        ask: scegli('Da quale riga si comincia?', giu ? ['Dalla prima', 'Dall’ultima', 'È lo stesso'] : ['Dall’ultima', 'Dalla prima', 'È lo stesso'], tn[0], 'Si cerca la riga che ha un solo numero diverso da zero, quello sulla diagonale.'),
      }]
      ordine.forEach((i, passo) => {
        const altri = giu ? [0, 1, 2].filter((j) => j < i) : [0, 1, 2].filter((j) => j > i)
        const s = altri.reduce((q, j) => q + m[i][j] * sol[j]!, 0)
        const p = m[i][i]
        const num = `${fr(tn[i])}${altri.map((j) => ` - ${tonda(m[i][j])} \\cdot ${tonda(sol[j]!)}`).join('')}`
        const nome = `${y}_{${i + 1}}`
        const accesi = Object.fromEntries(altri.map((j) => [`${i},${j}`, 'compare' as Tone]))
        const usati = Object.fromEntries(altri.map((j) => [`${j},0`, 'compare' as Tone]))
        if (Math.abs(p) < 1e-12) {
          frames.push({ view: quadro({ [`${i},${i}`]: 'bad' }, {}, {}), line: 6, msg: `Sulla diagonale c’è uno zero e non si può dividere. La matrice è **singolare**, quindi il sistema non ha una sola soluzione.` })
          return
        }
        if (frames[frames.length - 1].line === 6 && Object.values((frames[frames.length - 1].view as any).views?.[0]?.views?.[0]?.tones ?? {}).includes('bad')) return
        frames.push({
          view: quadro({ ...accesi, [`${i},${i}`]: 'pivot' }, { ...usati, [`${i},0`]: 'frontier' }, { [`${i},0`]: 'active' }, `${nome} = \\dfrac{${num}}{${fr(p)}}`),
          line: 5,
          msg: altri.length ? `Riga ${i + 1}. Le incognite già trovate passano a destra con il segno cambiato, poi si divide per la diagonale.` : `Riga ${i + 1}. C’è una sola incognita, basta dividere.`,
          vars: { i },
          ask: quanto(`Quanto vale $${nome}$?`, (tn[i] - s) / p, altri.length ? `Il numeratore è $${num} = ${fr(tn[i] - s)}$.` : 'Termine noto diviso il numero sulla diagonale.'),
        })
        sol[i] = (tn[i] - s) / p
        frames.push({ view: quadro({ [`${i},${i}`]: 'pivot' }, { [`${i},0`]: 'done' }, {}, `${nome} = \\dfrac{${num}}{${fr(p)}} = ${fr(sol[i]!)}`), line: 6, msg: `$${nome} = ${fr(sol[i]!)}$. ${passo < 2 ? 'Adesso la riga successiva ha una sola incognita.' : ''}`, vars: { i, [`${y}[${i}]`]: cifra(sol[i]!) } })
      })
      if (sol.every((v) => v !== null)) frames.push({ view: quadro({}, { '0,0': 'path', '1,0': 'path', '2,0': 'path' }, {}, `${y} = ${frVet(sol as Vet)}`), line: 7, msg: `Il sistema è risolto. Per controllare basta rimettere i numeri in una riga qualsiasi.` })
      return frames
    },
    explain: giu
      ? `## La formula

$$y_i = \\frac{1}{\\ell_{ii}}\\Bigl(b_i - \\sum_{j<i} \\ell_{ij}\\,y_j\\Bigr)$$

Ogni riga aggiunge una sola incognita nuova, e tutte quelle a sinistra sono già note.

## Dove si usa

È il primo passo dopo la fattorizzazione. Da $PA = LU$ il sistema $Ax = b$ diventa $Ly = Pb$, che si risolve in avanti, e poi $Ux = y$, che si risolve all’indietro.

Nella LU la diagonale di $L$ è fatta di 1, quindi le divisioni non servono. In Cholesky invece servono.`
      : `## La formula

$$x_i = \\frac{1}{u_{ii}}\\Bigl(y_i - \\sum_{j>i} u_{ij}\\,x_j\\Bigr)$$

Si parte dall’ultima riga perché è l’unica con una sola incognita.

## Quando funziona

Serve che tutti i numeri sulla diagonale siano diversi da zero, cioè che la matrice sia invertibile.

## In Python

Gli indici che scendono si scrivono ~range(n - 1, -1, -1)~. Il secondo $-1$ è il valore dove ci si ferma, escluso, quindi l’ultimo indice usato è 0.`,
    costs: [{ op: 'Un sistema triangolare', worst: '$\\tfrac{n^2}{2}$', note: 'moltiplicazioni e divisioni' }],
  }
}
export const avantiAlgo = sostituzione('avanti')
export const indietroAlgo = sostituzione('indietro')

/* ------------------------------------------------- SVD a mano */
const SVD2: Mat[] = [[[3, 0], [4, 5]], [[2, 2], [-1, 1]], [[0, -3], [2, 0]], [[4, 0], [3, -5]], [[2, 1], [1, 2]], [[1, 2], [2, 1]], [[3, 1], [1, 3]], [[1, 1], [-1, 1]], [[2, -1], [2, 1]], [[5, 0], [4, 3]], [[1, 2], [2, 4]]]
export const svdMano: Algorithm = {
  id: 'svd-mano',
  name: 'Valori singolari a mano',
  chapter: 6,
  important: true,
  blurb: 'Si costruisce AᵀA, si trovano i suoi autovalori e se ne fa la radice. Poi U arriva quasi gratis.',
  pseudo: [
    'def svd_a_mano(A):',
    '    C = A.T @ A',
    '    val, V = np.linalg.eigh(C)',
    '    ordine = np.argsort(val)[::-1]',
    '    s = np.sqrt(val[ordine])',
    '    V = V[:, ordine]',
    '    U = A @ V / s',
    '    return U, s, V.T',
  ],
  fields: [{ key: 'A', label: 'La matrice $A$', type: 'matrice', righe: 2, colonne: 2, max: 20 }],
  defaults: { A: SVD2[0] },
  random: (r) => ({ A: r.pick(SVD2) }),
  run: ({ A }: { A?: Mat }) => {
    const a = A!
    const C = mat(tr(a), a)
    const T = C[0][0] + C[1][1]
    const D = C[0][0] * C[1][1] - C[0][1] * C[1][0]
    const delta = Math.max(0, T * T - 4 * D)
    const [l1, l2] = [(T + Math.sqrt(delta)) / 2, Math.max(0, (T - Math.sqrt(delta)) / 2)]
    const { vec } = autoSim(C)
    const v1 = vec.map((r) => r[0])
    const ga = griglia(a, 'A')
    const frames: Frame[] = [
      { view: ga, line: 1, msg: 'I valori singolari di $A$ non sono i suoi autovalori. Sono le radici degli autovalori di $A^TA$.', ask: quanto('Quanto vale il primo numero di $A^TA$, in alto a sinistra?', C[0][0], 'È la prima colonna di $A$ moltiplicata per se stessa.') },
      { view: fila(ga, griglia(C, 'Aᵀ A', { '0,0': 'done', '1,1': 'done', '0,1': 'compare', '1,0': 'compare' })), line: 2, msg: '$A^TA$ è sempre simmetrica, quindi i due numeri fuori dalla diagonale coincidono. Sulla diagonale ci sono i quadrati delle lunghezze delle colonne di $A$.' },
      { view: pila(griglia(C, 'Aᵀ A'), formula(`\\lambda^2 ${segnato(-T)}\\lambda ${segnato(D)} = 0`, `\\lambda_1 = ${fr(l1)}, \\qquad \\lambda_2 = ${fr(l2)}`)), line: 3, msg: `La traccia è $${fr(T)}$ e il determinante è $${fr(D)}$. Gli autovalori non sono mai negativi, qui sono $${fr(l1)}$ e $${fr(l2)}$.`, vars: { val: `[${cifra(l2)}, ${cifra(l1)}]` }, ask: quanto('Quanto vale $\\sigma_1$? Con due decimali basta.', Math.sqrt(l1), `È la radice di $${fr(l1)}$.`) },
      { view: pila(griglia(C, 'Aᵀ A'), formula(`\\sigma_1 = \\sqrt{${fr(l1)}} = ${radice(l1)} \\approx ${cifra(Math.sqrt(l1))}`, `\\sigma_2 = \\sqrt{${fr(l2)}} = ${radice(l2)} \\approx ${cifra(Math.sqrt(l2))}`)), line: 5, msg: `I valori singolari sono in ordine decrescente. Il controllo è veloce, $\\sigma_1\\sigma_2$ deve fare $|\\det A| = ${fr(Math.abs(a[0][0] * a[1][1] - a[0][1] * a[1][0]))}$.`, vars: { s: `[${cifra(Math.sqrt(l1))}, ${cifra(Math.sqrt(l2))}]` } },
    ]
    const u1 = mv(a, v1).map((x) => x / Math.sqrt(l1 || 1))
    frames.push({ view: formula(`v_1 \\approx (${v1.map((x) => cifra(x, 3)).join(',\\; ')})^T`, `u_1 = \\dfrac{1}{\\sigma_1}Av_1 \\approx (${u1.map((x) => cifra(x, 3)).join(',\\; ')})^T`), line: 7, msg: '$v_1$ è l’autovettore di $A^TA$ con lunghezza 1. Moltiplicandolo per $A$ e dividendo per $\\sigma_1$ si ottiene $u_1$, senza risolvere un altro problema.' })
    const rg = l2 > 1e-10 ? 2 : l1 > 1e-10 ? 1 : 0
    frames[frames.length - 1].ask = scegli('Che rango ha $A$?', [String(rg), String(rg === 2 ? 1 : 2), '0'], T, 'Il rango è il numero di valori singolari diversi da zero.')
    frames.push({ view: formula(`\\|A\\|_2 = \\sigma_1 = ${radice(l1)} \\qquad \\|A\\|_F = \\sqrt{\\sigma_1^2 + \\sigma_2^2} = ${radice(T)}`, rg === 2 ? `K_2(A) = \\dfrac{\\sigma_1}{\\sigma_2} \\approx ${cifra(Math.sqrt(l1 / l2))}` : 'K_2(A) = \\infty'), line: 8, msg: `Dai valori singolari si leggono rango ($${rg}$), norma 2, norma di Frobenius e numero di condizione.` })
    return frames
  },
  explain: `## Perché passare da AᵀA

Se $A = U\\Sigma V^T$ allora $A^TA = V\\Sigma^2V^T$. Quindi le colonne di $V$ sono gli autovettori di $A^TA$ e i $\\sigma_i^2$ sono i suoi autovalori.

$$\\sigma_i = \\sqrt{\\lambda_i(A^TA)} \\qquad u_i = \\frac{1}{\\sigma_i}Av_i$$

## Le trappole

- Gli autovalori di $A$ non c’entrano. Per $\\begin{pmatrix} 0 & -3 \\\\ 2 & 0 \\end{pmatrix}$ non sono nemmeno reali, mentre i valori singolari sono 3 e 2.
- La radice va fatta. Se fra le risposte ci sono 9 e 4 al posto di 3 e 2, chi le ha scritte ti sta aspettando.
- I valori singolari non sono mai negativi e si scrivono dal più grande al più piccolo.

## Nella pratica

Per matrici grandi non si costruisce $A^TA$, perché il suo numero di condizione è il quadrato di quello di $A$. Si usa ~np.linalg.svd~.`,
  costs: [{ op: 'SVD di una matrice $m \\times n$', worst: '$\\sim mn^2$', note: 'con $m \\ge n$' }],
}

/* ------------------------------------------------- equazioni normali */
export const normali: Algorithm = {
  id: 'normali',
  name: 'Equazioni normali',
  chapter: 8,
  important: true,
  blurb: 'Quando le equazioni sono più delle incognite si cerca la x che sbaglia di meno. Basta un sistema quadrato.',
  pseudo: [
    'def minimi_quadrati(A, b):',
    '    C = A.T @ A',
    '    d = A.T @ b',
    '    L = np.linalg.cholesky(C)',
    '    y = avanti(L, d)',
    '    x = indietro(L.T, y)',
    '    r = b - A @ x',
    '    return x, r',
  ],
  fields: [
    { key: 'A', label: 'La matrice $A$', type: 'matrice', righe: 4, colonne: 2, max: 20 },
    { key: 'b', label: 'Il termine noto $b$', type: 'matrice', righe: 4, colonne: 1, max: 50 },
  ],
  defaults: { A: [[1, 0], [1, 1], [1, 2], [1, 3]], b: [1, 2, 2, 4] },
  random: (r) => {
    const A = [0, 1, 2, 3].map(() => [r.next() < 0.6 ? 1 : r.int(-2, 2), r.int(-2, 3)])
    const x = [r.int(-2, 3), r.int(-2, 3)]
    return { A, b: mv(A, x).map((v) => v + r.int(-1, 1)) }
  },
  run: ({ A, b }) => {
    const a = A as Mat
    const t = b as Vet
    const C = mat(tr(a), a)
    const d = mv(tr(a), t)
    const D = C[0][0] * C[1][1] - C[0][1] ** 2
    const frames: Frame[] = [
      { view: fila(griglia(a, 'A'), griglia(colonna(t), 'b')), line: 1, msg: 'Quattro equazioni e due incognite. Di solito nessuna $x$ le soddisfa tutte, quindi si cerca quella che rende più piccolo $\\|Ax - b\\|_2$.', ask: scegli('Che forma ha $A^TA$?', ['$2 \\times 2$', '$4 \\times 4$', '$4 \\times 2$'], t[0], '$A^T$ è $2 \\times 4$ e $A$ è $4 \\times 2$.') },
      { view: fila(griglia(tr(a), 'Aᵀ'), griglia(a, 'A'), griglia(C, 'Aᵀ A', { '0,0': 'done', '1,1': 'done', '0,1': 'compare', '1,0': 'compare' })), line: 2, msg: 'Si moltiplica per $A^T$ da sinistra. $A^TA$ è piccola e simmetrica.', ask: quanto('Ora il termine noto. Quanto vale il primo numero di $A^Tb$?', d[0], 'Prima colonna di $A$ per $b$.') },
      { view: fila(griglia(tr(a), 'Aᵀ'), griglia(colonna(t), 'b'), griglia(colonna(d), 'Aᵀ b', { '0,0': 'done', '1,0': 'done' })), line: 3, msg: `Con lo stesso prodotto si ottiene il nuovo termine noto, $${frVet(d)}$.` },
    ]
    if (Math.abs(D) < 1e-9) {
      frames.push({ view: pila(griglia(C, 'Aᵀ A', { '0,0': 'bad', '0,1': 'bad', '1,0': 'bad', '1,1': 'bad' }), formula('\\det(A^TA) = 0')), line: 4, msg: 'Le due colonne di $A$ sono dipendenti, quindi $A^TA$ è singolare. La soluzione esiste lo stesso ma **non è unica**. Fra le infinite si prende quella di norma minima, con la SVD.' })
      return frames
    }
    const x = [(d[0] * C[1][1] - C[0][1] * d[1]) / D, (C[0][0] * d[1] - C[1][0] * d[0]) / D]
    const r = t.map((v, i) => v - a[i][0] * x[0] - a[i][1] * x[1])
    const q = r.reduce((s, v) => s + v * v, 0)
    frames.push({ view: formula(`${frMat(C)} \\begin{pmatrix} x_1 \\\\ x_2 \\end{pmatrix} = \\begin{pmatrix} ${d.map(fr).join(' \\\\ ')} \\end{pmatrix}`, `\\det(A^TA) = ${fr(D)} > 0`), line: 4, msg: 'Le colonne di $A$ sono indipendenti, quindi $A^TA$ è definita positiva. C’è **una sola** soluzione e si può usare Cholesky.', ask: quanto('Quanto vale $x_1$? Vanno bene frazioni o due decimali.', x[0], `Con Cramer è $\\frac{${fr(d[0] * C[1][1] - C[0][1] * d[1])}}{${fr(D)}}$.`, 0.011) })
    frames.push({ view: formula(`x_1 = \\dfrac{${tonda(d[0])} \\cdot ${tonda(C[1][1])} - ${tonda(C[0][1])} \\cdot ${tonda(d[1])}}{${fr(D)}} = ${fr(x[0])}`, `x_2 = \\dfrac{${tonda(C[0][0])} \\cdot ${tonda(d[1])} - ${tonda(C[1][0])} \\cdot ${tonda(d[0])}}{${fr(D)}} = ${fr(x[1])}`), line: 6, msg: 'Per un sistema 2 per 2 a mano conviene Cramer. Il computer usa le due sostituzioni.', vars: { x: `[${x.map((v) => cifra(v)).join(', ')}]` }, ask: q > 1e-12 ? scegli('Il residuo $r = b - Ax$ con che cosa è perpendicolare?', ['Con le colonne di $A$', 'Con $b$', 'Con la soluzione $x$'], x[0] * 7, 'Le equazioni normali dicono $A^T(b - Ax) = 0$.') : undefined })
    frames.push({ view: pila(fila(griglia(colonna(t), 'b'), griglia(colonna(mv(a, x)), 'A x'), griglia(colonna(r), 'r', Object.fromEntries(r.map((_, i) => [`${i},0`, 'active' as Tone])))), formula(`\\|r\\|_2^2 = ${fr(q)}, \\qquad A^Tr = ${frVet(mv(tr(a), r))}`)), line: 8, msg: q < 1e-12 ? 'Il residuo è zero. Le quattro equazioni erano compatibili e la soluzione è esatta.' : `Il residuo non è zero, ma è perpendicolare alle colonne di $A$. Nessun’altra $x$ fa scendere $\\|r\\|_2^2$ sotto $${fr(q)}$.` })
    return frames
  },
  explain: `## Da dove vengono

Minimizzare $\\|Ax - b\\|_2^2$ vuol dire annullare il gradiente $2A^T(Ax - b)$. Resta

$$A^TA\\,x = A^Tb$$

## Che cosa dicono le ipotesi

- La soluzione **esiste sempre**, qualunque siano $A$ e $b$.
- È **unica** se e solo se le colonne di $A$ sono indipendenti, cioè $\\operatorname{rg}(A) = n$.
- Se il rango è più basso le soluzioni sono infinite e si sceglie quella di norma minima.

## Il punto debole

$K_2(A^TA) = K_2(A)^2$. Se $A$ è già mal condizionata le equazioni normali peggiorano la situazione, e allora conviene la SVD o ~np.linalg.lstsq~.`,
  costs: [
    { op: 'Costruire $A^TA$', worst: '$\\tfrac{mn^2}{2}$', note: 'metà, perché è simmetrica' },
    { op: 'Cholesky', worst: '$\\tfrac{n^3}{6}$' },
  ],
}
