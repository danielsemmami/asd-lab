import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { eulero, euleroImplicito, type F2t } from '../num/ode'

/** Campo delle pendenze: un trattino per ogni punto della griglia. */
export function Campo({ f, x, y, nx = 17, ny = 11 }: { f: F2t; x: [number, number]; y: [number, number]; nx?: number; ny?: number }) {
  const [dx, dy] = [(x[1] - x[0]) / nx, (y[1] - y[0]) / ny]
  const s: { a: [number, number]; b: [number, number] }[] = []
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const [t, u] = [x[0] + (i + 0.5) * dx, y[0] + (j + 0.5) * dy]
      const m = f(t, u)
      const l = Math.hypot(1 / dx, m / dy)
      const [q, w] = [0.34 / l, (0.34 * m) / l]
      s.push({ a: [t - q, u - w], b: [t + q, u + w] })
    }
  return <>{s.map((k, i) => <Tratto key={i} da={k.a} a={k.b} colore="var(--color-lead)" spesso={1.4} opaca={0.55} />)}</>
}
export const ODE: { id: string; tex: string; f: F2t; y: (t: number, y0: number) => number; x: [number, number]; r: [number, number]; y0: number }[] = [
  { id: 'dec', tex: "y' = -2y", f: (_, y) => -2 * y, y: (t, c) => c * Math.exp(-2 * t), x: [0, 3], r: [-0.8, 2.2], y0: 1.8 },
  { id: 'tmy', tex: "y' = t - y", f: (t, y) => t - y, y: (t, c) => t - 1 + (c + 1) * Math.exp(-t), x: [0, 4], r: [-1.2, 3.4], y0: 1 },
  { id: 'log', tex: "y' = 1.5\\,y\\,(1 - y/3)", f: (_, y) => 1.5 * y * (1 - y / 3), y: (t, c) => (3 * c) / (c + (3 - c) * Math.exp(-1.5 * t)), x: [0, 5], r: [0, 4.2], y0: 0.3 },
  { id: 'cos', tex: "y' = 2\\cos(2t)", f: (t) => 2 * Math.cos(2 * t), y: (t, c) => c + Math.sin(2 * t), x: [0, 5], r: [-1.6, 2.6], y0: 0.4 },
]

/* ------------------------------------------------- un passo alla volta lungo la tangente */
export function EuleroPassi() {
  const [id, setId] = useState('tmy')
  const s = ODE.find((x) => x.id === id)!
  const [N, setN] = useState(6)
  const [y0, setY0] = useState(s.y0)
  const h = (s.x[1] - s.x[0]) / N
  const pts = eulero(s.f, 0, y0, h, N)
  const err = Math.max(...pts.map(([t, y]) => Math.abs(y - s.y(t, y0))))
  return (
    <Fig title="Avanti lungo la tangente" hint="I trattini mostrano la pendenza in ogni punto. A ogni passo si va dritti in quella direzione. Trascina il punto di partenza e cambia il numero di passi." say={`$h = ${numTex(h, 3)}$, errore massimo $${numTex(err, 3)}$. ${N <= 4 ? 'Con passi così lunghi si esce subito di strada.' : N > 24 ? 'Le due curve quasi si sovrappongono.' : 'Raddoppia i passi e guarda se l’errore si dimezza.'}`}>
      <Pick label="Equazione" value={id} onChange={(v) => { setId(v); setY0(ODE.find((x) => x.id === v)!.y0) }} options={ODE.map((x) => ({ id: x.id, label: `$${x.tex}$` }))} />
      <div className="mt-3">
        <Piano x={[s.x[0] - 0.1, s.x[1]]} y={s.r} forma={0.56} etX="t" griglia={false} nome="Campo delle pendenze, soluzione esatta e punti calcolati con il metodo di Eulero">
          <Campo f={s.f} x={s.x} y={s.r} />
          <Curva f={(t) => s.y(t, y0)} da={0} colore="var(--serie-1)" spesso={3} />
          <Curva pts={pts} colore="var(--serie-2)" spesso={2.6} />
          {pts.map(([t, y], k) => <Punto key={k} x={t} y={y} r={k === 0 ? 6 : 4.5} colore="var(--serie-2)" />)}
          <Maniglia x={0} y={y0} asse="y" nome="Valore iniziale" su={(_, v) => setY0(v)} limiti={{ y: [s.r[0] + 0.1, s.r[1] - 0.1] }} />
        </Piano>
        <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          <span className="flex items-center gap-2"><i className="h-[3px] w-6 bg-(--serie-1)" /> soluzione esatta</span>
          <span className="flex items-center gap-2"><i className="h-[3px] w-6 bg-(--serie-2)" /> Eulero</span>
        </p>
      </div>
      <div className="mt-2 max-w-md"><Slide label="numero di passi" value={N} min={2} max={60} onChange={setN} /></div>
    </Fig>
  )
}

