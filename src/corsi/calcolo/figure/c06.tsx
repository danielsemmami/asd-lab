import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, num, numTex, Piano, Punto, Tratto, useMorbido } from '../../../viz/Piano'
import { Immagine } from '../componenti/Immagine'
import { mat, outer, rangoK, svd, tr, type Mat } from '../num/matrici'
import { quadro, QUADRI } from '../num/quadri'
import { palla, tMat } from './c04'

/* ------------------------------------------------- gira, allunga, gira */
const SV: { id: string; A: Mat }[] = [
  { id: 'a', A: [[2, 1], [0.5, 1.5]] },
  { id: 'b', A: [[3, 0], [4, 5]] },
  { id: 'c', A: [[0, 1], [0, 0]] },
]
const FASI = ['$x$', '$V^T x$', '$\\Sigma V^T x$', '$U\\Sigma V^T x$']
/** SVD 2 × 2 con U completata quando un valore singolare è zero. */
function svd2(A: Mat) {
  const f = svd(A)
  const U = f.U.map((r) => [...r])
  if (f.s[1] < 1e-12) [U[0][1], U[1][1]] = [-U[1][0], U[0][0]]
  return { ...f, U }
}
export function SvdCerchio() {
  const [q, setQ] = useState('a')
  const [fase, setFase] = useState(0)
  const m = useMorbido(fase, true, 0.12)
  const A = SV.find((x) => x.id === q)!.A
  const { U, s, V } = useMemo(() => svd2(A), [A])
  const top = s[0]
  // si interpola fra un passaggio e l'altro ruotando davvero
  const detV = V[0][0] * V[1][1] - V[0][1] * V[1][0]
  const detU = U[0][0] * U[1][1] - U[0][1] * U[1][0]
  const angV = Math.atan2(V[1][0], V[0][0])
  const angU = Math.atan2(U[1][0], U[0][0])
  const T = (x: number, y: number): [number, number] => {
    const g = (a: number, b: number, t: number): [number, number] => [Math.cos(t) * a - Math.sin(t) * b, Math.sin(t) * a + Math.cos(t) * b]
    const u = Math.min(1, m)
    let [a, b] = g(x, y, -angV * u)
    if (detV < 0) b *= 1 - 2 * u
    const d = Math.max(0, Math.min(1, m - 1))
    ;[a, b] = [a * (1 + d * (s[0] - 1)), b * (1 + d * (s[1] - 1))]
    const w = Math.max(0, m - 2)
    if (detU < 0) b *= 1 - 2 * w
    return g(a, b, angU * w)
  }
  const griglia = [-1, -0.5, 0.5, 1]
  const c = palla(2).map(([x, y]) => T(x, y))
  const [v1, v2] = [T(V[0][0], V[1][0]), T(V[0][1], V[1][1])]
  const R = Math.max(1.3, top * 1.12)
  return (
    <Fig title="Una matrice qualunque in tre mosse" hint="Vai avanti con le fasi e segui i due vettori colorati, $v_1$ e $v_2$." say={['Si parte dal cerchio unitario con dentro $v_1$ e $v_2$, che sono perpendicolari.', '$V^T$ è una rotazione, a volte con un ribaltamento. I due vettori finiscono sugli assi.', `$\\Sigma$ allunga gli assi di $\\sigma_1 = ${numTex(s[0], 3)}$ e $\\sigma_2 = ${numTex(s[1], 3)}$. Il cerchio diventa un’ellisse${s[1] < 1e-9 ? ' schiacciata su un segmento, perché il rango è 1' : ''}.`, `$U$ gira di nuovo. Adesso $Av_1 = \\sigma_1 u_1$ e $Av_2 = \\sigma_2 u_2$ sono i semiassi dell’ellisse.`][fase]}>
      <Pick label="Matrice" value={q} onChange={(v) => { setQ(v); setFase(0) }} options={SV.map((x) => ({ id: x.id, label: `$${tMat(x.A)}$` }))} />
      <div className="mt-3">
        <Piano x={[-R, R]} y={[-R, R]} uguali forma={0.66} nome="Il cerchio unitario trasformato dalle tre matrici della SVD">
          {griglia.flatMap((k) => { const l = Math.sqrt(Math.max(0, 1 - k * k)); return l ? [<Tratto key={`a${k}`} da={T(k, -l)} a={T(k, l)} colore="var(--color-edge)" spesso={1} />, <Tratto key={`b${k}`} da={T(-l, k)} a={T(l, k)} colore="var(--color-edge)" spesso={1} />] : [] })}
          <Curva pts={c} colore="var(--color-ink)" />
          <Tratto da={[0, 0]} a={v1} colore="var(--serie-2)" spesso={3.6} freccia />
          <Tratto da={[0, 0]} a={v2} colore="var(--serie-1)" spesso={3.6} freccia />
          <Nota x={v1[0]} y={v1[1]} lato={v1[1] >= 0 ? 'su' : 'giu'} colore="var(--color-pink-deep)">{fase === 3 ? '\\sigma_1 u_1' : fase === 0 ? 'v_1' : fase === 1 ? 'e_1' : '\\sigma_1 e_1'}</Nota>
          <Nota x={v2[0]} y={v2[1]} lato={v2[1] >= 0 ? 'su' : 'giu'} colore="var(--color-blue)">{fase === 3 ? '\\sigma_2 u_2' : fase === 0 ? 'v_2' : fase === 1 ? 'e_2' : '\\sigma_2 e_2'}</Nota>
        </Piano>
      </div>
      <div className="mt-3"><Pick label="Fase" value={fase} onChange={setFase} options={FASI.map((label, id) => ({ id, label }))} /></div>
    </Fig>
  )
}

