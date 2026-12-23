import { Check, Dices, RotateCcw, StepForward, X as Croce } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { makeRng } from '../../../lib/rng'
import { Curva, Maniglia, Nota, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { Mappa } from '../componenti/Mappa'
import { autoSim } from '../num/matrici'
import { discesa, PAESAGGI, type F2 } from '../num/ottimo'

/* ------------------------------------------------- discesa sulla mappa */
export function DiscesaMappa() {
  const [id, setId] = useState('valle')
  const p = PAESAGGI.find((x) => x.id === id)!
  const [da, setDa] = useState(p.da)
  const [alfa, setAlfa] = useState(p.alfa)
  const pts = useMemo(() => discesa(p.g, da, alfa, 300, 1e-3), [p, da, alfa])
  const fine = pts[pts.length - 1]
  const g = Math.hypot(...p.g(...fine))
  const via = !Number.isFinite(g) || Math.hypot(...fine) > 50
  const top = p.L ? 2.2 / p.L : id === 'banana' ? 0.05 : 0.6
  return (
    <Fig title="Scendi seguendo il gradiente" hint="Tocca la mappa per scegliere da dove partire, poi cambia il passo. Dove è scuro la funzione è bassa." say={via ? `Con $\\alpha = ${numTex(alfa, 3)}$ i passi sono troppo lunghi e gli iterati scappano.` : g <= 1e-3 ? `Arrivato in ${pts.length - 1} passi a $(${numTex(fine[0], 2)},\\ ${numTex(fine[1], 2)})$, dove il gradiente è praticamente zero.` : `Dopo ${pts.length - 1} passi il gradiente vale ancora $${numTex(g, 3)}$. ${p.L && alfa > 1.9 / p.L ? 'Rimbalza fra le pareti della valle.' : 'Avanza molto piano.'}`}>
      <Pick label="Funzione" value={id} onChange={(v) => { const n = PAESAGGI.find((x) => x.id === v)!; setId(v); setDa(n.da); setAlfa(n.alfa) }} options={PAESAGGI.map((x) => ({ id: x.id, label: x.nome }))} />
      <div className="mt-3"><Mappa p={p} tracce={[{ pts, colore: 'var(--color-segno)' }]} da={da} su={(x, y) => setDa([x, y])} arrivi /></div>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
        <div className="max-w-md flex-1"><Slide label="passo $\alpha$" value={alfa} min={top / 100} max={top} step={top / 100} onChange={setAlfa} show={alfa.toFixed(3)} /></div>
        <p className="pb-1 text-[16px]"><M>{`f(x, y) = ${p.tex}`}</M></p>
      </div>
      {p.L && <p className="mt-2 text-[15.5px]">Per questa funzione il passo costante converge se <M>{`0 < \\alpha < 2/\\lambda_{\\max} = ${numTex(2 / p.L, 2)}`}</M>.</p>}
    </Fig>
  )
}

/* ------------------------------------------------- troppo corto, giusto, troppo lungo */
export function PassoGradiente() {
  const [alfa, setAlfa] = useState(0.1)
  const [x0, setX0] = useState(-2.6)
  const f = (x: number) => x * x
  const xs = [x0]
  for (let k = 0; k < 14 && Math.abs(xs[k]) < 60; k++) xs.push(xs[k] - alfa * 2 * xs[k])
  const q = 1 - 2 * alfa
  return (
    <Fig title="Lungo quanto, il passo?" hint="La funzione è $x^2$ e il minimo è in fondo. Cambia $\alpha$ e guarda come ci si arriva." say={`$x_{k+1} = x_k - 2\\alpha x_k = ${numTex(q, 2)}\\,x_k$. ${Math.abs(q) < 1e-9 ? 'Un passo solo e sei arrivato.' : Math.abs(q) > 1.001 ? 'In modulo più di 1, quindi a ogni passo ti allontani.' : Math.abs(q) > 0.999 ? 'Rimbalza fra due punti senza avvicinarsi mai.' : q < 0 ? 'Scavalchi il fondo ogni volta, ma ti avvicini.' : q > 0.85 ? 'Converge, ma pianissimo.' : 'Scendi sempre dallo stesso lato.'}`}>
      <Piano x={[-3.4, 3.4]} y={[-0.8, 9.5]} forma={0.54} nome="Parabola con i passi del metodo del gradiente">
        <Curva f={f} colore="var(--color-ink)" spesso={3} />
        <Curva pts={xs.map((x): [number, number] => [x, f(x)])} colore="var(--serie-2)" spesso={2} />
        {xs.map((x, k) => <Punto key={k} x={x} y={f(x)} r={k === 0 ? 7 : 5} colore="var(--serie-2)" />)}
        <Maniglia x={x0} y={f(x0)} asse="x" nome="Punto di partenza" su={(x) => setX0(Math.max(-3, Math.min(3, x)))} />
      </Piano>
      <div className="mt-3 max-w-md"><Slide label="passo $\alpha$" value={alfa} min={0.02} max={1.1} step={0.02} onChange={setAlfa} show={alfa.toFixed(2)} /></div>
    </Fig>
  )
}

/* ------------------------------------------------- la corda */
const CV = [
  { id: 'a', tex: 'x^2', f: (x: number) => x * x, y: [-1, 8], conv: true },
  { id: 'b', tex: '|x|', f: (x: number) => Math.abs(x), y: [-0.6, 3.4], conv: true },
  { id: 'c', tex: 'x^2 - 2\\cos 3x', f: (x: number) => x * x - 2 * Math.cos(3 * x), y: [-3, 9], conv: false },
  { id: 'd', tex: 'e^x', f: (x: number) => Math.exp(x), y: [-1.5, 13], conv: true },
  { id: 'e', tex: '\\sqrt{1 + |x|}', f: (x: number) => Math.sqrt(1 + Math.abs(x)), y: [0.7, 2.2], conv: false },
]
export function Corda() {
  const [id, setId] = useState('a')
  const [a, setA] = useState(-1.6)
  const [b, setB] = useState(1.9)
  const [t, setT] = useState(0.5)
  const s = CV.find((x) => x.id === id)!
  const m = t * a + (1 - t) * b
  const co = t * s.f(a) + (1 - t) * s.f(b)
  const sotto = s.f(m) <= co + 1e-9
  // il grafico supera la corda da qualche parte?
  const buca = Array.from({ length: 101 }, (_, k) => k / 100).some((u) => s.f(u * a + (1 - u) * b) > u * s.f(a) + (1 - u) * s.f(b) + 1e-6)
  return (
    <Fig title="Il grafico sta sotto la corda?" hint="Muovi i due estremi e il punto in mezzo. Una funzione è convessa se il grafico non supera mai la corda, qualunque corda." say={`$f(\\alpha x + (1-\\alpha)y) = ${numTex(s.f(m), 2)}$, sulla corda $${numTex(co, 2)}$. ${!sotto ? 'Il grafico è sopra, quindi la funzione non è convessa.' : buca ? 'Qui il grafico è sotto, ma in un altro punto di questa corda sta sopra. Non è convessa.' : s.conv ? 'Vale per ogni corda che provi, è convessa.' : 'Con questa corda va bene. Provane altre.'}`}>
      <Pick label="Funzione" value={id} onChange={setId} options={CV.map((x) => ({ id: x.id, label: `$${x.tex}$` }))} />
      <div className="mt-3">
        <Piano x={[-3, 3]} y={s.y as [number, number]} forma={0.56} nome="Grafico di una funzione con una corda">
          <Curva f={s.f} colore="var(--color-ink)" spesso={3.2} />
          <Tratto da={[a, s.f(a)]} a={[b, s.f(b)]} colore="var(--serie-2)" spesso={2.8} />
          <Tratto da={[m, s.f(m)]} a={[m, co]} colore={sotto ? 'var(--serie-5)' : 'var(--color-pink-deep)'} spesso={4} />
          <Punto x={m} y={s.f(m)} r={6} colore="var(--color-ink)" />
          <Punto x={m} y={co} r={6} colore="var(--serie-2)" />
          <Maniglia x={a} y={s.f(a)} asse="x" nome="Primo estremo della corda" su={(x) => setA(Math.max(-2.9, Math.min(2.9, x)))} colore="var(--serie-1)" />
          <Maniglia x={b} y={s.f(b)} asse="x" nome="Secondo estremo della corda" su={(x) => setB(Math.max(-2.9, Math.min(2.9, x)))} colore="var(--serie-1)" />
        </Piano>
      </div>
      <div className="mt-3 max-w-md"><Slide label="$\alpha$" value={t} min={0} max={1} step={0.01} onChange={setT} show={t.toFixed(2)} /></div>
    </Fig>
  )
}

/* ------------------------------------------------- che punto è */
type Tipo = 'minimo' | 'massimo' | 'sella' | 'boh'
interface Terreno { id: string; tex: string; f: F2; x: [number, number]; y: [number, number]; punti: { p: [number, number]; H: number[][]; tipo: Tipo; perche: string }[] }
const TERRENI: Terreno[] = [
  {
    id: 'cubo', tex: 'x^3 - 3x + y^2', f: (x, y) => x ** 3 - 3 * x + y * y, x: [-2.4, 2.4], y: [-1.6, 1.6],
    punti: [
      { p: [1, 0], H: [[6, 0], [0, 2]], tipo: 'minimo', perche: 'Tutti e due gli autovalori sono positivi.' },
      { p: [-1, 0], H: [[-6, 0], [0, 2]], tipo: 'sella', perche: 'Un autovalore positivo e uno negativo.' },
    ],
  },
  {
    id: 'cinque', tex: '(x^2 + y^2 - 1)^2 + (y^2 - 1)^2', f: (x, y) => (x * x + y * y - 1) ** 2 + (y * y - 1) ** 2, x: [-1.8, 1.8], y: [-1.25, 1.25],
    punti: [
      { p: [0, 0], H: [[-4, 0], [0, -8]], tipo: 'massimo', perche: 'Tutti e due gli autovalori sono negativi.' },
      { p: [1, 0], H: [[8, 0], [0, -4]], tipo: 'sella', perche: 'Autovalori di segno opposto.' },
      { p: [0, 1], H: [[0, 0], [0, 16]], tipo: 'boh', perche: 'Un autovalore è zero, quindi l’Hessiana non basta. Ragionando si vede che la funzione è una somma di quadrati e lì vale zero, quindi è un minimo globale.' },
    ],
  },
  {
    id: 'obliqua', tex: 'x^2 + 4xy + y^2', f: (x, y) => x * x + 4 * x * y + y * y, x: [-2.4, 2.4], y: [-1.6, 1.6],
    punti: [{ p: [0, 0], H: [[2, 4], [4, 2]], tipo: 'sella', perche: 'Sulla diagonale ci sono numeri positivi, eppure $\\det = 4 - 16 < 0$. Gli autovalori sono 6 e $-2$.' }],
  },
]
const TIPI: { id: Tipo; label: string }[] = [{ id: 'minimo', label: 'Minimo' }, { id: 'massimo', label: 'Massimo' }, { id: 'sella', label: 'Sella' }, { id: 'boh', label: 'L’Hessiana non basta' }]
export function Stazionari() {
  const [id, setId] = useState('cubo')
  const [i, setI] = useState(0)
  const [r, setR] = useState<Tipo | null>(null)
  const t = TERRENI.find((x) => x.id === id)!
  const q = t.punti[i]
  const val = autoSim(q.H).val.sort((a, b) => b - a)
  const ok = r === q.tipo
  return (
    <Fig title="Che punto è?" hint="Nei punti segnati il gradiente è zero. Toccane uno, guarda l’Hessiana e decidi." say={r === null ? `Nel punto $(${q.p.join(',\\ ')})$ gli autovalori dell’Hessiana sono $${val.map((v) => numTex(v, 2)).join('$ e $')}$.` : ok ? `Giusto. ${q.perche}` : `No. ${q.perche}`}>
      <Pick label="Funzione" value={id} onChange={(v) => { setId(v); setI(0); setR(null) }} options={TERRENI.map((x) => ({ id: x.id, label: `$${x.tex}$` }))} />
      <div className="mt-3 grid items-center gap-5 md:grid-cols-[1.5fr_1fr]">
        <Mappa p={{ f: t.f, x: t.x, y: t.y, minimi: [], nome: 'una funzione con punti stazionari' }} max={340}>
          {t.punti.map((s, k) => (
            <g key={k} role="button" tabIndex={0} aria-label={`Punto ${s.p.join(', ')}`} className="cursor-pointer outline-none focus-visible:opacity-70" onClick={() => { setI(k); setR(null) }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(k); setR(null) } }}>
              <Punto x={s.p[0]} y={s.p[1]} r={20} colore="transparent" bordo="transparent" />
              <Punto x={s.p[0]} y={s.p[1]} r={k === i ? 9 : 6} colore={k === i ? 'var(--color-yellow)' : '#fff'} bordo="var(--color-ink)" />
            </g>
          ))}
        </Mappa>
        <div className="flex flex-col gap-3">
          <div className="text-[18px]"><M>{`\\nabla^2 f = \\begin{pmatrix} ${q.H.map((a) => a.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`}</M></div>
          <div className="grid gap-2">
            {TIPI.map((o) => (
              <button key={o.id} type="button" onClick={() => setR(o.id)} aria-pressed={r === o.id} className={`flex min-h-11 items-center justify-between rounded-(--radius-tasto) border-[1.5px] px-4 text-left text-[16px] font-semibold ${r === o.id ? (ok ? 'border-(--color-green-deep) bg-(--t-verde)' : 'border-(--color-pink-deep) bg-(--t-rosa)') : 'border-line bg-white hover:bg-paper'}`}>
                {o.label}
                {r === o.id && (ok ? <Check size={18} /> : <Croce size={18} />)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- direzioni di discesa */
export function Direzioni() {
  const p = PAESAGGI[2]
  const x: [number, number] = [-1.1, 0.9]
  const g = p.g(...x)
  const ng = Math.hypot(...g)
  const [d, setD] = useState<[number, number]>([1, 0.35])
  const prod = d[0] * g[0] + d[1] * g[1]
  const L = 60
  // il semipiano che scende è quello opposto al gradiente
  const [u, v] = [[-g[1] / ng, g[0] / ng], [-g[0] / ng, -g[1] / ng]]
  const mezzo: [number, number][] = [[x[0] + u[0] * L, x[1] + u[1] * L], [x[0] - u[0] * L, x[1] - u[1] * L], [x[0] - u[0] * L + v[0] * L, x[1] - u[1] * L + v[1] * L], [x[0] + u[0] * L + v[0] * L, x[1] + u[1] * L + v[1] * L]]
  const zero = Math.abs(prod) < 0.12
  return (
    <Fig title="Da che parte si scende" hint="La freccia chiara è il gradiente. Gira la tua direzione $p$ e guarda il prodotto scalare." say={`$p^T\\nabla f = ${numTex(prod, 2)}$. ${zero ? 'Praticamente zero. Sei di traverso, e il segno non dice niente.' : prod < 0 ? 'È negativo, $p$ è una direzione di discesa.' : 'È positivo, di là si sale.'}`}>
      <Mappa p={p}>
        <Curva pts={mezzo} colore="none" riempi="rgba(255,255,255,0.42)" />
        <Tratto da={x} a={[x[0] + (g[0] / ng) * 1.1, x[1] + (g[1] / ng) * 1.1]} colore="#fff" spesso={4} freccia />
        <Nota x={x[0] + (g[0] / ng) * 1.1} y={x[1] + (g[1] / ng) * 1.1} lato="sinistra">{'\\nabla f'}</Nota>
        <Tratto da={x} a={[x[0] + d[0], x[1] + d[1]]} colore={zero ? 'var(--color-ink)' : prod < 0 ? 'var(--color-segno)' : 'var(--color-ink)'} spesso={4} freccia />
        <Punto x={x[0]} y={x[1]} r={6} colore="var(--color-ink)" />
        <Maniglia x={x[0] + d[0]} y={x[1] + d[1]} nome="Direzione p" su={(a, b) => { const [q, w] = [a - x[0], b - x[1]]; const l = Math.hypot(q, w) || 1; const k = Math.max(0.6, Math.min(1.5, l)) / l; setD([q * k, w * k]) }} />
      </Mappa>
      <p className="mt-3 text-[16px]">La zona schiarita contiene tutte le direzioni che formano un angolo ottuso con il gradiente.</p>
    </Fig>
  )
}

/* ------------------------------------------------- backtracking con Armijo */
export function Armijo() {
  const [c1, setC1] = useState(0.25)
  const [n, setN] = useState(0)
  // sezione di una funzione lungo la direzione dell'antigradiente
  const fi = (a: number) => 2.2 - 6 * a + 9.6 * a * a - 0.9 * Math.sin(5 * a)
  const d0 = -6 - 4.5
  const tetto = (a: number) => fi(0) + c1 * a * d0
  const prove = Array.from({ length: n + 1 }, (_, k) => 0.5 ** k)
  const a = prove[n]
  const ok = fi(a) <= tetto(a)
  return (
    <Fig title="Dimezza finché basta" hint="Si parte da $\alpha = 1$. Il passo è accettato quando la curva sta sotto la retta colorata." say={`$\\alpha = ${numTex(a, 4)}$, la funzione vale $${numTex(fi(a), 2)}$ e la retta $${numTex(tetto(a), 2)}$. ${ok ? 'La discesa è sufficiente, il passo è accettato.' : 'Non basta. Si dimezza ancora.'}`}>
      <Piano x={[-0.03, 1.08]} y={[-1.6, 7]} forma={0.54} etX="\alpha" nome="Valori della funzione lungo la direzione di discesa e retta di Armijo">
        <Curva f={fi} da={0} a={1.08} colore="var(--color-ink)" spesso={3.2} />
        <Curva f={tetto} da={0} a={1.08} colore="var(--serie-1)" spesso={2.6} />
        <Curva f={(t) => fi(0) + t * d0} da={0} a={0.5} colore="var(--color-lead)" spesso={1.8} tratti="6 5" />
        {prove.map((t, k) => <Tratto key={k} da={[t, fi(t)]} a={[t, tetto(t)]} colore={fi(t) <= tetto(t) ? 'var(--serie-5)' : 'var(--serie-2)'} spesso={2} tratti="4 4" />)}
        {prove.map((t, k) => <Punto key={k} x={t} y={fi(t)} r={k === n ? 8 : 5} colore={fi(t) <= tetto(t) ? 'var(--serie-5)' : 'var(--serie-2)'} />)}
        <Nota x={0.62} y={tetto(0.62)} lato="giu" dy={4} colore="var(--color-blue)">{'f(x_k) + c_1\\alpha\\,\\nabla f^Tp'}</Nota>
      </Piano>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <button type="button" disabled={ok || n > 7} onClick={() => setN(n + 1)} className="btn btn-ink"><StepForward size={17} /> Dimezza</button>
        <button type="button" onClick={() => setN(0)} className="btn"><RotateCcw size={16} /> Da capo</button>
        <div className="max-w-xs flex-1"><Slide label="$c_1$" value={c1} min={0.05} max={0.95} step={0.05} onChange={(v) => { setC1(v); setN(0) }} show={c1.toFixed(2)} /></div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- gradiente completo e stocastico */
export function Stocastico() {
  const [b, setB] = useState<number>(4)
  const [cala, setCala] = useState<'no' | 'si'>('no')
  const [seme, setSeme] = useState(3)
  const N = 48
  const dati = useMemo(() => { const r = makeRng(11); return Array.from({ length: N }, (): [number, number] => [1 + 1.7 * (r.next() + r.next() + r.next() - 1.5), 0.2 + 1.5 * (r.next() + r.next() + r.next() - 1.5)]) }, [])
  const [ma, mb] = [dati.reduce((s, d) => s + d[0], 0) / N, dati.reduce((s, d) => s + d[1], 0) / N]
  const p = useMemo(() => ({ f: (x: number, y: number) => 0.5 * (x - ma) ** 2 + 1.5 * (y - mb) ** 2, x: [-3, 3] as [number, number], y: [-2, 2] as [number, number], minimi: [[ma, mb]] as [number, number][], nome: 'una perdita media su 48 dati' }), [ma, mb])
  const pts = useMemo(() => {
    const r = makeRng(seme)
    const out: [number, number][] = [[-2.6, 1.6]]
    const epoche = 5
    let k = 0
    for (let e = 0; e < epoche; e++) {
      const ord = r.shuffle(dati.map((_, i) => i))
      for (let i = 0; i < N; i += b) {
        const lotto = ord.slice(i, i + b)
        const [x, y] = out[out.length - 1]
        const g = lotto.reduce((s, j) => [s[0] + (x - dati[j][0]), s[1] + 3 * (y - dati[j][1])], [0, 0]).map((v) => v / lotto.length)
        const a = cala === 'si' ? 0.28 / (1 + 0.09 * k) : 0.28
        out.push([x - a * g[0], y - a * g[1]])
        k++
      }
    }
    return out
  }, [b, cala, seme, dati])
  const err = Math.hypot(pts[pts.length - 1][0] - ma, pts[pts.length - 1][1] - mb)
  return (
    <Fig title="Il gradiente preso a campione" hint="Ogni passo guarda solo un gruppetto di dati. Cinque epoche in tutto, con 48 dati." say={`${pts.length - 1} aggiornamenti in 5 epoche, distanza finale dal minimo $${numTex(err, 3)}$. ${b === N ? 'Con tutti i dati la strada è liscia, ma i passi sono solo 5.' : cala === 'si' ? 'I passi si accorciano e le oscillazioni si smorzano.' : b === 1 ? 'Si avvicina in fretta e poi gira attorno al minimo.' : 'Gruppi più grandi, strada meno tremolante.'}`}>
      <Mappa p={p} tracce={[{ pts, colore: 'var(--color-segno)', spesso: 1.8, punti: pts.length < 70 }]} arrivi />
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Pick label="Dati per passo" value={b} onChange={setB} options={[{ id: 1, label: '1 dato' }, { id: 4, label: '4 dati' }, { id: 16, label: '16 dati' }, { id: N, label: 'Tutti' }]} />
        <Pick label="Passo" value={cala} onChange={setCala} options={[{ id: 'no', label: 'Passo costante' }, { id: 'si', label: 'Passo che cala' }]} />
        <button type="button" onClick={() => setSeme(seme + 1)} className="btn btn-sm"><Dices size={16} /> Rimescola</button>
      </div>
    </Fig>
  )
}
