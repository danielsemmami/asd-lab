import type { Generator } from '../../../exercises/types'
import type { Rng } from '../../../lib/types'
import { frMat } from '../num/frazioni'
import type { Mat } from '../num/matrici'
import { elenco, n, nonZero, par, polinomio, quanto, r, tre, vet } from './base'

/* --------------------------------------------------- 10. zeri di funzione */
const cap10: Generator[] = [
  {
    id: 'c-bis-passi', chapter: 10, name: 'Quanti dimezzamenti', level: 2, algo: 'bisezione',
    gen(g) {
      const L = g.pick([1, 2, 3, 4, 1.5, 3.5])
      const e = g.int(2, 6)
      const k = Math.floor(Math.log2(L * 10 ** e)) + 1
      const a = g.int(-1, 2)
      return quanto(`Quanti dimezzamenti servono alla bisezione su $[${a}, ${n(a + L)}]$ perché l’intervallo diventi più corto di $10^{-${e}}$?`, k, r`Serve $\frac{${n(L)}}{2^k} < 10^{-${e}}$, cioè $2^k > ${n(L * 10 ** e)}$. $2^{${k - 1}} = ${2 ** (k - 1)}$ non basta e $2^{${k}} = ${2 ** k}$ sì.`, 0.1, 'numero intero')
    },
  },
  {
    id: 'c-bis-errore', chapter: 10, name: 'Dopo k dimezzamenti', level: 1, algo: 'bisezione',
    gen(g) {
      const L = g.pick([1, 2, 3, 4, 5, 6])
      const k = g.int(3, 6)
      const a = g.int(-2, 2)
      return quanto(`Si parte da $[${a}, ${a + L}]$. Quanto è lungo l’intervallo dopo ${k} passi di bisezione? Va bene anche una frazione.`, L / 2 ** k, r`Ogni passo dimezza, $\frac{${L}}{2^{${k}}} = \frac{${L}}{${2 ** k}} \approx ${n(L / 2 ** k)}$.`, 0.0011)
    },
  },
  {
    id: 'c-bis-lato', chapter: 10, name: 'Quale metà si tiene', level: 1, algo: 'bisezione',
    gen(g) {
      const F = [
        { t: 'x^2 - 2', f: (x: number) => x * x - 2, a: 1, b: 2 }, { t: 'x^3 - x - 1', f: (x: number) => x ** 3 - x - 1, a: 1, b: 2 },
        { t: 'x^2 - 7', f: (x: number) => x * x - 7, a: 2, b: 3 }, { t: 'x^3 - 5', f: (x: number) => x ** 3 - 5, a: 1, b: 2 },
        { t: 'x^2 + x - 3', f: (x: number) => x * x + x - 3, a: 1, b: 2 }, { t: '3 - x^2', f: (x: number) => 3 - x * x, a: 1, b: 2 }, { t: '10 - x^3', f: (x: number) => 10 - x ** 3, a: 2, b: 3 },
      ]
      const q = g.pick(F)
      let [a, b] = [q.a, q.b]
      const giri = g.int(1, 2)
      const storia: string[] = []
      for (let k = 0; k < giri; k++) {
        const c = (a + b) / 2
        const sx = q.f(a) * q.f(c) < 0
        storia.push(`$f(${n(c)}) = ${n(q.f(c), 3)}$ e si tiene la metà di ${sx ? 'sinistra' : 'destra'}`)
        if (sx) b = c
        else a = c
      }
      const h = b - a
      const f = (x: number, y: number) => `$[${n(x)}, ${n(y)}]$`
      return tre(g, f(a, b), [f(a - h, a), f(b, b + h), f(a + h / 2, b + h / 2)].filter((x) => x !== f(a, b)), `Bisezione per $${q.t} = 0$ da $[${q.a}, ${q.b}]$. Quale intervallo resta dopo ${giri === 1 ? 'un passo' : 'due passi'}?`, `${storia.join('. Poi ')}. La metà giusta è quella dove il segno cambia.`, false)
    },
  },
  {
    id: 'c-newton', chapter: 10, name: 'Un passo di Newton', level: 1, algo: 'newton',
    gen(g) {
      const k = g.pick([2, 2, 3])
      const c = k === 2 ? g.pick([2, 3, 5, 6, 7, 10, 11]) : g.pick([2, 4, 7, 9, 10])
      const b = k === 3 && g.next() < 0.5 ? nonZero(g, -2, 2) : 0
      const x = k === 2 ? g.int(1, 4) : g.int(1, 3)
      const f = x ** k + b * x - c
      const d = k * x ** (k - 1) + b
      if (!f || !d) return cap10[3].gen(g)
      return quanto(`Un passo del metodo di Newton per $${polinomio([[1, `x^${k}`], [b, 'x'], [-c, '']])} = 0$ partendo da $x_0 = ${x}$. Quanto vale $x_1$?`, x - f / d, r`$f(${x}) = ${f}$ e $f'(${x}) = ${d}$. $x_1 = ${x} - \frac{${f}}{${d}} = ${n(x - f / d)}$.`)
    },
  },
  {
    id: 'c-punto-fisso', chapter: 10, name: 'Due passi di punto fisso', level: 1, algo: 'punto-fisso',
    gen(g) {
      const G = [
        { t: r`\frac{x^2 + 1}3`, f: (x: number) => (x * x + 1) / 3, x: [0, 1] }, { t: r`\frac x2 + 1`, f: (x: number) => x / 2 + 1, x: [0, 1, 4] }, { t: r`\frac{x^3 + 1}4`, f: (x: number) => (x ** 3 + 1) / 4, x: [0, 1, 0.5] },
        { t: r`\frac12\left(x + \frac3x\right)`, f: (x: number) => (x + 3 / x) / 2, x: [1, 2, 3] }, { t: r`\frac{x^2 - 2}3`, f: (x: number) => (x * x - 2) / 3, x: [0, 1, 2] }, { t: r`1 - \frac x3`, f: (x: number) => 1 - x / 3, x: [0, 1, 3] }, { t: 'e^{-x}', f: (x: number) => Math.exp(-x), x: [0, 0.5, 1] }, { t: r`\cos x`, f: Math.cos, x: [0, 1] },
      ]
      const q = g.pick(G)
      const x0 = g.pick(q.x)
      const x1 = q.f(x0)
      const x2 = q.f(x1)
      return quanto(`Si itera $x_{k+1} = g(x_k)$ con $g(x) = ${q.t}$ e $x_0 = ${x0}$. Quanto vale $x_2$?`, x2, `$x_1 = g(${x0}) = ${n(x1)}$ e $x_2 = g(${n(x1)}) = ${n(x2)}$.${q.t.includes('cos') ? ' Gli angoli sono in radianti.' : ''}`, 0.002)
    },
  },
  {
    id: 'c-ordine', chapter: 10, name: 'Riconosci l’ordine', level: 1,
    gen(g) {
      const k = g.int(0, 2)
      const p = [1, 2, 3][k]
      const a = g.int(1, [5, 3, 2][k])
      const e = (p === 1 ? [a, a + 1, a + 2, a + 3] : [a, a * p, a * p ** 2, a * p ** 3]).slice(0, g.int(3, 4))
      return { prompt: `Gli errori di un metodo iterativo sono via via $${e.map((x) => `10^{-${x}}`).join(',\\ ')}$. Che ordine di convergenza ha?`, kind: 'choice', options: ['Lineare', 'Quadratico', 'Cubico'], answer: k, explain: [`Ogni errore è un decimo di quello prima. L’esponente cresce di uno alla volta, quindi l’ordine è 1.`, 'L’esponente raddoppia, cioè ogni errore è il quadrato di quello prima.', 'L’esponente si moltiplica per 3, cioè ogni errore è il cubo di quello prima.'][k] }
    },
  },
  {
    id: 'c-pf-converge', chapter: 10, name: 'Converge o scappa', level: 2, algo: 'punto-fisso',
    gen(g) {
      const m = g.pick([-3, -2, -1.5, -0.8, -0.5, -0.2, 0.3, 0.5, 0.9, 1.5, 2, 4])
      const x = g.int(1, 5)
      const options = ['Si avvicinano restando dalla stessa parte', 'Si avvicinano saltando da una parte all’altra', 'Si allontanano']
      const k = Math.abs(m) > 1 ? 2 : m > 0 ? 0 : 1
      return { prompt: `In un punto fisso $x^* = ${x}$ si ha $g'(x^*) = ${m}$. Partendo vicino a $x^*$, che cosa fanno i valori $x_{k+1} = g(x_k)$?`, kind: 'choice', options, answer: k, explain: `A ogni passo l’errore si moltiplica circa per $${m}$. ${k === 2 ? 'In valore assoluto è più di 1, quindi cresce.' : k === 1 ? 'In valore assoluto è meno di 1, quindi si riduce. Il segno meno lo fa cambiare lato ogni volta.' : 'È fra 0 e 1, quindi si riduce senza cambiare segno.'}` }
    },
  },
]

