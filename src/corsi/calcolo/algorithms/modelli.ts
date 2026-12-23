import type { Algorithm, Frame, PlotView, Tone } from '../../../lib/types'
import { frazione, frMat } from '../num/frazioni'
import { convolvi } from '../num/immagini'
import type { Mat, Vet } from '../num/matrici'
import { cifra, fila, formula, griglia, pila, quanto, scegli, tonda, type Casella } from './base'

const fr = frazione
type P = [number, number]

/* ------------------------------------------------- il centroide più vicino */
// i primi cinque fiori di ogni specie nel data set Iris, lunghezza e larghezza del petalo
const FIORI: { nome: string; tinta: 'a' | 'b' | 'c'; pts: P[] }[] = [
  { nome: 'setosa', tinta: 'a', pts: [[1.4, 0.2], [1.4, 0.2], [1.3, 0.2], [1.5, 0.2], [1.4, 0.2]] },
  { nome: 'versicolor', tinta: 'b', pts: [[4.7, 1.4], [4.5, 1.5], [4.9, 1.5], [4, 1.3], [4.6, 1.5]] },
  { nome: 'virginica', tinta: 'c', pts: [[6, 2.5], [5.1, 1.9], [5.9, 2.1], [5.6, 1.8], [5.8, 2.2]] },
]
export const centroide: Algorithm = {
  id: 'centroide',
  name: 'Il centroide più vicino',
  chapter: 3,
  blurb: 'Il classificatore più semplice che ci sia. Per ogni classe si calcola il punto medio, poi vince quello più vicino.',
  pseudo: [
    'def addestra(X, y):',
    '    classi = np.unique(y)',
    '    return np.array([X[y == c].mean(axis=0) for c in classi])',
    '',
    'def classifica(centroidi, nuovo):',
    '    distanze = np.linalg.norm(centroidi - nuovo, axis=1)',
    '    return np.argmin(distanze)',
  ],
  fields: [
    { key: 'x', label: 'Lunghezza del petalo', type: 'number', min: 1, max: 7, passo: 0.1 },
    { key: 'y', label: 'Larghezza del petalo', type: 'number', min: 0.1, max: 2.6, passo: 0.1 },
  ],
  defaults: { x: 5, y: 1.6 },
  random: (r) => ({ x: r.int(10, 68) / 10, y: r.int(1, 25) / 10 }),
  run: ({ x, y }) => {
    const n: P = [Number(x), Number(y)]
    const cen = FIORI.map((f): P => [f.pts.reduce((s, p) => s + p[0], 0) / 5, f.pts.reduce((s, p) => s + p[1], 0) / 5])
    const dist = cen.map((c) => Math.hypot(c[0] - n[0], c[1] - n[1]))
    const k = dist.indexOf(Math.min(...dist))
    const scena = (quanti: number, nuovo: boolean, linee: number): PlotView => ({
      kind: 'plot',
      x: [0.6, 7.2],
      y: [-0.2, 2.9],
      etX: '\\text{lunghezza}',
      etY: '\\text{larghezza}',
      punti: [
        ...FIORI.flatMap((f) => f.pts.map((p) => ({ x: p[0], y: p[1], tinta: f.tinta, r: 4.5 }))),
        ...cen.slice(0, quanti).map((c, i) => ({ x: c[0], y: c[1], tinta: FIORI[i].tinta, r: 10, vuoto: true, tex: `\\text{${FIORI[i].nome}}`, lato: (['su', 'giu', 'sinistra'] as const)[i] })),
        ...(nuovo ? [{ x: n[0], y: n[1], tinta: 'ink' as const, r: 7 }] : []),
      ],
      seg: cen.slice(0, linee).map((c, i) => ({ da: n, a: c, tinta: linee === 3 && i === k ? ('ok' as const) : ('grigio' as const), tratti: i !== k || linee < 3, spesso: i === k && linee === 3 ? 3.4 : 2 })),
      descr: 'Quindici fiori di tre specie, i loro centroidi e il fiore nuovo',
    })
    const frames: Frame[] = [{ view: scena(0, false, 0), line: 1, msg: 'Quindici fiori misurati e già etichettati, cinque per specie. Sono i dati di **addestramento**.', ask: scegli('Le etichette ci sono già. Che tipo di apprendimento è?', ['Supervisionato', 'Non supervisionato', 'Per rinforzo'], Math.round(n[0]), 'Ogni esempio arriva con la risposta giusta.') }]
    FIORI.forEach((f, i) => frames.push({ view: pila(scena(i + 1, false, 0), formula(`\\text{centroide di ${f.nome}} = (${cifra(cen[i][0], 2)},\\; ${cifra(cen[i][1], 2)})`)), line: 3, msg: `Per la specie ${f.nome} si fa la media delle lunghezze e la media delle larghezze.` }))
    frames.push({ view: scena(3, true, 0), line: 5, msg: `Arriva un fiore nuovo, lungo $${cifra(n[0])}$ e largo $${cifra(n[1])}$. L’addestramento è finito, dei quindici fiori restano solo tre punti.` })
    dist.forEach((d, i) => frames.push({ view: pila(scena(3, true, i + 1), formula(`d_{${i + 1}} = \\sqrt{(${cifra(n[0])} - ${cifra(cen[i][0], 2)})^2 + (${cifra(n[1])} - ${cifra(cen[i][1], 2)})^2} = ${cifra(d, 3)}`)), line: 6, msg: `Distanza dal centroide ${i + 1}, con la norma 2.`, vars: { distanze: `[${dist.slice(0, i + 1).map((v) => cifra(v, 2)).join(', ')}]` } }))
    frames[frames.length - 1].ask = scegli('Che cosa restituisce ~np.argmin(distanze)~?', [String(k), cifra(dist[k], 2), String((k + 1) % 3)], Math.round(n[1] * 10), '~argmin~ restituisce la **posizione** del minimo, contando da zero.')
    frames.push({ view: scena(3, true, 3), line: 7, msg: `La distanza più piccola è $${cifra(dist[k], 2)}$, in posizione ${k}. Il fiore viene classificato come **${FIORI[k].nome}**.` })
    return frames
  },
  explain: `## Addestrare e usare

Addestrare vuol dire trovare i **parametri** del modello. Qui sono le coordinate di tre punti. Una volta trovati, i dati di partenza non servono più.

$$\\hat y(x) = \\arg\\min_k \\|x - \\mu_k\\|_2$$

## Quanto fidarsi

Si tiene da parte un gruppo di fiori, il **test set**, e si conta quanti ne indovina. Contare gli errori sui dati di addestramento non dice niente su come andrà con i fiori nuovi.

## Le due righe di NumPy da saper leggere

- ~X[y == c]~ tiene solo le righe della classe ~c~.
- ~mean(axis=0)~ schiaccia le righe, quindi fa la media di ogni **colonna**.`,
  costs: [{ op: 'Addestramento', worst: '$m \\cdot n$', note: '$m$ esempi, $n$ misure' }, { op: 'Ogni previsione', worst: '$k \\cdot n$', note: '$k$ classi' }],
}

