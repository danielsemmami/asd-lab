import type { Generator } from '../../../exercises/types'
import type { Rng } from '../../../lib/types'
import { radice } from '../algorithms/base'
import { frMat, frazione } from '../num/frazioni'
import { avanti, dot, indietro, mat, mv, norma1, normaInf, tr, type Mat } from '../num/matrici'
import { elenco, n, nonZero, par, polinomio, quanto, r, tre, vet } from './base'

const fr = (v: number) => `$${frazione(v)}$`
const col = (v: number[]) => r`\begin{pmatrix} ${v.join(r` \\ `)} \end{pmatrix}`

/** L ha uno sulla diagonale, U pivot diversi da zero. Il prodotto è intero. */
function fattori(g: Rng, m: number): { L: Mat; U: Mat; A: Mat } {
  const L = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? 1 : j < i ? g.int(-2, 3) : 0)))
  const U = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (i === j ? nonZero(g, -3, 4) : j > i ? g.int(-3, 4) : 0)))
  L[1][0] ||= 2
  if (m > 2) L[2][1] ||= -1
  return { L, U, A: mat(L, U) }
}
const triangolare = (g: Rng, giu: boolean): Mat => Array.from({ length: 3 }, (_, i) => Array.from({ length: 3 }, (_, j) => (i === j ? g.pick([1, 2, 3, -1, 2]) : (giu ? j < i : j > i) ? g.int(-2, 3) : 0)))

