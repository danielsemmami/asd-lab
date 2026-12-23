import { RotateCcw, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, num, numTex, Piano, Punto, Tratto, usePiano } from '../../../viz/Piano'
import { minimi, potenze } from '../num/modelli'
import { Barra } from './c03'

/** Il quadrato vero e proprio costruito sul residuo, con il lato in pixel. */
export function Quadrato({ x, y, z, colore }: { x: number; y: number; z: number; colore: string }) {
  const { X, Y } = usePiano()
  const l = Math.abs(Y(y) - Y(z))
  return <rect x={z > y ? X(x) - l : X(x)} y={Math.min(Y(y), Y(z))} width={l} height={l} fill={colore} fillOpacity="0.28" stroke={colore} strokeWidth="1.6" />
}

/* ------------------------------------------------- quadrati sui residui */
const QX = [1, 2.5, 4, 5.5, 7]
const QY = [2.2, 2.6, 4.6, 4.2, 6.1]
export function QuadratiResidui() {
  const [y, setY] = useState(QY)
  const [a, setA] = useState(1.5)
  const [b, setB] = useState(3.2)
  // la retta si regola tirando i due estremi
  const m = (b - a) / 8
  const f = (x: number) => a + m * x
  const S = (g: (x: number) => number) => QX.reduce((s, x, i) => s + (g(x) - y[i]) ** 2, 0)
  const c = useMemo(() => minimi(potenze(QX, 1), y)!, [y])
  const min = S((x) => c[0] + c[1] * x)
  const ora = S(f)
  const vinto = ora < min * 1.02 + 0.01
  return (
    <Fig title="Rendi piccoli i quadrati" hint="Tira i due estremi della retta. Ogni quadrato ha per lato un residuo. Puoi spostare anche i dati." say={vinto ? `Ci sei, l’area totale è $${numTex(ora, 2)}$ e il minimo possibile è $${numTex(min, 2)}$.` : `Area totale $${numTex(ora, 2)}$. ${ora < min * 1.5 ? 'Manca poco.' : 'Si può scendere ancora parecchio.'}`}>
      <Piano x={[0, 8]} y={[0, 8]} uguali forma={0.72} nome="Cinque punti, una retta e i quadrati costruiti sui residui">
        {QX.map((x, i) => <Quadrato key={x} x={x} y={y[i]} z={f(x)} colore={vinto ? 'var(--serie-5)' : 'var(--serie-2)'} />)}
        <Curva f={f} colore="var(--color-ink)" spesso={3} />
        {QX.map((x, i) => <Maniglia key={x} x={x} y={y[i]} r={6.5} asse="y" colore="var(--serie-1)" nome={`Dato ${i + 1}`} su={(_, v) => setY(y.map((t, j) => (j === i ? v : t)))} limiti={{ y: [0.3, 7.7] }} />)}
        <Maniglia x={0.12} y={a} asse="y" nome="Estremo sinistro della retta" su={(_, v) => setA(v)} limiti={{ y: [-1, 9] }} />
        <Maniglia x={7.88} y={f(7.88)} asse="y" nome="Estremo destro della retta" su={(_, v) => setB(a + ((v - a) * 8) / 7.88)} limiti={{ y: [-1, 9] }} />
      </Piano>
      <div className="mt-3 grid gap-2 text-[15.5px]">
        <Barra nome="la tua retta" v={ora} top={Math.max(12, min * 6)} colore="var(--serie-2)" />
        <Barra nome="la migliore" v={min} top={Math.max(12, min * 6)} colore="var(--serie-5)" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={() => { setA(c[0]); setB(c[0] + 8 * c[1]) }} className="btn btn-sm btn-yellow"><Target size={16} /> Mostra la migliore</button>
        <button type="button" onClick={() => { setY(QY); setA(1.5); setB(3.2) }} className="btn btn-sm"><RotateCcw size={15} /> Da capo</button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- proiezione ortogonale */
export function Proiezione() {
  const a: [number, number] = [2, 1]
  const [b, setB] = useState<[number, number]>([2, 4])
  const [x, setX] = useState(0.6)
  const best = (a[0] * b[0] + a[1] * b[1]) / 5
  const p: [number, number] = [a[0] * x, a[1] * x]
  const r = [b[0] - p[0], b[1] - p[1]]
  const s = a[0] * r[0] + a[1] * r[1]
  const giusto = Math.abs(x - best) < 0.026
  const k = 0.35
  const u = [a[0] / Math.sqrt(5), a[1] / Math.sqrt(5)]
  const v = [r[0] / (Math.hypot(...r) || 1), r[1] / (Math.hypot(...r) || 1)]
  return (
    <Fig title="Il punto più vicino a b" hint="Tutti i vettori $Ax$ stanno sulla retta. Muovi $x$ e cerca quello più vicino a $b$." say={giusto ? `Il residuo è perpendicolare alla retta, $A^T r = 0$. Nessun altro punto è più vicino, quindi $x^* = ${numTex(best, 2)}$.` : `Il residuo è lungo $${numTex(Math.hypot(...r), 2)}$ e $A^T r = ${numTex(s, 2)}$. ${s > 0 ? 'È positivo, conviene andare avanti.' : 'È negativo, hai superato il punto giusto.'}`}>
      <Piano x={[-2, 6]} y={[-1, 5]} uguali forma={0.68} nome="Un vettore b, la retta immagine di A e il residuo">
        <Tratto da={[-10, -5]} a={[14, 7]} colore="var(--serie-1)" spesso={2.4} />
        <Nota x={5} y={2.5} lato="giu" dy={6} colore="var(--color-blue)">{'\\mathrm{Im}(A)'}</Nota>
        <Tratto da={p} a={b} colore="var(--serie-2)" spesso={3.4} freccia />
        <Tratto da={[0, 0]} a={p} colore="var(--serie-1)" spesso={3.6} freccia />
        <Tratto da={[0, 0]} a={b} colore="var(--color-ink)" spesso={3} freccia />
        {giusto && <Curva pts={[[p[0] - u[0] * k, p[1] - u[1] * k], [p[0] - u[0] * k + v[0] * k, p[1] - u[1] * k + v[1] * k], [p[0] + v[0] * k, p[1] + v[1] * k]]} colore="var(--color-ink)" spesso={2} />}
        <Nota x={(p[0] + b[0]) / 2} y={(p[1] + b[1]) / 2} lato="destra" dx={6} colore="var(--color-pink-deep)">{'r = b - Ax'}</Nota>
        <Maniglia x={b[0]} y={b[1]} nome="Vettore b" colore="var(--color-ink)" su={(q, w) => setB([q, w])} limiti={{ x: [-1.8, 5.8], y: [-0.8, 4.8] }} />
        <Maniglia x={p[0]} y={p[1]} nome="Posizione di Ax sulla retta" su={(q, w) => { const t = (a[0] * q + a[1] * w) / 5; setX(Math.abs(t - best) < 0.07 ? best : t) }} />
      </Piano>
      <div className="mt-3 max-w-md"><Slide label="$x$" value={Number(x.toFixed(2))} min={-1} max={3} step={0.02} onChange={(t) => setX(Math.abs(t - best) < 0.03 ? best : t)} /></div>
    </Fig>
  )
}

/* ------------------------------------------------- infinite soluzioni, una di norma minima */
export function NormaMinima() {
  // A = [[1, 2], [1, 2], [2, 4]] ha rango 1: le soluzioni stanno su una retta x1 + 2 x2 = c
  const c = 3
  const [t, setT] = useState(1.6)
  const n = [1 / Math.sqrt(5), 2 / Math.sqrt(5)]
  const d = [2 / Math.sqrt(5), -1 / Math.sqrt(5)]
  const m = c / Math.sqrt(5)
  const x: [number, number] = [n[0] * m + d[0] * t, n[1] * m + d[1] * t]
  const no = Math.hypot(...x)
  const qui = Math.abs(t) < 0.04
  return (
    <Fig title="Infinite soluzioni, una più corta di tutte" hint="$A$ ha due colonne proporzionali. Tutti i punti della retta danno lo stesso $Ax$ e lo stesso residuo. Cerca il più vicino all’origine." say={`$x = (${numTex(x[0], 2)},\\ ${numTex(x[1], 2)})^T$, residuo sempre uguale, norma $${numTex(no, 3)}$. ${qui ? 'È la soluzione di norma minima, $x^\\dagger = A^+b$.' : 'Ce n’è una più corta.'}`}>
      <Piano x={[-2.5, 4.5]} y={[-1.5, 3.5]} uguali forma={0.68} etX="x_1" etY="x_2" nome="La retta delle soluzioni e il cerchio di raggio uguale alla norma">
        <Curva pts={Array.from({ length: 121 }, (_, k): [number, number] => [no * Math.cos((k / 60) * Math.PI), no * Math.sin((k / 60) * Math.PI)])} colore="var(--serie-1)" spesso={1.8} riempi="var(--t-teal)" />
        <Tratto da={[n[0] * m + d[0] * 20, n[1] * m + d[1] * 20]} a={[n[0] * m - d[0] * 20, n[1] * m - d[1] * 20]} colore="var(--serie-2)" spesso={3} />
        <Tratto da={[0, 0]} a={[-d[0] * 1.3, -d[1] * 1.3]} colore="var(--color-lead)" spesso={2.4} freccia />
        <Nota x={-d[0] * 1.3} y={-d[1] * 1.3} lato="sinistra" colore="var(--color-lead)">{'\\ker A'}</Nota>
        <Tratto da={[0, 0]} a={x} freccia spesso={3.2} />
        <Maniglia x={x[0]} y={x[1]} nome="Soluzione scelta" su={(p, q) => { const s = (p - n[0] * m) * d[0] + (q - n[1] * m) * d[1]; setT(Math.abs(s) < 0.1 ? 0 : Math.max(-3, Math.min(3, s))) }} />
        {qui && <Punto x={x[0]} y={x[1]} r={4} colore="#fff" />}
      </Piano>
      <div className="mt-3 max-w-md"><Slide label="posizione sulla retta" value={Number(t.toFixed(2))} min={-3} max={3} step={0.05} onChange={(v) => setT(Math.abs(v) < 0.04 ? 0 : v)} /></div>
    </Fig>
  )
}

/* ------------------------------------------------- equazioni normali dai dati */
export function EquazioniNormali() {
  const [n, setN] = useState<'4' | '3'>('4')
  const [y, setY] = useState([1, 2, 2, 4])
  const x = n === '4' ? [0, 1, 2, 3] : [0, 1, 2]
  const b = y.slice(0, x.length)
  const [s0, s1, s2] = [x.length, x.reduce((a, v) => a + v, 0), x.reduce((a, v) => a + v * v, 0)]
  const [t0, t1] = [b.reduce((a, v) => a + v, 0), b.reduce((a, v, i) => a + v * x[i], 0)]
  const D = s0 * s2 - s1 * s1
  const q = [(s2 * t0 - s1 * t1) / D, (s0 * t1 - s1 * t0) / D]
  const r = b.map((v, i) => v - q[0] - q[1] * x[i])
  return (
    <Fig title="Dai dati alle equazioni normali" hint="Sposta i punti e guarda cambiare i numeri del sistema. Quelli di $A^TA$ dipendono solo dalle $x$." say={`Soluzione $(${numTex(q[0], 3)},\\ ${numTex(q[1], 3)})^T$. I residui $${r.map((v) => numTex(v, 2)).join(',\\ ')}$ hanno somma $0$, perché $r$ è ortogonale alla colonna di uni.`}>
      <Pick label="Quanti dati" value={n} onChange={setN} options={[{ id: '4', label: 'Quattro dati' }, { id: '3', label: 'Tre dati' }]} />
      <div className="mt-3 grid items-center gap-x-8 gap-y-4 md:grid-cols-2">
        <Piano x={[-0.5, 3.5]} y={[0, 6]} forma={0.8} max={320} nome="Dati e retta dei minimi quadrati">
          <Curva f={(v) => q[0] + q[1] * v} colore="var(--color-ink)" />
          {x.map((v, i) => <Tratto key={v} da={[v, b[i]]} a={[v, q[0] + q[1] * v]} colore="var(--serie-2)" spesso={3} />)}
          {x.map((v, i) => <Maniglia key={v} x={v} y={b[i]} asse="y" passo={1} nome={`Dato con x uguale a ${v}`} colore="var(--serie-1)" su={(_, w) => setY(y.map((o, j) => (j === i ? Math.max(0, Math.min(6, Math.round(w))) : o)))} />)}
        </Piano>
        <div className="flex flex-col gap-3 overflow-x-auto text-[17px]">
          <M block className="!my-0">{`A = \\begin{pmatrix} ${x.map((v) => `1 & ${v}`).join(' \\\\ ')} \\end{pmatrix} \\quad b = \\begin{pmatrix} ${b.map((v) => num(v)).join(' \\\\ ')} \\end{pmatrix}`}</M>
          <M block className="!my-0">{`\\begin{pmatrix} ${s0} & ${s1} \\\\ ${s1} & ${s2} \\end{pmatrix} \\begin{pmatrix} x_1 \\\\ x_2 \\end{pmatrix} = \\begin{pmatrix} ${t0} \\\\ ${t1} \\end{pmatrix}`}</M>
        </div>
      </div>
    </Fig>
  )
}