/* ------------------------------------------------------ 11. ottimizzazione */
interface Q2 {
  a: number
  b: number
  c: number
  d: number
  e: number
}
/** a x₁² + b x₁x₂ + c x₂² + d x₁ + e x₂ */
const quadrica = (g: Rng): Q2 => ({ a: nonZero(g, -2, 3), b: g.pick([0, 0, 1, 2, -1]), c: nonZero(g, -2, 3), d: g.pick([0, 0, 1, -2]), e: g.pick([0, 0, -1, 3]) })
const scrivi = (q: Q2) => polinomio([[q.a, 'x_1^2'], [q.b, 'x_1x_2'], [q.c, 'x_2^2'], [q.d, 'x_1'], [q.e, 'x_2']])
const scriviG = (q: Q2) => [polinomio([[2 * q.a, 'x_1'], [q.b, 'x_2'], [q.d, '']]), polinomio([[q.b, 'x_1'], [2 * q.c, 'x_2'], [q.e, '']])]
const grad = (q: Q2, [x, y]: number[]) => [2 * q.a * x + q.b * y + q.d, q.b * x + 2 * q.c * y + q.e]
const cap11: Generator[] = [
  {
    id: 'c-gradiente', chapter: 11, name: 'Calcola il gradiente', level: 1,
    gen(g) {
      const q = quadrica(g)
      const p = [g.int(-2, 3), g.int(-2, 3)]
      const G = grad(q, p)
      const [a, b] = scriviG(q)
      return elenco(`Sia $f(x_1, x_2) = ${scrivi(q)}$. Quanto vale $\\nabla f$ in $${vet(p)}$? Scrivi le due componenti.`, G, `Le derivate parziali sono $${a}$ e $${b}$. Nel punto valgono $${G[0]}$ e $${G[1]}$.`, 'prima, seconda')
    },
  },
  {
    id: 'c-passo-gradiente', chapter: 11, name: 'Un passo del gradiente', level: 2, algo: 'gradiente',
    gen(g) {
      const q = quadrica(g)
      const p = [g.int(-2, 3), g.int(-2, 3)]
      const G = grad(q, p)
      if (!G[0] && !G[1]) return cap11[1].gen(g)
      const al = g.pick([0.1, 0.5, 0.25, 0.2])
      const dopo = (s: number, k = al) => vet([p[0] - s * k * G[0], p[1] - s * k * G[1]])
      return tre(g, `$${dopo(1)}$`, [`$${dopo(-1)}$`, `$${dopo(1, 1)}$`, `$${vet([-al * G[0], -al * G[1]])}$`], r`Sia $f(x_1, x_2) = ${scrivi(q)}$. Dove porta un passo del metodo del gradiente da $x^{(0)} = ${vet(p)}$ con $\alpha = ${al}$?`, `$\\nabla f(x^{(0)}) = ${vet(G)}$. Si calcola $${vet(p)} - ${al} \\cdot ${vet(G)}$. Il segno è meno perché il gradiente punta in salita.`)
    },
  },
  {
    id: 'c-discesa', chapter: 11, name: 'È una direzione di discesa?', level: 2,
    gen(g) {
      const q = quadrica(g)
      const x = [g.int(-2, 2), g.int(-2, 2)]
      const G = grad(q, x)
      let p = [nonZero(g, -3, 3), nonZero(g, -3, 3)]
      if (g.next() < 0.25 && (G[0] || G[1])) p = Math.abs(G[0]) + Math.abs(G[1]) < 9 ? [G[1], -G[0]] : p
      const s = G[0] * p[0] + G[1] * p[1]
      return { prompt: `Sia $f(x_1, x_2) = ${scrivi(q)}$. In $x = ${vet(x)}$ la direzione $p = ${vet(p)}$ è`, kind: 'choice', options: ['di discesa', 'non di discesa', 'non classificabile'], answer: s < 0 ? 0 : s > 0 ? 1 : 2, explain: `$\\nabla f(x) = ${vet(G)}$ e $p^T\\nabla f(x) = ${par(p[0])} \\cdot ${par(G[0])} + ${par(p[1])} \\cdot ${par(G[1])} = ${s}$. ${s < 0 ? 'È negativo, quindi per passi piccoli la funzione scende.' : s > 0 ? 'È positivo, quindi da quella parte si sale.' : 'Con zero la derivata non dice se si scende o si sale.'}` }
    },
  },
  {
    id: 'c-stazionario', chapter: 11, name: 'Minimo, massimo o sella', level: 2,
    gen(g) {
      const [a, c] = [nonZero(g, -3, 3), nonZero(g, -3, 3)]
      const b = g.int(-3, 3)
      const D = 4 * a * c - b * b
      if (!D) return cap11[3].gen(g)
      const k = D < 0 ? 1 : a > 0 ? 0 : 2
      return { prompt: `Che cos’è l’origine per $f(x_1, x_2) = ${polinomio([[a, 'x_1^2'], [b, 'x_1x_2'], [c, 'x_2^2']])}$?`, kind: 'choice', options: ['Un minimo', 'Una sella', 'Un massimo'], answer: k, explain: `L’Hessiana è $${frMat([[2 * a, b], [b, 2 * c]])}$ con determinante $${D}$. ${k === 1 ? 'È negativo, quindi i due autovalori hanno segno opposto.' : `È positivo e il primo elemento è ${a > 0 ? 'positivo, quindi l’Hessiana è definita positiva' : 'negativo, quindi l’Hessiana è definita negativa'}.`}` }
    },
  },
  {
    id: 'c-passo-max', chapter: 11, name: 'Il passo più lungo che funziona', level: 2,
    gen(g) {
      const [a, b] = g.sample([1, 2, 4, 5, 8, 10, 16, 20], 2)
      const M = Math.max(a, b)
      return quanto(r`Una funzione quadratica ha Hessiana $\mathrm{diag}(${a}, ${b})$. Il metodo del gradiente con passo costante converge se $0 < \alpha < \alpha_{\max}$. Quanto vale $\alpha_{\max}$?`, 2 / M, r`Lungo ogni asse l’errore si moltiplica per $1 - \alpha\lambda$, che deve stare fra $-1$ e $1$. Comanda l’autovalore più grande, $\alpha_{\max} = \frac2{${M}} = ${n(2 / M)}$.`, 0.0011)
    },
  },
  {
    id: 'c-stazionari', chapter: 11, name: 'Trova il punto stazionario', level: 2,
    gen(g) {
      const s = [g.int(-3, 3), g.int(-3, 3)]
      const [a, c] = [g.int(1, 3), g.int(1, 3)]
      const b = g.pick([0, 0, 1, -1, 2])
      if (4 * a * c - b * b <= 0) return cap11[5].gen(g)
      const q: Q2 = { a, b, c, d: -(2 * a * s[0] + b * s[1]), e: -(b * s[0] + 2 * c * s[1]) }
      const [u, v] = scriviG(q)
      return elenco(`Qual è l’unico punto stazionario di $f(x_1, x_2) = ${scrivi(q)}$? Scrivi $x_1, x_2$.`, s, `Si mette a zero il gradiente, $${u} = 0$ e $${v} = 0$. Viene $${vet(s)}$, ed è un minimo perché l’Hessiana è definita positiva.`, 'x1, x2')
    },
  },
]