/* ---------------------------------------------------- 5. fattorizzazioni */
const cap5: Generator[] = [
  {
    id: 'c-lu', chapter: 5, name: 'Un elemento di L o di U', level: 2, algo: 'lu',
    gen(g) {
      const { L, U, A } = fattori(g, 3)
      const [M, i, j] = g.pick([['U', 2, 2], ['U', 1, 1], ['U', 1, 2], ['L', 2, 1], ['L', 2, 0], ['L', 1, 0]] as const)
      const v = (M === 'U' ? U : L)[i][j]
      return quanto(`Si fattorizza $A = ${frMat(A)}$ come $A = LU$ senza scambi di righe. Quanto vale l’elemento $${M.toLowerCase() === 'l' ? r`\ell` : 'u'}_{${i + 1}${j + 1}}$ di $${M}$?`, v, r`I moltiplicatori della prima colonna sono $${frazione(L[1][0])}$ e $${frazione(L[2][0])}$, quello della seconda è $${frazione(L[2][1])}$. Alla fine $L = ${frMat(L)}$ e $U = ${frMat(U)}$.`, 1e-6)
    },
  },
  {
    id: 'c-lu-riconosci', chapter: 5, name: 'Quale è L', level: 2, algo: 'lu',
    gen(g) {
      const { L, U, A } = fattori(g, g.int(2, 3))
      const opposta = L.map((x, i) => x.map((v, j) => (i === j ? 1 : -v)))
      const conPivot = L.map((x, i) => x.map((v, j) => (i === j && i === L.length - 1 ? U[i][i] : v)))
      return tre(g, `$${frMat(L)}$`, [`$${frMat(opposta)}$`, `$${frMat(tr(L))}$`, `$${frMat(conPivot)}$`], `Quale matrice $L$ si ottiene dalla fattorizzazione $A = LU$ di $A = ${frMat(A)}$?`, `$L$ è triangolare inferiore con uno sulla diagonale. Sotto ci vanno i moltiplicatori con il loro segno, per esempio $${r`\ell_{21}`} = \\frac{${A[1][0]}}{${A[0][0]}} = ${frazione(L[1][0])}$.`)
    },
  },
  {
    id: 'c-cholesky', chapter: 5, name: 'Cholesky a mano', level: 2, algo: 'cholesky',
    gen(g) {
      const L = [[g.int(1, 4), 0], [g.int(-3, 3), g.int(1, 4)]]
      const A = mat(L, tr(L))
      const [i, j] = g.pick([[1, 1], [1, 0], [0, 0]])
      return quanto(`Sia $A = ${frMat(A)} = LL^T$ con la diagonale di $L$ positiva. Quanto vale $${r`\ell_{${i + 1}${j + 1}}`}$?`, L[i][j], r`$\ell_{11} = \sqrt{${A[0][0]}} = ${L[0][0]}$, poi $\ell_{21} = \frac{${A[1][0]}}{${L[0][0]}} = ${L[1][0]}$ e infine $\ell_{22} = \sqrt{${A[1][1]} - ${L[1][0] ** 2}} = ${L[1][1]}$.`, 1e-6)
    },
  },
  {
    id: 'c-lu-esiste', chapter: 5, name: 'La LU esiste?', level: 2,
    gen(g) {
      const no = g.next() < 0.5
      const [a, b, c] = [nonZero(g, -2, 3), nonZero(g, -2, 4), g.int(-3, 4)]
      const [m, q] = [nonZero(g, -2, 3), nonZero(g, -2, 3)]
      const pivot2 = no ? 0 : nonZero(g, -3, 3)
      const [e, f, h] = [g.int(-3, 3), nonZero(g, -3, 3), g.int(1, 4)]
      const A = [[a, b, c], [m * a, m * b + pivot2, m * c + (e || 1)], [q * a, q * b + f, q * c + h]]
      const options = ['Sì', 'No, il secondo pivot è nullo', 'No, la matrice non è simmetrica']
      return { prompt: `Esiste la fattorizzazione $A = LU$ senza scambi di righe per $A = ${frMat(A)}$?`, kind: 'choice', options, answer: no ? 1 : 0, explain: `Il primo pivot è $${a}$. Tolto $${frazione(m)}$ volte la prima riga dalla seconda, al secondo posto resta $${pivot2}$. ${no ? `Sotto c’è $${f}$, e non si può dividere per zero.` : 'Non è zero, quindi si va avanti. La simmetria serve solo per Cholesky.'}` }
    },
  },
  {
    id: 'c-pivot', chapter: 5, name: 'Quale riga sale', level: 1, algo: 'lu',
    gen(g) {
      const p = g.sample([1, 2, 3, 4, 5, 6, 7], 3).map((v) => v * g.pick([-1, 1]))
      const A = p.map((v) => [v, g.int(-9, 9), g.int(-9, 9)])
      const i = p.reduce((m, v, k) => (Math.abs(v) > Math.abs(p[m]) ? k : m), 0)
      return { prompt: `Con il pivoting parziale, quale riga di $${frMat(A)}$ finisce al primo posto?`, kind: 'choice', options: ['La prima, non serve scambiare', 'La seconda', 'La terza'], answer: i, explain: `Si guarda solo la prima colonna e si cerca il valore assoluto più grande, che è ${Math.abs(p[i])}. Il segno non conta e nemmeno gli altri numeri della riga.` }
    },
  },
  {
    id: 'c-costo', chapter: 5, name: 'Quanto tempo in più', level: 1,
    gen(g) {
      const k = g.int(2, 4)
      const [nome, e] = g.pick([['la fattorizzazione $LU$', 3], ['la fattorizzazione di Cholesky', 3], ['la soluzione di un sistema triangolare', 2]] as const)
      return quanto(`La dimensione $n$ del sistema diventa ${k} volte più grande. Per quanto si moltiplica circa il tempo per ${nome}?`, k ** e, `Il costo cresce come $n^${e}$ e $${k}^${e} = ${k ** e}$.`, 1e-6, 'numero')
    },
  },
]

