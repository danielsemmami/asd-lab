import { RotateCcw, StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'

/* ------------------------------------------------- bisezione, scegli tu la metà */
const BIS = [
  { id: 'a', tex: 'x^2 - 2', f: (x: number) => x * x - 2, a: 1, b: 2, y: [-1.6, 2.4] as [number, number] },
  { id: 'b', tex: '\\cos x - x', f: (x: number) => Math.cos(x) - x, a: 0, b: 1.6, y: [-1.9, 1.4] as [number, number] },
  { id: 'c', tex: 'x^3 - 2x - 1', f: (x: number) => x ** 3 - 2 * x - 1, a: 1, b: 2, y: [-2.6, 3.4] as [number, number] },
]
export function Bisezione() {
  const [q, setQ] = useState('a')
  const s = BIS.find((x) => x.id === q)!
  const [iv, setIv] = useState<[number, number][]>([[1, 2]])
  const [msg, setMsg] = useState('')
  const [a, b] = iv[iv.length - 1]
  const c = (a + b) / 2
  const k = iv.length
  const scegli = (lato: 'sx' | 'dx') => {
    const giusto = s.f(a) * s.f(c) < 0 ? 'sx' : 'dx'
    if (lato !== giusto) return setMsg(`Guarda i segni agli estremi di quella metà. Sono uguali, quindi non c’è nessuna garanzia che lo zero sia lì.`)
    setMsg('')
    setIv([...iv, giusto === 'sx' ? [a, c] : [c, b]])
  }
  const cambia = (v: string) => { const n = BIS.find((x) => x.id === v)!; setQ(v); setIv([[n.a, n.b]]); setMsg('') }
  const pad = (s.b - s.a) * 0.12
  return (
    <Fig title="Quale metà tieni?" hint="Il punto medio taglia l’intervallo in due. Scegli la metà in cui la funzione cambia segno." say={msg || `Passo ${k}, $c_{${k}} = ${numTex(c, 6)}$ e $f(c_{${k}}) = ${numTex(s.f(c), 4)}$. L’errore è al più $(b-a)/2^{${k}} = ${numTex((s.b - s.a) / 2 ** k, 6)}$.`}>
      <Pick label="Funzione" value={q} onChange={cambia} options={BIS.map((x) => ({ id: x.id, label: `$${x.tex}$` }))} />
      <div className="mt-3">
        <Piano x={[s.a - pad, s.b + pad]} y={s.y} forma={0.5} nome="Grafico della funzione con gli intervalli della bisezione">
          {iv.slice(-7).map(([p, r], i, t) => <Tratto key={i} da={[p, s.y[0] + (0.06 + 0.045 * (t.length - 1 - i)) * (s.y[1] - s.y[0])]} a={[r, s.y[0] + (0.06 + 0.045 * (t.length - 1 - i)) * (s.y[1] - s.y[0])]} colore={i === t.length - 1 ? 'var(--color-segno)' : 'var(--serie-1)'} spesso={6} opaca={i === t.length - 1 ? 1 : 0.35} />)}
          {[a, b].map((x) => <Tratto key={x} da={[x, 0]} a={[x, s.f(x)]} colore="var(--serie-1)" spesso={1.8} tratti="4 4" />)}
          <Curva f={s.f} colore="var(--color-ink)" />
          {[a, b].map((x) => <Punto key={x} x={x} y={s.f(x)} r={6} colore={s.f(x) > 0 ? 'var(--serie-2)' : 'var(--serie-1)'} />)}
          <Punto x={c} y={s.f(c)} r={7} colore="var(--color-yellow)" bordo="var(--color-ink)" />
          <Nota x={c} y={s.f(c)} lato="su">{`c_{${k}}`}</Nota>
        </Piano>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => scegli('sx')} disabled={k > 20} className="btn btn-ink">Tieni la sinistra</button>
        <button type="button" onClick={() => scegli('dx')} disabled={k > 20} className="btn btn-ink">Tieni la destra</button>
        <button type="button" onClick={() => cambia(q)} className="btn"><RotateCcw size={16} /> Da capo</button>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="text-[15.5px] tabular-nums">
          <thead><tr className="text-left text-lead">{['k', 'a_k', 'b_k', 'c_k', 'f(c_k)'].map((h) => <th key={h} className="pr-6 font-medium"><M>{h}</M></th>)}</tr></thead>
          <tbody>
            {iv.slice(-5).map(([p, r], i, t) => { const n = iv.length - t.length + i + 1; const m = (p + r) / 2; return <tr key={n} className={n === k ? 'font-bold' : ''}><td className="pr-6">{n}</td><td className="pr-6">{num(p, 5)}</td><td className="pr-6">{num(r, 5)}</td><td className="pr-6">{num(m, 5)}</td><td>{num(s.f(m), 4)}</td></tr> })}
          </tbody>
        </table>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- scala e ragnatela */
export const GI = [
  { id: 'cos', tex: '\\cos x', g: Math.cos, dg: (x: number) => -Math.sin(x), x: [0, 1.5] as [number, number], x0: 0.15, fisso: 0.7390851332151607 },
  { id: 'scala', tex: '0.5x + 0.6', g: (x: number) => 0.5 * x + 0.6, dg: () => 0.5, x: [0, 2] as [number, number], x0: 0.1, fisso: 1.2 },
  { id: 'via', tex: '1.4x - 0.4', g: (x: number) => 1.4 * x - 0.4, dg: () => 1.4, x: [0, 3] as [number, number], x0: 1.12, fisso: 1 },
  { id: 'osc', tex: '2.3 - 1.3x', g: (x: number) => 2.3 - 1.3 * x, dg: () => -1.3, x: [0, 2] as [number, number], x0: 0.92, fisso: 1 },
  { id: 'new', tex: '\\tfrac12\\left(x + \\tfrac2x\\right)', g: (x: number) => (x + 2 / x) / 2, dg: (x: number) => 0.5 - 1 / (x * x), x: [0.4, 3] as [number, number], x0: 0.6, fisso: Math.SQRT2 },
]
export function PuntoFisso() {
  const [q, setQ] = useState('cos')
  const s = GI.find((x) => x.id === q)!
  const [x0, setX0] = useState(s.x0)
  const [n, setN] = useState(1)
  const xs = [x0]
  for (let k = 0; k < n && Math.abs(xs[k]) < 1e3; k++) xs.push(s.g(xs[k]))
  const pts: [number, number][] = [[x0, s.x[0]]]
  xs.slice(0, -1).forEach((x, k) => pts.push([x, xs[k + 1]], [xs[k + 1], xs[k + 1]]))
  const d = s.dg(s.fisso)
  const fuori = Math.abs(xs[xs.length - 1]) > 40
  return (
    <Fig title="Su alla curva, di lato alla bisettrice" hint="Trascina $x_0$ e aggiungi passi. In verticale si calcola $g$, in orizzontale il risultato diventa il nuovo dato." say={fuori ? 'Gli iterati scappano via. Vicino al punto fisso $|g\'| > 1$.' : `$x_{${xs.length - 1}} = ${numTex(xs[xs.length - 1], 6)}$. ${Math.abs(d) < 1e-6 ? 'Qui $g\'(x^*) = 0$ e la convergenza è velocissima.' : Math.abs(d) < 1 ? `Vicino al punto fisso $g' \\approx ${numTex(d, 2)}$, quindi ${d > 0 ? 'si sale a scala, sempre dallo stesso lato' : 'si gira a spirale, una volta di qua e una di là'}.` : `$g' = ${numTex(d, 2)}$, in modulo più di 1. A ogni passo ci si allontana.`}`}>
      <Pick label="Funzione g" value={q} onChange={(v) => { setQ(v); setN(1); setX0(GI.find((x) => x.id === v)!.x0) }} options={GI.map((x) => ({ id: x.id, label: `$${x.tex}$` }))} />
      <div className="mt-3">
        <Piano x={s.x} y={s.x} forma={0.78} max={460} assi="bordo" etX="x" nome="La curva g, la bisettrice e i passi del metodo del punto fisso">
          <Curva pts={[[s.x[0] - 9, s.x[0] - 9], [s.x[1] + 9, s.x[1] + 9]]} colore="var(--color-lead)" spesso={2} tratti="7 5" />
          <Curva f={s.g} colore="var(--serie-1)" spesso={3.2} />
          <Curva pts={pts} colore="var(--serie-2)" spesso={2.4} />
          {xs.slice(0, 5).map((x, k) => <Punto key={k} x={x} y={s.x[0]} r={5} colore="var(--serie-2)" />)}
          <Punto x={s.fisso} y={s.fisso} r={7} colore="var(--color-yellow)" bordo="var(--color-ink)" />
          <Maniglia x={x0} y={s.x[0] + (s.x[1] - s.x[0]) * 0.012} asse="x" nome="Punto iniziale" su={(x) => setX0(Math.max(s.x[0] + 0.02, Math.min(s.x[1] - 0.02, x)))} passo={0.02} />
          <Nota x={s.x[0] + (s.x[1] - s.x[0]) * 0.93} y={s.x[0] + (s.x[1] - s.x[0]) * 0.93} lato="sinistra">{'y = x'}</Nota>
        </Piano>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <button type="button" onClick={() => setN(Math.min(40, n + 1))} className="btn btn-ink"><StepForward size={17} /> Un altro passo</button>
        <div className="max-w-sm flex-1"><Slide label="passi" value={n} min={0} max={40} onChange={setN} /></div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- tangente dopo tangente */
export const FN = [
  { id: 'a', tex: 'x^2 - 2', f: (x: number) => x * x - 2, d: (x: number) => 2 * x, x: [-2.6, 2.8] as [number, number], y: [-3, 5] as [number, number], x0: 2.3 },
  { id: 'b', tex: 'x^3 - 2', f: (x: number) => x ** 3 - 2, d: (x: number) => 3 * x * x, x: [-2, 2.4] as [number, number], y: [-5, 6] as [number, number], x0: 0.5 },
  { id: 'c', tex: '\\arctan x', f: Math.atan, d: (x: number) => 1 / (1 + x * x), x: [-6, 6] as [number, number], y: [-2, 2] as [number, number], x0: 1.2 },
  { id: 'd', tex: '(x-1)^2', f: (x: number) => (x - 1) ** 2, d: (x: number) => 2 * (x - 1), x: [-1, 3.4] as [number, number], y: [-1, 4] as [number, number], x0: 3 },
]
const ZERI: Record<string, number> = { a: Math.SQRT2, b: Math.cbrt(2), c: 0, d: 1 }
export function Newton() {
  const [q, setQ] = useState('a')
  const s = FN.find((x) => x.id === q)!
  const [x0, setX0] = useState(s.x0)
  const [n, setN] = useState(1)
  const xs = [x0]
  let rotto = false
  for (let k = 0; k < n; k++) {
    const d = s.d(xs[k])
    if (Math.abs(d) < 1e-7) { rotto = Math.abs(s.f(xs[k])) > 1e-9; break }
    const y = xs[k] - s.f(xs[k]) / d
    xs.push(y)
    if (Math.abs(y) > 1e4) break
  }
  const ult = xs[xs.length - 1]
  const z = q === 'a' && ult < 0 ? -Math.SQRT2 : ZERI[q]
  const via = Math.abs(ult) > 1e3
  return (
    <Fig title="Segui la tangente" hint="Al posto della funzione si usa la sua tangente, e si va dove incontra l’asse. Trascina $x_0$ e cerca un punto da cui non funziona." say={rotto ? 'La tangente è orizzontale e non incontra mai l’asse. Il passo è impossibile.' : via ? 'Gli iterati scappano. Sei partito troppo lontano dalla radice, la convergenza di Newton è solo locale.' : `$x_{${xs.length - 1}} = ${numTex(ult, 9)}$, errore $${numTex(Math.abs(ult - z), 2)}$. ${q === 'd' ? 'La radice è doppia, quindi l’errore si dimezza soltanto.' : 'Quando sei vicino le cifre giuste raddoppiano a ogni passo.'}`}>
      <Pick label="Funzione" value={q} onChange={(v) => { setQ(v); setN(1); setX0(FN.find((x) => x.id === v)!.x0) }} options={FN.map((x) => ({ id: x.id, label: `$${x.tex}$` }))} />
      <div className="mt-3">
        <Piano x={s.x} y={s.y} forma={0.58} nome="Grafico della funzione con le tangenti del metodo di Newton">
          {xs.slice(0, -1).map((x, k) => { const m = s.d(x); const g = (t: number) => s.f(x) + m * (t - x); return <g key={k} opacity={k < xs.length - 4 ? 0.25 : 1}><Tratto da={[x, 0]} a={[x, s.f(x)]} colore="var(--color-lead)" spesso={1.4} tratti="4 4" /><Tratto da={[x, s.f(x)]} a={[xs[k + 1], g(xs[k + 1])]} colore="var(--serie-2)" spesso={2.4} /><Punto x={x} y={s.f(x)} r={4.5} colore="var(--serie-2)" nelGruppo /></g> })}
          {rotto && <Tratto da={[ult - 9, s.f(ult)]} a={[ult + 9, s.f(ult)]} colore="var(--serie-2)" spesso={2.4} />}
          <Curva f={s.f} colore="var(--color-ink)" spesso={3} />
          {xs.slice(1).map((x, k) => <Punto key={k} x={x} y={0} r={k === xs.length - 2 ? 7 : 4} colore={k === xs.length - 2 ? 'var(--color-yellow)' : 'var(--serie-2)'} bordo="var(--color-ink)" />)}
          <Maniglia x={x0} y={0} asse="x" nome="Punto iniziale" passo={0.05} su={(x) => setX0(Math.max(s.x[0] + 0.05, Math.min(s.x[1] - 0.05, Math.abs(x) < 0.05 ? 0 : x)))} />
          <Nota x={x0} y={0} lato={s.f(x0) > 0 ? 'giu' : 'su'} dy={s.f(x0) > 0 ? 8 : -8}>{'x_0'}</Nota>
        </Piano>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <button type="button" onClick={() => setN(Math.min(10, n + 1))} className="btn btn-ink"><StepForward size={17} /> Un altro passo</button>
        <div className="max-w-sm flex-1"><Slide label="passi" value={n} min={0} max={10} onChange={setN} /></div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- chi arriva prima */
export function Convergenza() {
  const [k, setK] = useState(5)
  const z = Math.SQRT2
  const serie = useMemo(() => {
    const bis: [number, number][] = []
    let [a, b] = [1, 2]
    for (let i = 1; i <= 44; i++) { const c = (a + b) / 2; bis.push([i, Math.max(1e-16, Math.abs(c - z))]); if ((a * a - 2) * (c * c - 2) < 0) b = c; else a = c }
    const pf: [number, number][] = []
    let x = 1
    for (let i = 1; i <= 44; i++) { x = x - (x * x - 2) / 4; pf.push([i, Math.max(1e-16, Math.abs(x - z))]) }
    const nw: [number, number][] = []
    x = 1
    for (let i = 1; i <= 6; i++) { x = (x + 2 / x) / 2; nw.push([i, Math.max(1e-16, Math.abs(x - z))]) }
    return [bis, pf, nw]
  }, [z])
  const e = serie.map((s) => s[Math.min(s.length, k) - 1][1])
  const cif = (v: number) => Math.min(16, Math.max(0, Math.floor(-Math.log10(v))))
  return (
    <Fig title="Quante cifre giuste dopo k passi" hint="Tre metodi per $\sqrt2$, tutti partendo da 1. Muovi il numero di passi." say={`Dopo $${k}$ passi, cifre decimali giuste ${cif(e[0])} per la bisezione, ${cif(e[1])} per il punto fisso, ${cif(e[2])} per Newton. ${k >= 5 ? 'Newton ha già finito.' : ''}`}>
      <Piano x={[0.5, 44.5]} y={[1e-16, 10]} logY forma={0.5} assi="bordo" etX="k" etY="\text{errore}" nome="Errore dei tre metodi in scala logaritmica" tocca={(x) => setK(Math.max(1, Math.min(44, Math.round(x))))}>
        <Tratto da={[k, 1e-17]} a={[k, 100]} colore="var(--color-edge)" spesso={2} />
        {serie.map((s, i) => <Curva key={i} pts={s} colore={`var(--serie-${[1, 3, 2][i]})`} spesso={2.8} />)}
        {serie.map((s, i) => <Punto key={i} x={Math.min(k, s.length)} y={e[i]} r={6.5} colore={`var(--serie-${[1, 3, 2][i]})`} />)}
        <Nota x={33} y={1e-7} lato="su" tex={false}>bisezione</Nota>
        <Nota x={13} y={3e-12} lato="sinistra" tex={false} dx={-4}>punto fisso</Nota>
        <Nota x={5.4} y={1e-14} lato="destra" tex={false} dy={8}>Newton</Nota>
      </Piano>
      <div className="mt-2 max-w-md"><Slide label="passi, $k$" value={k} min={1} max={44} onChange={setK} /></div>
    </Fig>
  )
}