/* ---------------------------------------------- 12. equazioni differenziali */
const ODE: { t: (a: number) => string; f: (a: number) => (t: number, y: number) => number }[] = [
  { t: (a) => polinomio([[-a, 'y']]), f: (a) => (_, y) => -a * y },
  { t: (a) => `${a} - y`, f: (a) => (_, y) => a - y },
  { t: () => 'y + t', f: () => (t, y) => y + t },
  { t: () => 'y - t', f: () => (t, y) => y - t },
  { t: () => 't - y', f: () => (t, y) => t - y },
  { t: () => 'ty', f: () => (t, y) => t * y },
  { t: (a) => polinomio([[a, 't']]), f: (a) => (t) => a * t },
]
const cap12: Generator[] = [
  {
    id: 'c-eulero', chapter: 12, name: 'Due passi di Eulero', level: 1, algo: 'eulero',
    gen(g) {
      const q = g.pick(ODE)
      const a = g.int(1, 3)
      const h = g.pick([0.1, 0.2, 0.5])
      const y0 = g.int(1, 3)
      const f = q.f(a)
      const y1 = y0 + h * f(0, y0)
      const y2 = y1 + h * f(h, y1)
      return quanto(`Eulero esplicito per $y' = ${q.t(a)}$ con $y(0) = ${y0}$ e $h = ${h}$. Quanto vale $y_2$?`, y2, `In $t = 0$ la pendenza è $${n(f(0, y0))}$ e $y_1 = ${y0} + ${h} \\cdot ${par(f(0, y0))} = ${n(y1)}$. In $t = ${h}$ la pendenza è $${n(f(h, y1))}$ e $y_2 = ${n(y2)}$.`, 0.0011)
    },
  },
  {
    id: 'c-stabilita', chapter: 12, name: 'Fino a che passo è stabile', level: 1, algo: 'eulero',
    gen(g) {
      const l = g.pick([4, 5, 8, 10, 20, 25, 40, 50, 100])
      return quanto(`Eulero esplicito su $y' = -${l}y$ è stabile per $0 < h < h_{\\max}$. Quanto vale $h_{\\max}$?`, 2 / l, r`Ogni passo moltiplica per $1 - ${l}h$. Serve $|1 - ${l}h| < 1$, cioè $h < \frac2{${l}} = ${n(2 / l)}$.`, 0.0006)
    },
  },
  {
    id: 'c-comportamento', chapter: 12, name: 'Che cosa fa la soluzione numerica', level: 2, algo: 'eulero',
    gen(g) {
      const l = g.pick([2, 5, 10, 20])
      const z = g.pick([0.2, 0.5, 0.8, 1.2, 1.5, 1.8, 2.2, 2.5, 3])
      const k = z < 1 ? 0 : z < 2 ? 1 : 2
      return { prompt: `Si applica Eulero esplicito a $y' = -${l}y$ con $h = ${n(z / l)}$ e $y(0) = 1$. Che cosa fanno i valori $y_n$?`, kind: 'choice', options: ['Scendono verso zero senza cambiare segno', 'Vanno a zero cambiando segno a ogni passo', 'Cambiano segno e diventano sempre più grandi'], answer: k, explain: `Ogni passo moltiplica per $1 - ${l} \\cdot ${n(z / l)} = ${n(1 - z)}$. ${['È fra 0 e 1.', 'È negativo ma in valore assoluto è meno di 1.', 'In valore assoluto è più di 1.'][k]}` }
    },
  },
  {
    id: 'c-implicito', chapter: 12, name: 'Un passo di Eulero implicito', level: 2, algo: 'eulero-implicito',
    gen(g) {
      const l = g.pick([1, 2, 3, 4, 10])
      const h = g.pick([0.1, 0.5, 1])
      const y0 = g.pick([1, 2, 6])
      return quanto(`Eulero **implicito** per $y' = -${l === 1 ? '' : l}y$ con $y(0) = ${y0}$ e $h = ${h}$. Quanto vale $y_1$?`, y0 / (1 + h * l), r`La pendenza si prende alla fine del passo, $y_1 = ${y0} - ${n(h * l)}\,y_1$. Si porta a sinistra e $y_1 = \frac{${y0}}{${n(1 + h * l)}} = ${n(y0 / (1 + h * l))}$.`, 0.0011)
    },
  },
  {
    id: 'c-ordine-eulero', chapter: 12, name: 'Un passo più corto', level: 1,
    gen(g) {
      const e = g.pick([0.08, 0.04, 0.12, 0.2, 0.4])
      const k = g.pick([2, 4, 10])
      return tre(g, `$${n(e / k)}$`, [`$${n(e / k / k, 6)}$`, `$${n(e)}$`, `$${n(e * k)}$`, `$${n(e / k / 2, 6)}$`], `Con passo $h$ Eulero esplicito fa un errore di circa $${e}$. Che errore ci si aspetta con passo $\\frac h{${k}}$?`, `Il metodo ha ordine 1, quindi l’errore è proporzionale al passo e si divide per ${k}.`)
    },
  },
]