/* ----------------------------------------------------------------- 6. SVD */
const sigma = (g: Rng, k: number) => g.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k).sort((a, b) => b - a)
const cap6: Generator[] = [
  {
    id: 'c-valori-singolari', chapter: 6, name: 'Valori singolari a mano', level: 1, algo: 'svd-mano',
    gen(g) {
      const [a, b] = g.sample([1, 2, 3, 4, 5, 6, 7], 2)
      const [x, y] = [a * g.pick([-1, 1]), b * g.pick([-1, 1])]
      const anti = g.next() < 0.6
      const A = anti ? [[0, x], [y, 0]] : [[x, 0], [0, y]]
      const [M, m] = [Math.max(a, b), Math.min(a, b)]
      return tre(g, `$${M}$ e $${m}$`, [`$${M * M}$ e $${m * m}$`, x < 0 || y < 0 ? `$${Math.max(x, y)}$ e $${Math.min(x, y)}$` : `$${M + m}$ e $${M - m}$`, r`$\pm\sqrt{${a * b}}$`], `Quali sono i valori singolari di $${frMat(A)}$?`, `$A^TA = \\mathrm{diag}(${anti ? `${y * y}, ${x * x}` : `${x * x}, ${y * y}`})$ e si fanno le radici, dalla più grande. Non sono mai negativi.`)
    },
  },
  {
    id: 'c-sigma-dice', chapter: 6, name: 'Che cosa dicono i valori singolari', level: 2,
    gen(g) {
      const rk = g.int(2, 3)
      const s = sigma(g, rk)
      const zero = g.int(0, 2)
      const [k, m] = [rk + zero, rk + zero + g.int(1, 3)]
      const q = s.reduce((a, v) => a + v * v, 0)
      const lista = [...s, ...Array<number>(zero).fill(0)].join(', ')
      const tipi: [string, number, string][] = [
        [r`il rango di $A$`, rk, `I valori diversi da zero sono ${rk}.`],
        [r`$\|A\|_2$`, s[0], 'La norma 2 è il valore singolare più grande.'],
        [r`$\|A\|_F$`, Math.sqrt(q), r`Si sommano i quadrati, $${s.map((v) => v * v).join(' + ')} = ${q}$, e si fa la radice.`],
      ]
      if (!zero) tipi.push([r`$K_2(A)$`, s[0] / s[rk - 1], r`È il rapporto fra il più grande e il più piccolo, $\frac{${s[0]}}{${s[rk - 1]}}$.`])
      const [cosa, v, w] = g.pick(tipi)
      return quanto(`Una matrice $${m} \\times ${k}$ ha valori singolari ${lista}. Quanto vale ${cosa}?`, v, w, 0.01, 'anche √30 o 5/2')
    },
  },
  {
    id: 'c-rango-k', chapter: 6, name: 'Quanto si perde comprimendo', level: 2,
    gen(g) {
      const s = sigma(g, g.int(4, 5))
      const k = g.int(1, s.length - 2)
      const resto = s.slice(k)
      const q = resto.reduce((a, v) => a + v * v, 0)
      const due = g.next() < 0.55
      return tre(g, due ? `$${s[k]}$` : `$${radice(q)}$`, due ? [`$${s[k - 1]}$`, `$${radice(q)}$`, `$${s[0]}$`] : [`$${s[k]}$`, `$${resto.reduce((a, b) => a + b, 0)}$`, `$${q}$`], r`I valori singolari di $A$ sono ${s.join(', ')}. Quanto vale $\|A - A_{${k}}\|_{${due ? '2' : 'F'}}$?`, due ? `In norma 2 l’errore è il primo valore singolare lasciato fuori, il numero ${k + 1} della lista.` : r`In norma di Frobenius contano tutti quelli lasciati fuori, $\sqrt{${resto.map((v) => v * v).join(' + ')}} = \sqrt{${q}}$.`)
    },
  },
  {
    id: 'c-memoria', chapter: 6, name: 'Quanti numeri salvare', level: 1,
    gen(g) {
      const [m, k2] = [g.int(4, 30) * 10, g.int(4, 30) * 10]
      const k = g.pick([2, 5, 8, 10, 20])
      const v = k * (m + k2 + 1)
      return tre(g, `$${v}$`, [`$${k * (m + k2)}$`, `$${m * k2}$`, `$${k * m * 2 + k}$`], `Di una matrice $${m} \\times ${k2}$ si tiene l’approssimazione di rango ${k}. Quanti numeri bisogna salvare?`, `Ogni termine vuole $u_i$ con ${m} numeri, $v_i$ con ${k2} e un valore singolare. $${k}\\,(${m} + ${k2} + 1) = ${v}$, contro i ${m * k2} della matrice intera.`)
    },
  },
  {
    id: 'c-energia', chapter: 6, name: 'Energia conservata', level: 2,
    gen(g) {
      const s = sigma(g, g.int(3, 4))
      const k = g.int(1, s.length - 1)
      const [su, giu] = [s.slice(0, k), s].map((x) => x.reduce((a, v) => a + v * v, 0))
      return quanto(`I valori singolari sono ${s.join(', ')}. Che percentuale dell’energia tiene l’approssimazione di rango ${k}? Va bene anche arrotondata all’intero.`, (100 * su) / giu, r`Si usano i quadrati. $\frac{${s.slice(0, k).map((v) => v * v).join(' + ')}}{${s.map((v) => v * v).join(' + ')}} = \frac{${su}}{${giu}} \approx ${n((100 * su) / giu, 1)}\%$.`, 0.6, 'percentuale, per esempio 85')
    },
  },
  {
    id: 'c-shape-svd', chapter: 6, name: 'Le dimensioni della SVD', level: 1,
    gen(g) {
      const [m, k] = g.next() < 0.6 ? [g.int(5, 9), g.int(2, 4)] : [g.int(2, 4), g.int(5, 9)]
      const p = Math.min(m, k)
      const piena = g.next() < 0.4
      const giusta = piena ? `~(${m}, ${m})~, ~(${p},)~, ~(${k}, ${k})~` : `~(${m}, ${p})~, ~(${p},)~, ~(${p}, ${k})~`
      return tre(g, giusta, [piena ? `~(${m}, ${p})~, ~(${p},)~, ~(${p}, ${k})~` : `~(${m}, ${m})~, ~(${p},)~, ~(${k}, ${k})~`, `~(${m}, ${p})~, ~(${p}, ${p})~, ~(${k}, ${p})~`], `~A~ ha shape ~(${m}, ${k})~. Che shape hanno ~U~, ~s~ e ~VT~ dopo ~np.linalg.svd(A${piena ? '' : ', full_matrices=False'})~?`, piena ? `Nella versione completa $U$ e $V^T$ sono quadrate. I valori singolari sono un vettore lungo ${p}.` : `Nella versione ridotta si tengono solo ${p} colonne di $U$ e ${p} righe di $V^T$. I valori singolari sono un vettore.`, false)
    },
  },
  {
    id: 'c-autovalori-ata', chapter: 6, name: 'Autovalori di AᵀA', level: 2,
    gen(g) {
      const s = sigma(g, 2)
      const larga = g.next() < 0.5
      const [m, k] = larga ? [2, g.int(3, 4)] : [g.int(3, 4), 2]
      const ata = g.next() < 0.5
      const d = ata ? k : m
      const q = [s[0] ** 2, s[1] ** 2, ...Array<number>(d - 2).fill(0)]
      const f = (v: number[]) => `$${v.join(',\\ ')}$`
      return tre(g, f(q), [f([s[0], s[1], ...Array<number>(d - 2).fill(0)]), d > 2 ? f(q.slice(0, 2)) : f([...q, 0]), f([s[0] ** 2, s[1] ** 2, ...Array<number>(Math.max(1, d - 2)).fill(1)])], `$A$ è $${m} \\times ${k}$ con valori singolari ${s.join(' e ')}. Quali sono gli autovalori di $${ata ? 'A^TA' : 'AA^T'}$?`, `$${ata ? 'A^TA' : 'AA^T'}$ è $${d} \\times ${d}$, quindi gli autovalori sono ${d}. I primi due sono i quadrati dei valori singolari${d > 2 ? ', gli altri sono zero' : ''}.`)
    },
  },
]