/* ------------------------------------------------- retta di regressione */
export const regressione: Algorithm = {
  id: 'regressione',
  name: 'La retta dei minimi quadrati',
  chapter: 9,
  important: true,
  blurb: 'Quattro somme e un sistema 2 per 2. È il conto di regressione che si riesce a fare su un foglio.',
  pseudo: [
    'def retta(x, y):',
    '    m = len(x)',
    '    sx, sy = np.sum(x), np.sum(y)',
    '    sxx, sxy = np.sum(x * x), np.sum(x * y)',
    '    d = m * sxx - sx ** 2',
    '    t0 = (sxx * sy - sx * sxy) / d',
    '    t1 = (m * sxy - sx * sy) / d',
    '    return t0, t1',
  ],
  fields: [
    { key: 'x', label: 'Le ascisse $x$', type: 'numbers', maxLen: 6 },
    { key: 'y', label: 'Le ordinate $y$', type: 'numbers', maxLen: 6 },
  ],
  defaults: { x: [0, 1, 2, 3], y: [1, 3, 4, 4] },
  random: (r) => {
    const m = r.int(3, 5)
    const x = Array.from({ length: m }, (_, i) => i - (m === 5 ? 2 : 0))
    const [a, b] = [r.int(-1, 4), r.pick([-2, -1, 1, 2])]
    return { x, y: x.map((v) => a + b * v + r.int(-1, 1)) }
  },
  run: ({ x: xs, y: ys }) => {
    const m = Math.min((xs as Vet).length, (ys as Vet).length)
    const x = (xs as Vet).slice(0, m)
    const y = (ys as Vet).slice(0, m)
    const S = (f: (i: number) => number) => x.reduce((s, _, i) => s + f(i), 0)
    const [sx, sy, sxx, sxy] = [S((i) => x[i]), S((i) => y[i]), S((i) => x[i] ** 2), S((i) => x[i] * y[i])]
    const d = m * sxx - sx * sx
    const largo = (Math.max(...x) - Math.min(...x) || 1) * 0.18
    const X: P = [Math.min(...x) - largo, Math.max(...x) + largo]
    const tab = (somme: boolean, t: Record<string, Tone> = {}) => {
      const r: Casella[][] = x.map((v, i) => [v, y[i], v * v, v * y[i]])
      if (somme) r.push([sx, sy, sxx, sxy])
      return griglia(r, undefined, { ...(somme ? Object.fromEntries([0, 1, 2, 3].map((j) => [`${m},${j}`, 'done' as Tone])) : {}), ...t }, { colHeads: ['x', 'y', 'x^2', 'xy'], ...(somme ? { rowHeads: [...x.map(() => ''), '\\Sigma'] } : {}) })
    }
    const piano = (c?: P): PlotView => {
      const v = [...y, ...(c ? X.map((t) => c[0] + c[1] * t) : [])]
      const h = (Math.max(...v) - Math.min(...v) || 2) * 0.16
      return {
        kind: 'plot',
        x: X,
        y: [Math.min(...v) - h, Math.max(...v) + h],
        curve: c ? [{ f: (t) => c[0] + c[1] * t, tinta: 'b' }] : [],
        seg: c ? x.map((t, i) => ({ da: [t, y[i]] as P, a: [t, c[0] + c[1] * t] as P, tinta: 'grigio' as const })) : [],
        punti: x.map((t, i) => ({ x: t, y: y[i], tinta: 'a' as const, r: 6.5 })),
        descr: c ? 'I punti, la retta e i residui verticali' : 'I punti da approssimare',
      }
    }
    const frames: Frame[] = [
      { view: piano(), line: 1, msg: `${m} punti e un modello con due parametri, $\\hat y = \\theta_0 + \\theta_1x$. Si cerca la retta che rende minima la somma dei quadrati dei residui.` },
      { view: tab(false), line: 2, msg: 'A mano conviene una tabella. Ai dati si aggiungono i quadrati di $x$ e i prodotti $xy$.', ask: quanto('Quanto fa la somma della colonna $xy$?', sxy, 'Si moltiplicano i due numeri di ogni riga e si sommano i risultati.') },
      { view: tab(true), line: 4, msg: 'Le quattro somme sono tutto quello che serve. I dati non si guardano più.', vars: { sx: cifra(sx), sy: cifra(sy), sxx: cifra(sxx), sxy: cifra(sxy) } },
      { view: pila(tab(true), formula(`${frMat([[m, sx], [sx, sxx]])} \\begin{pmatrix} \\theta_0 \\\\ \\theta_1 \\end{pmatrix} = \\begin{pmatrix} ${fr(sy)} \\\\ ${fr(sxy)} \\end{pmatrix}`)), line: 5, msg: `Sono le equazioni normali $X^TX\\theta = X^Ty$. Il determinante è $${m} \\cdot ${tonda(sxx)} - ${tonda(sx)}^2 = ${fr(d)}$.`, vars: { d: cifra(d) } },
    ]
    if (Math.abs(d) < 1e-12) {
      frames.push({ view: piano(), line: 5, msg: 'Il determinante è zero, perché tutte le $x$ sono uguali. Per punti in verticale passano infinite rette con lo stesso errore.' })
      return frames
    }
    const c: P = [(sxx * sy - sx * sxy) / d, (m * sxy - sx * sy) / d]
    const res = x.map((t, i) => y[i] - c[0] - c[1] * t)
    const sse = res.reduce((s, v) => s + v * v, 0)
    const sst = S((i) => (y[i] - sy / m) ** 2)
    frames[3].ask = quanto('Quanto vale la pendenza $\\theta_1$? Vanno bene frazioni o due decimali.', c[1], `$\\frac{${m} \\cdot ${tonda(sxy)} - ${tonda(sx)} \\cdot ${tonda(sy)}}{${fr(d)}}$`, 0.011)
    frames.push(
      { view: formula(`\\theta_0 = \\dfrac{${tonda(sxx)} \\cdot ${tonda(sy)} - ${tonda(sx)} \\cdot ${tonda(sxy)}}{${fr(d)}} = ${fr(c[0])}`, `\\theta_1 = \\dfrac{${m} \\cdot ${tonda(sxy)} - ${tonda(sx)} \\cdot ${tonda(sy)}}{${fr(d)}} = ${fr(c[1])}`), line: 7, msg: 'Con Cramer si trovano i due parametri.', vars: { t0: cifra(c[0]), t1: cifra(c[1]) } },
      { view: piano(c), line: 8, msg: `La retta è $\\hat y = ${fr(c[0])} ${c[1] < 0 ? '-' : '+'} ${Math.abs(c[1]) === 1 ? '' : fr(Math.abs(c[1]))}x$. I trattini verticali sono i residui, e la loro somma fa zero.` },
      { view: pila(piano(c), formula(`\\text{SSE} = ${cifra(sse, 3)}, \\qquad \\text{MSE} = ${cifra(sse / m, 3)}, \\qquad R^2 = ${sst > 1e-12 ? cifra(1 - sse / sst, 3) : '\\text{non definito}'}`)), line: 8, msg: sst > 1e-12 ? `$R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}}$ dice che la retta spiega il ${Math.round((1 - sse / sst) * 100)}% della variabilità di $y$.` : 'Tutte le $y$ sono uguali, quindi non c’è variabilità da spiegare.' },
    )
    return frames
  },
  explain: `## Da dove vengono le quattro somme

La matrice del modello ha una colonna di 1 e una colonna con le $x$. Allora

$$X^TX = \\begin{pmatrix} m & \\sum x_i \\\\ \\sum x_i & \\sum x_i^2 \\end{pmatrix} \\qquad X^Ty = \\begin{pmatrix} \\sum y_i \\\\ \\sum x_iy_i \\end{pmatrix}$$

## Due controlli veloci

- La somma dei residui è zero, perché c’è la colonna di 1.
- La retta passa sempre per il punto medio $(\\bar x, \\bar y)$.

## I numeri che la giudicano

$$\\text{MSE} = \\frac{\\text{SSE}}{m} \\qquad \\text{RMSE} = \\sqrt{\\text{MSE}} \\qquad R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}}$$

Un $R^2$ alto sui dati di addestramento non basta. Con un polinomio di grado $m - 1$ si arriva sempre a 1 e il modello non serve a niente.`,
  costs: [{ op: 'Somme', worst: '$m$', note: 'una passata sui dati' }, { op: 'Sistema', worst: '2 per 2' }],
}