/* --------------------------------------------------------------- 13. immagini */
const applica = (A: Mat, K: Mat) => A.reduce((s, x, i) => s + x.reduce((q, v, j) => q + v * K[i][j], 0), 0)
const ruota = (K: Mat) => K.map((x) => [...x].reverse()).reverse()
const NUCLEI: { t: string; K: Mat; che: number }[] = [
  { t: frMat([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]), K: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], che: 1 },
  { t: frMat([[-1, -2, -1], [0, 0, 0], [1, 2, 1]]), K: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], che: 1 },
  { t: frMat([[0, 1, 0], [1, -4, 1], [0, 1, 0]]), K: [[0, 1, 0], [1, -4, 1], [0, 1, 0]], che: 1 },
  { t: r`\tfrac19${frMat([[1, 1, 1], [1, 1, 1], [1, 1, 1]])}`, K: [], che: 0 },
  { t: r`\tfrac1{16}${frMat([[1, 2, 1], [2, 4, 2], [1, 2, 1]])}`, K: [], che: 0 },
  { t: frMat([[0, -1, 0], [-1, 5, -1], [0, -1, 0]]), K: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], che: 2 },
  { t: frMat([[0, 0, 0], [0, 1, 0], [0, 0, 0]]), K: [[0, 0, 0], [0, 1, 0], [0, 0, 0]], che: 3 },
  { t: frMat([[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]]), K: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]], che: 1 },
  { t: frMat([[1, 0, -1], [1, 0, -1], [1, 0, -1]]), K: [[1, 0, -1], [1, 0, -1], [1, 0, -1]], che: 1 },
  { t: frMat([[-1, -1, -1], [-1, 9, -1], [-1, -1, -1]]), K: [[-1, -1, -1], [-1, 9, -1], [-1, -1, -1]], che: 2 },
  { t: r`\tfrac15${frMat([[0, 1, 0], [1, 1, 1], [0, 1, 0]])}`, K: [], che: 0 },
  { t: r`\tfrac18${frMat([[0, 1, 0], [1, 4, 1], [0, 1, 0]])}`, K: [], che: 0 },
]
const pezzo = (g: Rng): Mat => Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => g.int(-4, 6)))
const cap13: Generator[] = [
  {
    id: 'c-nucleo', chapter: 13, name: 'Applica il nucleo', level: 2, algo: 'convoluzione',
    gen(g) {
      const { K } = g.pick(NUCLEI.filter((x) => x.K.length && x.che < 3))
      const A = pezzo(g)
      const gira = g.next() < 0.5
      const v = applica(A, gira ? ruota(K) : K)
      const altro = applica(A, gira ? K : ruota(K))
      return quanto(`Calcola il valore al centro applicando il nucleo $K = ${frMat(K)}$ al pezzo di immagine $${frMat(A)}$ con la **${gira ? 'convoluzione' : 'correlazione'}**.`, v, `${gira ? 'Nella convoluzione prima il nucleo si gira di 180°.' : 'Nella correlazione il nucleo si appoggia com’è.'} Si moltiplica posto per posto e si somma, $${v}$. ${altro === v ? 'Questo nucleo girato resta uguale, quindi convoluzione e correlazione coincidono.' : `Con l’altra convenzione verrebbe $${altro}$, quindi conviene leggere bene che cosa chiede la domanda.`}`, 1e-6, 'numero')
    },
  },
  {
    id: 'c-media', chapter: 13, name: 'Il filtro media', level: 1, algo: 'convoluzione',
    gen(g) {
      const A = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => g.int(0, 9)))
      const croce = g.next() < 0.4
      const v = croce ? [A[1][1], A[0][1], A[2][1], A[1][0], A[1][2]] : A.flat()
      const s = v.reduce((a, b) => a + b, 0)
      return quanto(croce ? r`Quanto vale il centro di $${frMat(A)}$ dopo il nucleo $\frac15${frMat([[0, 1, 0], [1, 1, 1], [0, 1, 0]])}$?` : `Quanto vale il centro di $${frMat(A)}$ dopo il filtro media $3 \\times 3$?`, s / v.length, r`${croce ? 'Contano il centro e i quattro vicini' : 'Contano tutti e nove i numeri'}, che sommano ${s}. $\frac{${s}}{${v.length}} ${Number.isInteger((s / v.length) * 100) ? '=' : r`\approx`} ${n(s / v.length, 3)}$.`)
    },
  },
  {
    id: 'c-che-filtro', chapter: 13, name: 'Che cosa fa il nucleo', level: 1,
    gen(g) {
      const q = g.pick(NUCLEI)
      return { prompt: `Che cosa fa il nucleo $${q.t}$?`, kind: 'choice', options: ['Sfoca', 'Trova i bordi', 'Rende più nitido', 'Lascia l’immagine com’è'], answer: q.che, explain: ['I pesi sono tutti positivi e sommano 1. È una media, quindi ammorbidisce.', 'I pesi sommano zero. Dove il grigio è costante dà nero, dove cambia dà un valore grande.', 'I pesi sommano 1, ma il centro conta molto e i vicini si sottraggono. Le differenze vengono esagerate.', 'C’è solo un 1 al centro, quindi ogni pixel resta uguale.'][q.che] }
    },
  },
  {
    id: 'c-dim-conv', chapter: 13, name: 'Quanto è grande il risultato', level: 1,
    gen(g) {
      const [M, N] = [g.int(5, 40), g.int(5, 40)]
      const k = g.pick([3, 5])
      const m = g.pick([['full', k - 1], ['valid', 1 - k], ['same', 0]] as const)
      const f = (d: number) => r`$${M + d} \times ${N + d}$`
      return tre(g, f(m[1]), [f(k - 1), f(1 - k), f(0), f(k)], `Un’immagine $${M} \\times ${N}$ si convolve con un nucleo $${k} \\times ${k}$ in modalità ~mode='${m[0]}'~. Che dimensione ha il risultato?`, { full: `Si tengono tutte le posizioni in cui il nucleo tocca l’immagine, quindi si aggiunge $${k} - 1$ per lato.`, valid: `Si tengono solo le posizioni in cui il nucleo sta tutto dentro, quindi si toglie $${k} - 1$.`, same: 'Il risultato ha la stessa dimensione dell’immagine. Ai bordi mancano dei vicini e bisogna decidere che valore dargli.' }[m[0]], false)
    },
  },
  {
    id: 'c-costante', chapter: 13, name: 'Su un’immagine tutta uguale', level: 1,
    gen(g) {
      const K = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => g.int(-1, 2)))
      const s = K.flat().reduce((a, b) => a + b, 0)
      const c = g.pick([10, 20, 50, 100])
      return quanto(`Un’immagine ha tutti i pixel uguali a ${c}. Quanto vale un pixel lontano dai bordi dopo il nucleo $${frMat(K)}$?`, s * c, `Ogni peso moltiplica ${c}, quindi conta solo la somma dei pesi, che è ${s}. $${s} \\cdot ${c} = ${s * c}$.`, 1e-6, 'numero')
    },
  },
]
export const G3 = [...cap10, ...cap11, ...cap12, ...cap13]