/* ----------------------------------------- 7. sistemi e condizionamento */
const cap7: Generator[] = [
  {
    id: 'c-avanti', chapter: 7, name: 'Sostituzione in avanti', level: 1, algo: 'avanti',
    gen(g) {
      const L = triangolare(g, true)
      const x = [g.int(-3, 4), g.int(-3, 4), g.int(-3, 4)]
      const b = mv(L, x)
      avanti(L, b)
      return elenco(`Risolvi $${frMat(L)}\\,x = ${col(b)}$. Scrivi $x_1, x_2, x_3$.`, x, `Si parte dalla prima riga, che ha un’incognita sola, $x_1 = ${x[0]}$. Poi $x_2 = ${x[1]}$ e per ultimo $x_3 = ${x[2]}$, ogni volta portando a destra quello che si conosce già.`)
    },
  },
  {
    id: 'c-indietro', chapter: 7, name: 'Sostituzione all’indietro', level: 1, algo: 'indietro',
    gen(g) {
      const U = triangolare(g, false)
      const x = [g.int(-3, 4), g.int(-3, 4), g.int(-3, 4)]
      const b = mv(U, x)
      indietro(U, b)
      return elenco(`Risolvi $${frMat(U)}\\,x = ${col(b)}$. Scrivi $x_1, x_2, x_3$.`, x, `Si parte dall’ultima riga, $x_3 = ${x[2]}$. Si risale con $x_2 = ${x[1]}$ e $x_1 = ${x[0]}$.`)
    },
  },
  {
    id: 'c-cond-diag', chapter: 7, name: 'Condizionamento di una diagonale', level: 1,
    gen(g) {
      const d = g.shuffle([g.pick([0.01, 0.1, 0.5, 0.2]), g.int(1, 3), g.pick([4, 5, 8, 10])]).map((v) => v * g.pick([1, 1, -1]))
      const a = d.map(Math.abs)
      const [M, m] = [Math.max(...a), Math.min(...a)]
      return quanto(r`Quanto vale $K_2(A)$ per $A = \mathrm{diag}(${d.join(', ')})$?`, M / m, r`I valori singolari di una matrice diagonale sono i valori assoluti. $\frac{${M}}{${m}} = ${n(M / m)}$.`, 0.01, 'numero')
    },
  },
  {
    id: 'c-cond-inf', chapter: 7, name: 'Condizionamento di una 2 per 2', level: 3,
    gen(g) {
      const [a, b, c] = [g.int(1, 4), g.int(1, 3), g.int(1, 3)]
      // determinante ±1, così l'inversa ha elementi interi
      const s = g.pick([1, -1])
      const A = [[1, b], [c, b * c + s]]
      if (a > 2) A.reverse()
      const D = A[0][0] * A[1][1] - A[0][1] * A[1][0]
      const I = [[A[1][1] / D, -A[0][1] / D], [-A[1][0] / D, A[0][0] / D]]
      const inf = g.next() < 0.5
      const f = inf ? normaInf : norma1
      return quanto(r`Quanto vale $K_{${inf ? r`\infty` : 1}}(A)$ per $A = ${frMat(A)}$?`, f(A) * f(I), r`Il determinante è $${D}$ e $A^{-1} = ${frMat(I)}$. Le due norme ${inf ? 'infinito' : '1'} sono $${f(A)}$ e $${f(I)}$ e si moltiplicano.`, 1e-6, 'numero')
    },
  },
  {
    id: 'c-errore-max', chapter: 7, name: 'Quanto può crescere l’errore', level: 1,
    gen(g) {
      const k = g.int(2, 9)
      const e = k + g.int(1, 5)
      return tre(g, `al più $10^{-${e - k}}$`, [`esattamente $10^{-${e - k}}$`, `al più $10^{-${e + k}}$`, `almeno $10^{-${e - k}}$`], `Un sistema ha $K(A) = 10^{${k}}$ e il termine noto ha un errore relativo di $10^{-${e}}$. L’errore relativo sulla soluzione è`, `$10^{${k}} \\cdot 10^{-${e}} = 10^{-${e - k}}$. La disuguaglianza dà il caso peggiore, quindi non si può dire esattamente.`)
    },
  },
  {
    id: 'c-cond-funzione', chapter: 7, name: 'Condizionamento di una sottrazione', level: 3,
    gen(g) {
      const a = g.int(1, 5)
      const d = g.pick([0.1, 0.01, 0.02, 0.05])
      const x = a + d
      const K = x / d
      return tre(g, `$${n(K, 2)}$`, [`$${n(1 / d, 2)}$`, `$${n(d, 3)}$`, `$${n(d / x, 4)}$`, '$1$'], `Si calcola $f(x) = x - ${a}$ in $x = ${n(x)}$. Per quanto si moltiplica al massimo un piccolo errore relativo su $x$?`, r`Il numero di condizione è $\left|\frac{x\,f'(x)}{f(x)}\right| = \frac{${n(x)}}{${n(d)}} = ${n(K, 2)}$. Sottrarre due numeri vicini ingrandisce l’errore.`)
    },
  },
]