/* ------------------------------------------------- immagini con poche diadi */
const N = 64
const memo = new Map<string, ReturnType<typeof svd> & { A: Mat }>()
export const svdQuadro = (id: string) => {
  if (!memo.has(id)) {
    const A = quadro(id, N)
    memo.set(id, { A, ...svd(A) })
  }
  return memo.get(id)!
}
export function RangoK() {
  const [id, setId] = useState('fiore')
  const [k, setK] = useState(3)
  const [vedi, setVedi] = useState<'somma' | 'diade'>('somma')
  const f = useMemo(() => svdQuadro(id), [id])
  const Ak = useMemo(() => rangoK(f, k), [f, k])
  const D = useMemo(() => outer(f.U.map((r) => r[k - 1] * f.s[k - 1]), f.V.map((r) => r[k - 1])), [f, k])
  const energia = f.s.slice(0, k).reduce((a, s) => a + s * s, 0) / f.s.reduce((a, s) => a + s * s, 0)
  const numeri = k * (2 * N + 1)
  const top = Math.max(...D.flat().map(Math.abs))
  return (
    <Fig title="Quante diadi servono per riconoscere un’immagine?" hint={`L’immagine è una matrice $${N} \\times ${N}$. Aggiungi una diade alla volta, dalla più importante.`} say={vedi === 'somma' ? `Con $k = ${k}$ l’errore relativo in norma 2 è $\\sigma_{${k + 1}}/\\sigma_1 = ${numTex((f.s[k] ?? 0) / f.s[0], 3)}$. Servono $${k}\\,(${N} + ${N} + 1) = ${numeri}$ numeri invece di $${N * N}$${numeri >= N * N ? ', quindi non conviene più' : ''}.` : `La diade ${k} da sola vale $\\sigma_{${k}} = ${numTex(f.s[k - 1], 2)}$. Ha rango 1, ogni colonna è un multiplo di $u_{${k}}$. Il grigio medio è lo zero.`}>
      <Pick label="Immagine" value={id} onChange={setId} options={QUADRI.map((q) => ({ id: q.id, label: q.nome }))} />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-[560px] sm:gap-5">
        <div><Immagine A={f.A} nome="Immagine originale" /><p className="mt-1 text-[15px]">originale</p></div>
        <div><Immagine A={vedi === 'somma' ? Ak : D} segno={vedi === 'diade'} max={vedi === 'diade' ? top : 1} nome={`Approssimazione con ${k} diadi`} /><p className="mt-1 text-[15px]">{vedi === 'somma' ? <M>{`A_{${k}} = D_1 + \\dots + D_{${k}}`}</M> : <M>{`D_{${k}} = \\sigma_{${k}}\\, u_{${k}} v_{${k}}^T`}</M>}</p></div>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="max-w-md flex-1"><Slide label="diadi, $k$" value={k} min={1} max={40} onChange={setK} /></div>
        <Pick label="Che cosa mostrare" value={vedi} onChange={setVedi} options={[{ id: 'somma', label: 'La somma' }, { id: 'diade', label: `Solo la ${k}ª` }]} />
      </div>
      <div className="mt-4">
        <Piano x={[0.5, 40.5]} y={[Math.max(1e-3, f.s[0] * 1e-4), f.s[0] * 2]} logY forma={0.3} min={170} assi="bordo" etX="i" etY="\sigma_i" nome="Valori singolari in scala logaritmica" tocca={(x) => setK(Math.max(1, Math.min(40, Math.round(x))))}>
          {f.s.slice(0, 40).map((s, i) => s > f.s[0] * 1e-4 && <Punto key={i} x={i + 1} y={s} r={i < k ? 5 : 4} colore={i < k ? 'var(--color-segno)' : 'var(--color-edge)'} />)}
        </Piano>
        <p className="mt-1 text-[15px] text-ink-soft">In colore i valori singolari tenuti. Energia conservata {num(energia * 100, 2)}%.</p>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- PCA */
const semi = [[-2.1, -1.2], [-1.8, -0.7], [-1.5, -1.1], [-1.2, -0.3], [-0.9, -0.9], [-0.7, -0.1], [-0.4, -0.5], [-0.1, 0.2], [0.1, -0.2], [0.4, 0.5], [0.6, 0.1], [0.9, 0.8], [1.1, 0.4], [1.4, 1.0], [1.7, 0.7], [2.0, 1.3], [-1.6, -0.2], [0.8, -0.3], [-0.5, 0.6], [1.2, 1.5]]
export function Pca() {
  const [t, setT] = useState(100)
  const [centra, setCentra] = useState<'si' | 'no'>('si')
  const P = semi.map(([x, y]) => [x + 2.4, y + 3.4])
  const mu = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]
  const X = centra === 'si' ? P.map((p) => [p[0] - mu[0], p[1] - mu[1]]) : P
  const f = useMemo(() => svd(X), [centra]) // eslint-disable-line react-hooks/exhaustive-deps
  const th = (t * Math.PI) / 180
  const d = [Math.cos(th), Math.sin(th)]
  const z = X.map((p) => p[0] * d[0] + p[1] * d[1])
  const var1 = z.reduce((s, v) => s + v * v, 0)
  const tot = f.s[0] ** 2 + f.s[1] ** 2
  const best = (Math.atan2(f.V[1][0], f.V[0][0]) * 180) / Math.PI
  const o = centra === 'si' ? mu : [0, 0]
  const L = 9
  const vicino = var1 > f.s[0] ** 2 * 0.998
  return (
    <Fig title="Lungo quale direzione i dati si allargano di più?" hint="Gira la retta e guarda le proiezioni. La PCA cerca la direzione in cui sono più sparse." say={centra === 'si' ? `Su questa direzione cade il $${numTex((100 * var1) / tot, 1)}\\%$ della varianza. ${vicino ? 'È la prima componente principale, di meglio non si può fare.' : 'Si può fare di meglio.'}` : `Senza centrare, la direzione migliore punta verso il centro della nuvola e non lungo la nuvola. Per questo prima si toglie la media.`}>
      <Piano x={[-1, 6]} y={[0, 6.4]} uguali forma={0.68} nome="Una nuvola di punti e la retta su cui si proiettano">
        <Tratto da={[o[0] - d[0] * L, o[1] - d[1] * L]} a={[o[0] + d[0] * L, o[1] + d[1] * L]} colore="var(--serie-2)" spesso={2.4} />
        {P.map((p, i) => { const q: [number, number] = [o[0] + z[i] * d[0], o[1] + z[i] * d[1]]; return <g key={i}><Tratto da={[p[0], p[1]]} a={q} colore="var(--color-edge)" spesso={1.2} /><Punto x={q[0]} y={q[1]} r={3.6} colore="var(--serie-2)" /><Punto x={p[0]} y={p[1]} r={5} colore="var(--serie-1)" /></g> })}
        <Maniglia x={o[0] + d[0] * 2.4} y={o[1] + d[1] * 2.4} nome="Direzione della retta" su={(x, y) => setT(((Math.atan2(y - o[1], x - o[0]) * 180) / Math.PI + 360) % 360)} />
      </Piano>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="max-w-sm flex-1"><Slide label="angolo" value={Math.round(t)} min={0} max={359} onChange={setT} show={`${Math.round(t)}°`} /></div>
        <Pick label="Centrare i dati" value={centra} onChange={setCentra} options={[{ id: 'si', label: 'Dati centrati' }, { id: 'no', label: 'Non centrati' }]} />
        <button type="button" onClick={() => setT((best + 360) % 180)} className="btn btn-sm">Prima componente</button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- le dimensioni dei tre fattori */
export function FormeSvd() {
  const [m, setM] = useState(5)
  const [n, setN] = useState(3)
  const [q, setQ] = useState<'c' | 'r'>('c')
  const p = Math.min(m, n)
  const [u, v] = q === 'c' ? [m, n] : [p, p]
  const B = ({ a, b, nome, col, diag }: { a: number; b: number; nome: string; col: string; diag?: boolean }) => (
    <div className="flex flex-col items-center gap-1">
      <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${b}, 15px)` }}>
        {Array.from({ length: a * b }, (_, k) => { const [i, j] = [Math.floor(k / b), k % b]; const inutile = q === 'c' && ((nome === 'U' && j >= p) || (nome === 'V^T' && i >= p) || (diag && i !== j)); return <span key={k} className="h-[15px] rounded-[2px]" style={{ background: inutile ? 'var(--color-paper-deep)' : col }} /> })}
      </div>
      <span className="text-[16px]"><M>{`${nome}\\ (${a}\\times${b})`}</M></span>
    </div>
  )
  return (
    <Fig title="Che forma hanno i pezzi" hint="Le caselle chiare sono zeri oppure colonne che finiscono moltiplicate per zero." say={q === 'c' ? `Forma completa. $U$ e $V$ sono quadrate, $\\Sigma$ ha la stessa forma di $A$.` : `Forma ridotta. Si tengono solo $\\min(${m}, ${n}) = ${p}$ colonne di $U$ e righe di $V^T$, e il prodotto è identico.`}>
      <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2"><Slide label="righe, $m$" value={m} min={1} max={7} onChange={setM} /><Slide label="colonne, $n$" value={n} min={1} max={7} onChange={setN} /></div>
      <div className="mt-2"><Pick label="Forma" value={q} onChange={setQ} options={[{ id: 'c', label: 'Completa' }, { id: 'r', label: 'full_matrices=False' }]} /></div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-4">
        <B a={m} b={n} nome="A" col="var(--color-ink)" /><span className="text-[24px]">=</span>
        <B a={m} b={u} nome="U" col="var(--serie-1)" /><B a={u} b={v} nome={'\\Sigma'} col="var(--color-segno)" diag /><B a={v} b={n} nome="V^T" col="var(--serie-5)" />
      </div>
    </Fig>
  )
}
export const controlloSvd = (A: Mat) => { const f = svd(A); return mat(f.U.map((r) => r.map((x, j) => x * f.s[j])), tr(f.V)) }
