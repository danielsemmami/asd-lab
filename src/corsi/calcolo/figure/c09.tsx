import { Dices } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { makeRng } from '../../../lib/rng'
import { Curva, Maniglia, Nota, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { adatta, media, minimi, potenze } from '../num/modelli'
import { Quadrato } from './c08'

/** Rumore gaussiano ripetibile. */
export function dati(seme: number, n: number, f: (x: number) => number, sigma: number, a = -1, b = 1, sparsi = false): { x: number[]; y: number[] } {
  const r = makeRng(seme)
  const g = () => Math.sqrt(-2 * Math.log(1 - r.next())) * Math.cos(2 * Math.PI * r.next())
  const x = Array.from({ length: n }, (_, i) => (sparsi ? a + (b - a) * r.next() : a + ((b - a) * i) / (n - 1)))
  return { x, y: x.map((v) => f(v) + sigma * g()) }
}
const rmse = (f: (x: number) => number, x: number[], y: number[]) => Math.sqrt(x.reduce((s, v, i) => s + (f(v) - y[i]) ** 2, 0) / x.length)

/* ------------------------------------------------- il grado del polinomio */
const vera = (x: number) => 0.5 + 1.2 * x * x
export function Grado() {
  const [d, setD] = useState(1)
  const [seme, setSeme] = useState(7)
  const [test, setTest] = useState<'si' | 'no'>('no')
  const tr = useMemo(() => dati(seme, 11, vera, 0.16), [seme])
  const te = useMemo(() => dati(seme + 100, 60, vera, 0.16, -1, 1, true), [seme])
  const f = useMemo(() => Array.from({ length: 11 }, (_, k) => adatta(tr.x, tr.y, k)), [tr])
  const errori = useMemo(() => f.map((g) => [rmse(g, tr.x, tr.y), rmse(g, te.x, te.y)]), [f, tr, te])
  const g = f[d]
  const [a, b] = errori[d]
  return (
    <Fig title="Quanto deve essere flessibile il modello?" hint="Undici dati presi da una parabola con un po’ di rumore. Alza il grado e tieni d’occhio i due errori." say={d === 0 ? 'Un valore costante. Non può seguire niente.' : d === 1 ? `Una retta non può curvare. Errore alto ovunque, è underfitting.` : d <= 4 ? `Errore di training $${numTex(a, 3)}$, di test $${numTex(b, 3)}$. Sono simili, il modello ha colto la forma.` : d < 10 ? `Il training scende a $${numTex(a, 3)}$ ma il test sta a $${numTex(b, 3)}$. La curva comincia a inseguire il rumore.` : `Undici coefficienti per undici dati. La curva passa per tutti i punti e l’errore di training è zero, ma sui dati nuovi sbaglia di $${numTex(b, 3)}$.`}>
      <Piano x={[-1.1, 1.1]} y={[-0.3, 2.4]} forma={0.56} nome={`Dati e polinomio di grado ${d}`}>
        <Curva f={vera} colore="var(--color-lead)" spesso={1.8} tratti="6 6" da={-1} a={1} />
        {test === 'si' && te.x.map((x, i) => <Punto key={i} x={x} y={te.y[i]} r={3.4} colore="var(--serie-3)" />)}
        <Curva f={g} colore="var(--serie-2)" spesso={3} da={-1.02} a={1.02} n={400} />
        {tr.x.map((x, i) => <Punto key={x} x={x} y={tr.y[i]} r={6} colore="var(--serie-1)" />)}
      </Piano>
      <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="max-w-md flex-1"><Slide label="grado" value={d} min={0} max={10} onChange={setD} /></div>
        <Pick label="Dati di test" value={test} onChange={setTest} options={[{ id: 'no', label: 'Solo training' }, { id: 'si', label: 'Mostra i dati di test' }]} />
        <button type="button" onClick={() => setSeme(seme + 1)} className="btn btn-sm"><Dices size={16} /> Altro rumore</button>
      </div>
      <div className="mt-4">
        <Piano x={[-0.3, 10.3]} y={[0, 0.75]} forma={0.32} min={180} assi="bordo" etX="\text{grado}" etY="\text{RMSE}" nome="Errore di training e di test al variare del grado" tocca={(x) => setD(Math.max(0, Math.min(10, Math.round(x))))}>
          <Curva pts={errori.map((e, k): [number, number] => [k, e[0]])} colore="var(--serie-1)" />
          <Curva pts={errori.map((e, k): [number, number] => [k, Math.min(3, e[1])])} colore="var(--serie-3)" />
          {errori.map((e, k) => <g key={k}><Punto x={k} y={e[0]} r={k === d ? 7 : 4} colore="var(--serie-1)" /><Punto x={k} y={e[1]} r={k === d ? 7 : 4} colore="var(--serie-3)" /></g>)}
        </Piano>
        <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-(--serie-1)" /> training, {num(a, 3)}</span>
          <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-(--serie-3)" /> test, {num(b, 3)}</span>
        </p>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- la manopola lambda */
export function Ridge() {
  const [k, setK] = useState(-9)
  const [seme, setSeme] = useState(5)
  const tr = useMemo(() => dati(seme, 15, (x) => x * x, 0.1, 0, 1), [seme])
  const te = useMemo(() => dati(seme + 50, 80, (x) => x * x, 0.1, 0, 1, true), [seme])
  // equazioni di Tikhonov nella base dei monomi, come negli esercizi
  const curva = (l: number) => {
    const th = minimi(potenze(tr.x, 9), tr.y, l)
    return { th: th ?? [], f: (x: number) => (th ? th.reduceRight((s, c) => s * x + c, 0) : 0) }
  }
  const l = 10 ** k
  const { th, f } = useMemo(() => curva(l), [l, tr]) // eslint-disable-line react-hooks/exhaustive-deps
  const serie = useMemo(() => Array.from({ length: 25 }, (_, i) => { const e = -9 + i * 0.5; const g = curva(10 ** e).f; return [10 ** e, rmse(g, tr.x, tr.y), rmse(g, te.x, te.y)] as const }), [tr, te]) // eslint-disable-line react-hooks/exhaustive-deps
  const norma = Math.hypot(...th)
  const [a, b] = [rmse(f, tr.x, tr.y), rmse(f, te.x, te.y)]
  return (
    <Fig title="Una multa per i coefficienti grandi" hint="Il polinomio è sempre di grado 9. Cambia solo $\lambda$, cioè quanto costa avere coefficienti grandi." say={`$\\lambda = 10^{${k}}$, norma dei coefficienti $${numTex(norma, 2)}$. ${k <= -7 ? 'La multa è quasi nulla e la curva può agitarsi.' : k >= 1 ? 'La multa è troppo alta, i coefficienti si schiacciano verso zero e arriva l’underfitting.' : 'Un buon compromesso, e l’intervallo dei valori buoni è ampio.'}`}>
      <Piano x={[-0.05, 1.05]} y={[-0.4, 1.4]} forma={0.54} nome="Dati rumorosi e polinomio di grado 9 regolarizzato">
        <Curva f={(x) => x * x} colore="var(--color-lead)" spesso={1.8} tratti="6 6" da={0} a={1} />
        <Curva f={f} colore="var(--serie-2)" spesso={3} da={0} a={1} n={300} />
        {tr.x.map((x, i) => <Punto key={x} x={x} y={tr.y[i]} r={6} colore="var(--serie-1)" />)}
      </Piano>
      <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="max-w-md flex-1"><Slide label="$\lambda = 10^k$" value={k} min={-9} max={3} step={0.5} onChange={setK} show={`k = ${num(k)}`} /></div>
        <button type="button" onClick={() => setSeme(seme + 1)} className="btn btn-sm"><Dices size={16} /> Altro rumore</button>
      </div>
      <div className="mt-4">
        <Piano x={[1e-9, 1e3]} y={[0.05, 0.5]} logX forma={0.32} min={180} assi="bordo" etX="\lambda" etY="\text{RMSE}" nome="Errore di training e di test al variare di lambda" tocca={(x) => setK(Math.max(-9, Math.min(3, Math.round(Math.log10(x) * 2) / 2)))}>
          <Curva pts={serie.map((s): [number, number] => [s[0], s[1]])} colore="var(--serie-1)" />
          <Curva pts={serie.map((s): [number, number] => [s[0], s[2]])} colore="var(--serie-3)" />
          <Punto x={l} y={a} r={7} colore="var(--serie-1)" />
          <Punto x={l} y={b} r={7} colore="var(--serie-3)" />
        </Piano>
        <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-(--serie-1)" /> training, {num(a, 3)}</span>
          <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-(--serie-3)" /> test, {num(b, 3)}</span>
        </p>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- R quadro come confronto fra aree */
export function ErreQuadro() {
  const X = [1, 2.4, 3.8, 5.2, 6.6]
  const [y, setY] = useState([1.6, 2.4, 4.6, 4.8, 6.4])
  const [quali, setQuali] = useState<'sse' | 'sst'>('sse')
  const c = minimi(potenze(X, 1), y)!
  const f = (x: number) => c[0] + c[1] * x
  const m = media(y)
  const SSE = X.reduce((s, x, i) => s + (y[i] - f(x)) ** 2, 0)
  const SST = y.reduce((s, v) => s + (v - m) ** 2, 0)
  return (
    <Fig title="Quanto fa meglio della media" hint="Confronta i quadrati rispetto alla retta con quelli rispetto alla media. Sposta i punti per rovinare il modello." say={`$R^2 = 1 - \\dfrac{SSE}{SST} = 1 - \\dfrac{${numTex(SSE, 2)}}{${numTex(SST, 2)}} = ${numTex(1 - SSE / SST, 3)}$, e la $RMSE$ vale $${numTex(Math.sqrt(SSE / 5), 2)}$, nella stessa unità di $y$.`}>
      <Pick label="Quadrati da mostrare" value={quali} onChange={setQuali} options={[{ id: 'sse', label: 'Rispetto alla retta, SSE' }, { id: 'sst', label: 'Rispetto alla media, SST' }]} />
      <div className="mt-3">
        <Piano x={[0, 8]} y={[0, 8]} uguali forma={0.7} nome="Cinque punti con i quadrati dei residui">
          {X.map((x, i) => <Quadrato key={x} x={x} y={y[i]} z={quali === 'sse' ? f(x) : m} colore={quali === 'sse' ? 'var(--serie-2)' : 'var(--serie-3)'} />)}
          <Tratto da={[-10, m]} a={[20, m]} colore="var(--serie-3)" spesso={quali === 'sst' ? 3 : 1.6} tratti={quali === 'sst' ? undefined : '6 6'} />
          <Curva f={f} colore="var(--serie-2)" spesso={quali === 'sse' ? 3 : 1.6} />
          <Nota x={0.3} y={m} lato="destra" dy={-14}>{'\\bar y'}</Nota>
          {X.map((x, i) => <Maniglia key={x} x={x} y={y[i]} asse="y" r={7} colore="var(--color-ink)" nome={`Dato ${i + 1}`} su={(_, v) => setY(y.map((t, j) => (j === i ? v : t)))} limiti={{ y: [0.3, 7.7] }} />)}
        </Piano>
      </div>
    </Fig>
  )
}