/* ----------------------------------------------------- 8. minimi quadrati */
const prodottoV = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const COLONNE: [number[], number[]][] = [[[1, 1, 1], [1, -1, 0]], [[1, 1, 1], [-1, 0, 1]], [[1, 1, 1], [0, 1, 2]], [[1, 0, 1], [0, 1, 1]], [[1, 2, 2], [2, 1, -2]], [[1, 1, 0], [0, 1, 1]], [[1, 1, 1], [1, 1, -2]]]
const cap8: Generator[] = [
  {
    id: 'c-normali', chapter: 8, name: 'Equazioni normali a mano', level: 2, algo: 'normali',
    gen(g) {
      const [a, b] = g.pick(COLONNE)
      const x = [g.int(-2, 4), g.int(-2, 4)]
      const nv = prodottoV(a, b)
      const k = g.pick([1, -1])
      const t = a.map((v, i) => v * x[0] + b[i] * x[1] + k * nv[i])
      const A = a.map((v, i) => [v, b[i]])
      const [aa, ab, bb, at, bt] = [dot(a, a), dot(a, b), dot(b, b), dot(a, t), dot(b, t)]
      return elenco(`Risolvi ai minimi quadrati $${frMat(A)}\\,x \\approx ${col(t)}$. Scrivi $x_1, x_2$.`, x, r`$A^TA = ${frMat([[aa, ab], [ab, bb]])}$ e $A^Tb = (${at}, ${bt})^T$. ${ab === 0 ? `Le colonne sono perpendicolari e il sistema si legge subito, $x_1 = \\frac{${at}}{${aa}}$ e $x_2 = \\frac{${bt}}{${bb}}$.` : `Si risolve il sistema due per due e viene $x = ${vet(x)}$.`}`, 'x1, x2')
    },
  },
  {
    id: 'c-residuo', chapter: 8, name: 'Quanto manca per arrivare a b', level: 2,
    gen(g) {
      const [a, b] = g.pick(COLONNE)
      const x = [g.int(-2, 3), g.int(-2, 3)]
      const nv = prodottoV(a, b)
      const t = a.map((v, i) => v * x[0] + b[i] * x[1] + nv[i])
      const A = a.map((v, i) => [v, b[i]])
      const q = dot(nv, nv)
      return quanto(r`La soluzione ai minimi quadrati di $${frMat(A)}\,x \approx ${col(t)}$ è $x = ${vet(x)}$. Quanto vale $\|b - Ax\|_2^2$?`, q, r`$Ax = ${vet(mv(A, x))}$ e il residuo è $${vet(nv)}$. Controllo utile, il residuo è perpendicolare alle due colonne. La somma dei quadrati è ${q}.`, 1e-6, 'numero')
    },
  },
  {
    id: 'c-quante-soluzioni', chapter: 8, name: 'Quante soluzioni', level: 1,
    gen(g) {
      const k = g.int(2, 5)
      const m = k + g.int(1, 6)
      const rk = g.next() < 0.5 ? k : g.int(1, k - 1)
      return { prompt: `$A$ è $${m} \\times ${k}$ con rango ${rk}. Quante soluzioni ha $\\min_x\\|Ax - b\\|_2$?`, kind: 'choice', options: ['Una', 'Infinite', 'Nessuna, se $b$ non sta nell’immagine di $A$'], answer: rk === k ? 0 : 1, explain: rk === k ? `Il rango è uguale al numero di colonne, quindi $A^TA$ si inverte e la soluzione è una sola.` : `Il rango è minore di ${k}. C’è un vettore $z \\ne 0$ con $Az = 0$ e si può aggiungere alla soluzione senza cambiare il residuo. Il minimo esiste sempre.` }
    },
  },
  {
    id: 'c-dim-normali', chapter: 8, name: 'Che dimensione ha', level: 1,
    gen(g) {
      const k = g.int(2, 5)
      const m = k + g.int(2, 8)
      const [cosa, a, b] = g.pick([['A^TA', k, k], ['A^Tb', k, 1], ['AA^T', m, m], ['(A^TA)^{-1}A^T', k, m]] as const)
      const f = (x: number, y: number) => r`$${x} \times ${y}$`
      return tre(g, f(a, b), [f(m, m), f(k, k), f(m, k), f(k, m), f(m, 1)], `$A$ è $${m} \\times ${k}$ e $b$ ha ${m} componenti. Che dimensione ha $${cosa}$?`, `$A^T$ è $${k} \\times ${m}$. Si guardano le righe del primo fattore e le colonne dell’ultimo.`, false)
    },
  },
  {
    id: 'c-cond-normali', chapter: 8, name: 'Il prezzo delle equazioni normali', level: 2,
    gen(g) {
      const e = g.int(2, 7)
      return tre(g, `$10^{${2 * e}}$`, [`$10^{${e}}$`, r`$2 \cdot 10^{${e}}$`, `$10^{${e + 2}}$`], `Se $K_2(A) = 10^{${e}}$, quanto vale $K_2(A^TA)$?`, `I valori singolari di $A^TA$ sono i quadrati di quelli di $A$, quindi anche il loro rapporto va al quadrato. Si perdono circa ${2 * e} cifre invece di ${e}.`)
    },
  },
]