/* ------------------------------------------------- stabilità */
export function Stabilita() {
  const [lam, setLam] = useState(-10)
  const [h, setH] = useState(0.25)
  const [met, setMet] = useState<'e' | 'i'>('e')
  const f: F2t = (_, y) => lam * y
  const T = 2
  const n = Math.min(400, Math.floor(T / h + 1e-9))
  const pts = met === 'e' ? eulero(f, 0, 1, h, n) : euleroImplicito(f, 0, 1, h, n)
  const q = met === 'e' ? 1 + h * lam : 1 / (1 - h * lam)
  const top = Math.min(8, Math.max(1.3, ...pts.map((p) => Math.abs(p[1]))) * 1.1)
  const zona: 'cresce' | 'limite' | 'oscilla' | 'scende' = Math.abs(q) > 1.0001 ? 'cresce' : Math.abs(q) > 0.9999 ? 'limite' : q < 0 ? 'oscilla' : 'scende'
  return (
    <Fig title="Quando la soluzione impazzisce" hint="La soluzione vera di $y' = \lambda y$ con $\lambda < 0$ va a zero. Quella calcolata si moltiplica ogni volta per lo stesso fattore." say={`${met === 'e' ? `$1 + h\\lambda = ${numTex(q, 2)}$` : `$\\dfrac{1}{1 - h\\lambda} = ${numTex(q, 2)}$`}. ${zona === 'cresce' ? 'In modulo più di 1, quindi oscilla e cresce senza limite.' : zona === 'limite' ? 'Esattamente 1 in modulo. Oscilla per sempre senza calare.' : zona === 'oscilla' ? 'Cambia segno a ogni passo ma si spegne.' : 'Scende verso zero, come deve.'}`}>
      <Pick label="Metodo" value={met} onChange={setMet} options={[{ id: 'e', label: 'Eulero esplicito' }, { id: 'i', label: 'Eulero implicito' }]} />
      <div className="mt-3">
        <Piano x={[0, T]} y={[-top, top]} forma={0.46} etX="t" nome="Soluzione esatta che decade e soluzione numerica">
          <Curva f={(t) => Math.exp(lam * t)} da={0} a={T} colore="var(--serie-1)" spesso={3} />
          <Curva pts={pts} colore="var(--serie-2)" spesso={2.4} />
          {pts.length < 45 && pts.map(([t, y], k) => <Punto key={k} x={t} y={y} r={4.5} colore="var(--serie-2)" />)}
        </Piano>
      </div>
      <div className="mt-1">
        <Piano x={[-2.6, 2.6]} y={[-1, 1]} forma={0.16} min={92} max={100} tacche="x" griglia={false} assi="no" nome="Il fattore di amplificazione rispetto all'intervallo da meno uno a uno">
          <Tratto da={[-1, 0]} a={[1, 0]} colore="var(--serie-5)" spesso={14} opaca={0.35} />
          <Tratto da={[-4, 0]} a={[4, 0]} colore="var(--color-edge)" spesso={1.5} />
          <Punto x={Math.max(-2.5, Math.min(2.5, q))} y={0} r={9} colore={Math.abs(q) < 1 ? 'var(--serie-5)' : 'var(--serie-2)'} />
          <Nota x={0} y={0.05} lato="su" tex={false}>zona stabile</Nota>
        </Piano>
      </div>
      <div className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <Slide label="$\lambda$" value={lam} min={-20} max={-1} onChange={setLam} show={String(lam)} />
        <Slide label="passo $h$" value={h} min={0.01} max={0.5} step={0.01} onChange={setH} show={h.toFixed(2)} />
      </div>
      <p className="mt-3 text-[16px]"><M>{met === 'e' ? `h < \\dfrac{2}{|\\lambda|} = ${numTex(2 / Math.abs(lam), 3)}` : '\\left|\\dfrac{1}{1 - h\\lambda}\\right| < 1 \\text{ per ogni } h > 0'}</M></p>
    </Fig>
  )
}