/* ------------------------------------------------- convoluzione */
const KK: { id: string; nome: string; K: Mat; den: number }[] = [
  { id: 'croce', nome: 'Croce', K: [[0, 1, 0], [1, 2, 1], [0, 1, 0]], den: 2 },
  { id: 'media', nome: 'Media', K: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], den: 9 },
  { id: 'sobel', nome: 'Sobel', K: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], den: 1 },
  { id: 'lap', nome: 'Laplaciano', K: [[0, 1, 0], [1, -4, 1], [0, 1, 0]], den: 1 },
]
export const convoluzione: Algorithm = {
  id: 'convoluzione',
  name: 'Applicare un nucleo',
  chapter: 13,
  important: true,
  blurb: 'Si appoggia il nucleo su un pixel, si moltiplicano le caselle che si sovrappongono e si somma. Poi si passa al pixel dopo.',
  pseudo: [
    'def filtra(A, K):',
    '    M, N = A.shape',
    '    P = np.pad(A, 1)',
    '    B = np.zeros((M, N))',
    '    for i in range(M):',
    '        for j in range(N):',
    '            zona = P[i:i + 3, j:j + 3]',
    '            B[i, j] = np.sum(zona * K)',
    '    return B',
  ],
  fields: [
    { key: 'A', label: 'L’immagine $A$', type: 'matrice', righe: 4, colonne: 4, max: 255 },
    { key: 'k', label: 'Il nucleo $K$', type: 'select', options: KK.map((k) => ({ value: k.id, label: k.nome })) },
  ],
  defaults: { A: [[1, 0, 1, 2], [3, 1, 2, 4], [0, 2, 2, 0], [1, 1, 0, 2]], k: 'croce' },
  random: (r) => ({ A: [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => r.int(-3, 5))), k: r.pick(KK).id }),
  run: ({ A, k }) => {
    const a = A as Mat
    const s = KK.find((x) => x.id === k) ?? KK[0]
    const K = s.K.map((r) => r.map((v) => v / s.den))
    const pieno = convolvi(a, K, 'zeri', false)
    const B: Casella[][] = a.map((r) => r.map(() => null))
    const quadro = (i: number, j: number, fatto: boolean) => {
      const t: Record<string, Tone> = {}
      for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (a[i + u]?.[j + v] !== undefined) t[`${i + u},${j + v}`] = K[u + 1][v + 1] ? (u || v ? 'compare' : 'active') : 'idle'
      return fila(griglia(a, 'A', i >= 0 ? t : {}), griglia(K, 'K'), griglia(B.map((r) => [...r]), 'B', i >= 0 ? { [`${i},${j}`]: fatto ? 'done' : 'frontier' } : {}))
    }
    const frames: Frame[] = [{ view: quadro(-9, -9, false), line: 3, msg: `I pesi del nucleo sommano a $${fr(K.flat().reduce((x, y) => x + y, 0))}$. Fuori dall’immagine si finge che ci siano degli zeri, così anche i bordi hanno nove vicini.`, ask: scegli('I pesi sommano a 1 oppure a 0. Che cosa succede in una zona tutta dello stesso colore quando sommano a 0?', ['Diventa zero', 'Resta uguale', 'Diventa bianca'], s.id.length, 'Ogni pixel vale lo stesso numero, che si raccoglie. Resta moltiplicato per la somma dei pesi.') }]
    const domande = new Set(['0,0', '1,1', '1,2', '2,2'])
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const pezzi: string[] = []
        for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) {
          const x = a[i + u]?.[j + v]
          const w = K[u + 1][v + 1]
          if (x !== undefined && w) pezzi.push(`${tonda(w)} \\cdot ${tonda(x)}`)
        }
        const uguali = s.id === 'media'
        const somma = uguali ? `\\tfrac19(${a.flatMap((r, p) => r.filter((_, q) => Math.abs(p - i) < 2 && Math.abs(q - j) < 2)).map(tonda).join(' + ')})` : pezzi.join(' + ')
        const chiedi = domande.has(`${i},${j}`)
        if (chiedi) frames.push({ view: quadro(i, j, false), line: 7, msg: `Il nucleo è centrato sul pixel di riga ${i + 1} e colonna ${j + 1}.`, vars: { i, j }, ask: quanto(`Quanto vale $b_{${i + 1}${j + 1}}$? Vanno bene le frazioni.`, pieno[i][j], 'Si moltiplicano le caselle sovrapposte e si sommano i prodotti. Quelle fuori dal bordo valgono zero.') })
        B[i][j] = pieno[i][j]
        frames.push({ view: pila(quadro(i, j, true), formula(`b_{${i + 1}${j + 1}} = ${somma || '0'} = ${fr(pieno[i][j])}`)), line: 8, msg: i === 0 && j === 0 ? 'In un angolo solo quattro caselle del nucleo cadono dentro l’immagine.' : `Si sommano i prodotti e il risultato va in $B$. $A$ non cambia, quindi tutti i pixel usano i valori di partenza.`, vars: { i, j } })
      }
    frames.push({ view: fila(griglia(a, 'A'), griglia(pieno, 'B', Object.fromEntries(pieno.flatMap((r, i) => r.map((_, j) => [`${i},${j}`, 'path' as Tone]))))), line: 9, msg: `L’immagine filtrata è pronta. ${s.id === 'sobel' || s.id === 'lap' ? 'I numeri grandi, positivi o negativi, sono i punti dove l’immagine cambia di colpo.' : 'I valori si sono avvicinati fra loro, che è quello che fa una sfocatura.'}` })
    return frames
  },
  explain: `## Una media pesata che si sposta

$$b_{ij} = \\sum_{u=-1}^{1}\\sum_{v=-1}^{1} k_{uv}\\,a_{i+u,\\,j+v}$$

Scritta così è una **correlazione**, il nucleo si appoggia com’è. Nella **convoluzione** il nucleo si gira prima di 180°. Con i nuclei simmetrici non cambia niente, con Sobel cambia il segno.

## Che cosa dicono i pesi

- Sommano a 1. Le zone uniformi restano uguali, come nella media e nel gaussiano.
- Sommano a 0. Le zone uniformi vanno a zero e restano i bordi, come in Sobel e nel laplaciano.

## La domanda d’esame

Di solito si applica il nucleo a **un solo** elemento. Allora nella matrice nuova cambia soltanto quello, e tutto il resto deve essere identico a prima. Controlla sempre anche gli altri numeri.`,
  costs: [{ op: 'Immagine $M \\times N$, nucleo $k \\times k$', worst: '$M N k^2$', note: 'con un nucleo separabile $2MNk$' }],
}