/* --------------------------------------------------------- 9. regressione */
const cap9: Generator[] = [
  {
    id: 'c-retta', chapter: 9, name: 'La retta migliore', level: 2, algo: 'regressione',
    gen(g) {
      const y = [g.int(-1, 4), g.int(0, 5), g.int(0, 7)]
      const b = (y[2] - y[0]) / 2
      const a = (y[0] + y[1] + y[2]) / 3 - b
      const pend = g.next() < 0.5
      return quanto(r`Si cerca la retta $\theta_0 + \theta_1x$ dei minimi quadrati per i punti $(0, ${y[0]})$, $(1, ${y[1]})$, $(2, ${y[2]})$. Quanto vale $\theta_${pend ? 1 : 0}$?`, pend ? b : a, r`Le medie sono $\bar x = 1$ e $\bar y = ${frazione((y[0] + y[1] + y[2]) / 3)}$. La pendenza è $\theta_1 = \frac{${y[2]} - ${par(y[0])}}{2} = ${frazione(b)}$, e la retta passa per il punto medio, $\theta_0 = \bar y - \theta_1 = ${frazione(a)}$.`)
    },
  },
  {
    id: 'c-vander-dim', chapter: 9, name: 'La matrice dei dati', level: 1,
    gen(g) {
      const [m, d] = [g.int(6, 40), g.int(1, 5)]
      const f = (a: number, b: number) => r`$${a} \times ${b}$`
      return tre(g, f(m, d + 1), [f(m, d), f(d + 1, m), f(m, d + 2)], `Ci sono ${m} punti e si cerca il polinomio di grado ${d} che li approssima meglio. Che dimensione ha la matrice $X$?`, `Una riga per punto. I coefficienti sono ${d + 1}, perché c’è anche il termine noto.`)
    },
  },
  {
    id: 'c-vander-riga', chapter: 9, name: 'Una riga della matrice', level: 1,
    gen(g) {
      const x = nonZero(g, -3, 4)
      const d = g.int(2, 3)
      const v = Array.from({ length: d + 1 }, (_, k) => x ** k)
      return elenco(`Si approssima con un polinomio di grado ${d}, con le potenze in ordine crescente. Quale riga di $X$ corrisponde al dato $x_i = ${x}$?`, v, `Sono le potenze da 0 a ${d}, $${v.map((_, k) => `${par(x)}^${k}`).join(',\\ ')}$. La prima è sempre 1.`, 'separati da virgola')
    },
  },
  {
    id: 'c-r2', chapter: 9, name: 'Quanto spiega il modello', level: 1,
    gen(g) {
      const sst = g.pick([20, 40, 50, 80, 100, 200])
      const sse = (sst * g.int(1, 9)) / 20
      return quanto(r`Una regressione ha $\mathrm{SSE} = ${n(sse)}$ e $\mathrm{SST} = ${sst}$. Quanto vale $R^2$?`, 1 - sse / sst, r`$R^2 = 1 - \frac{${n(sse)}}{${sst}} = ${n(1 - sse / sst)}$. SSE è quello che il modello non riesce a spiegare.`)
    },
  },
  {
    id: 'c-rmse', chapter: 9, name: 'MSE e RMSE', level: 1,
    gen(g) {
      const e = g.pick([[1, -1, 2, 0], [2, -2, 2, -2], [3, 1, -1, 1], [1, 1, -1, -1], [0, 3, 0, -3], [4, 0, 0, 0], [3, -3, 3, 3], [1, -3, 5, 1]])
      const v = g.shuffle(e)
      const q = v.reduce((s, x) => s + x * x, 0)
      const rad = g.next() < 0.5
      return quanto(`I residui di una regressione sono ${v.join(', ')}. Quanto vale ${rad ? 'RMSE' : 'MSE'}?`, rad ? Math.sqrt(q / 4) : q / 4, r`La somma dei quadrati è ${q} e i dati sono 4, quindi $\mathrm{MSE} = ${n(q / 4)}$. ${rad ? r`Con la radice $\mathrm{RMSE} = ${n(Math.sqrt(q / 4), 3)}$, che ha la stessa unità di misura dei dati.` : 'RMSE sarebbe la sua radice.'}`, 0.01)
    },
  },
  {
    id: 'c-ridge', chapter: 9, name: 'Ridge con un coefficiente', level: 3,
    gen(g) {
      const x = [1, 2, g.int(1, 3)]
      const y = [g.int(1, 5), g.int(2, 7), g.int(1, 8)]
      const [xx, xy] = [dot(x, x), dot(x, y)]
      const l = g.int(1, 6)
      return quanto(r`Si usa il modello $y = \theta x$ con i dati $x = ${vet(x)}$, $y = ${vet(y)}$ e penalità $\lambda = ${l}$, cioè si rende minimo $\sum_i(\theta x_i - y_i)^2 + \lambda\theta^2$. Quanto vale $\theta$?`, xy / (xx + l), r`Le equazioni normali diventano $(x^Tx + \lambda)\theta = x^Ty$, cioè $(${xx} + ${l})\theta = ${xy}$. Viene ${fr(xy / (xx + l))}, più vicino a zero di ${fr(xy / xx)} che si avrebbe senza penalità.`)
    },
  },
  {
    id: 'c-previsione', chapter: 9, name: 'Usa la retta', level: 1,
    gen(g) {
      const [a, b] = [g.int(-3, 6), nonZero(g, -3, 4)]
      const x = g.int(2, 8)
      const y = a + b * x + nonZero(g, -4, 4)
      const res = g.next() < 0.5
      return quanto(res ? `Il modello è $f(x) = ${polinomio([[a, ''], [b, 'x']])}$ e un dato vero è $(${x}, ${y})$. Quanto vale il residuo $y - f(x)$?` : `Il modello è $f(x) = ${polinomio([[a, ''], [b, 'x']])}$. Quale valore prevede in $x = ${x}$?`, res ? y - (a + b * x) : a + b * x, `$f(${x}) = ${a + b * x}$${res ? `, e $${y} - ${par(a + b * x)} = ${y - a - b * x}$` : ''}.`, 1e-6, 'numero')
    },
  },
]
export const G2 = [...cap5, ...cap6, ...cap7, ...cap8, ...cap9]