/* ------------------------------------------------- ordine uno */
export function OrdineUno() {
  const [k, setK] = useState(0)
  const righe = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const N = 5 * 2 ** i
    const h = 2 / N
    const p = eulero((_, y) => -2 * y, 0, 1, h, N)
    return { N, h, e: Math.max(...p.map(([t, y]) => Math.abs(y - Math.exp(-2 * t)))) }
  }), [])
  const viste = righe.slice(0, k + 1)
  const r = k ? righe[k - 1].e / righe[k].e : 0
  return (
    <Fig title="Dimezza il passo, dimezza l’errore" hint="Il problema è $y' = -2y$ su $[0, 2]$. Ogni volta i passi raddoppiano." say={k === 0 ? `Con $h = 0.4$ l’errore massimo è $${numTex(righe[0].e, 3)}$.` : `Da $h = ${numTex(righe[k - 1].h, 4)}$ a $h = ${numTex(righe[k].h, 4)}$ l’errore si divide per $${numTex(r, 2)}$, quindi l’ordine stimato è $\\log_2 ${numTex(r, 2)} = ${numTex(Math.log2(r), 2)}$.`}>
      <div className="grid items-center gap-5 md:grid-cols-[1.3fr_1fr]">
        <Piano x={[0.002, 0.6]} y={[0.0008, 0.6]} logX logY forma={0.62} max={340} assi="bordo" etX="h" etY="E_h" nome="Errore di Eulero al variare del passo in scala logaritmica">
          <Curva pts={[[0.002, 0.0008], [0.6, 0.24]]} colore="var(--color-lead)" spesso={1.8} tratti="6 6" />
          <Curva pts={viste.map((v): [number, number] => [v.h, v.e])} colore="var(--serie-2)" spesso={2.6} />
          {viste.map((v, i) => <Punto key={i} x={v.h} y={v.e} r={i === k ? 8 : 5} colore="var(--serie-2)" />)}
          <Nota x={0.02} y={0.006} lato="giu" tex={false} dy={10}>pendenza 1</Nota>
        </Piano>
        <table className="text-[15.5px] tabular-nums">
          <thead><tr className="text-left text-lead"><th className="font-medium">passi</th><th className="font-medium"><M>h</M></th><th className="font-medium">errore</th></tr></thead>
          <tbody>{viste.map((v, i) => <tr key={v.N} className={i === k ? 'font-bold' : ''}><td className="py-0.5 pr-5">{v.N}</td><td className="pr-5">{num(v.h, 4)}</td><td>{num(v.e, 4)}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" disabled={k >= righe.length - 1} onClick={() => setK(k + 1)} className="btn btn-ink">Dimezza il passo</button>
        <button type="button" onClick={() => setK(0)} className="btn">Da capo</button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- un sistema, la molla */
export function Molla() {
  const [h, setH] = useState(0.05)
  const [g, setG] = useState(0)
  const w = 2
  const T = 10
  const n = Math.round(T / h)
  const s = useMemo(() => {
    const out: [number, number, number][] = [[0, 1, 0]]
    for (let k = 0; k < n; k++) { const [t, x, v] = out[k]; out.push([t + h, x + h * v, v + h * (-w * w * x - g * v)]) }
    return out
  }, [h, g, n])
  const esatta = (t: number) => { const b = g / 2; const o = Math.sqrt(Math.max(1e-9, w * w - b * b)); return Math.exp(-b * t) * (Math.cos(o * t) + (b / o) * Math.sin(o * t)) }
  const amp = Math.max(...s.filter((q) => q[0] > T - 3.3).map((q) => Math.abs(q[1])))
  const R = Math.min(4, Math.max(1.2, ...s.map((q) => Math.max(Math.abs(q[1]), Math.abs(q[2]) / 2))) * 1.08)
  return (
    <Fig title="Una molla con Eulero" hint="Posizione e velocità formano un sistema di due equazioni. A destra c’è lo stesso moto nel piano posizione e velocità." say={`${g === 0 ? 'Senza attrito l’ampiezza vera resta 1' : 'Con l’attrito l’oscillazione vera si spegne'}, quella calcolata alla fine vale $${numTex(amp, 2)}$. ${g === 0 && amp > 1.05 ? 'Eulero aggiunge energia che non esiste, e la spirale si allarga.' : g > 0 && amp > 0.5 ? 'Il passo è troppo lungo per questa molla.' : ''}`}>
      <div className="grid gap-4 md:grid-cols-[1.6fr_1fr]">
        <Piano x={[0, T]} y={[-R, R]} forma={0.56} etX="t" etY="x" nome="Posizione della molla nel tempo">
          <Curva f={esatta} da={0} a={T} colore="var(--serie-1)" spesso={2.4} />
          <Curva pts={s.map((q): [number, number] => [q[0], q[1]])} colore="var(--serie-2)" spesso={2.4} />
        </Piano>
        <Piano x={[-R, R]} y={[-R * 2, R * 2]} forma={0.95} max={320} etX="x" etY="v" nome="Traiettoria nel piano posizione e velocità">
          <Curva pts={Array.from({ length: 200 }, (_, k): [number, number] => { const t = (k / 199) * T; return [esatta(t), (esatta(t + 1e-4) - esatta(t)) / 1e-4] })} colore="var(--serie-1)" spesso={2} />
          <Curva pts={s.map((q): [number, number] => [q[1], q[2]])} colore="var(--serie-2)" spesso={2} />
        </Piano>
      </div>
      <div className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <Slide label="passo $h$" value={h} min={0.005} max={0.2} step={0.005} onChange={setH} show={h.toFixed(3)} />
        <Slide label="attrito $\gamma$" value={g} min={0} max={2} step={0.1} onChange={setG} show={g.toFixed(1)} />
      </div>
    </Fig>
  )
}
