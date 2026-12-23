import { StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { inline } from '../../../components/Md'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { frazione } from '../num/frazioni'
import { avanti, cond2, indietro, inversa, normaInf, risolvi, type Mat } from '../num/matrici'
import { tMat } from './c04'

/* ------------------------------------------------- due rette quasi parallele */
export function RetteParallele() {
  const [g, setG] = useState(6)
  const [db, setDb] = useState(0.15)
  // due rette che passano per (1, 1); la seconda è inclinata di g gradi rispetto alla prima
  const a = (25 * Math.PI) / 180
  const riga = (t: number) => [-Math.sin(t), Math.cos(t)]
  const A: Mat = [riga(a), riga(a + (g * Math.PI) / 180)]
  const b = A.map((r) => r[0] + r[1])
  const x = risolvi(A, [b[0], b[1] + db])!
  const K = cond2(A)
  const erb = Math.abs(db) / Math.hypot(...b)
  const erx = Math.hypot(x[0] - 1, x[1] - 1) / Math.SQRT2
  const retta = (r: number[], c: number): [[number, number], [number, number]] => {
    const n = [r[1], -r[0]]
    const p = [r[0] * c, r[1] * c]
    return [[p[0] - 40 * n[0], p[1] - 40 * n[1]], [p[0] + 40 * n[0], p[1] + 40 * n[1]]]
  }
  const [p0, p1] = retta(A[0], b[0])
  const [q0, q1] = retta(A[1], b[1])
  const [s0, s1] = retta(A[1], b[1] + db)
  return (
    <Fig title="Due rette che si somigliano troppo" hint="La soluzione del sistema è il punto in cui le rette si incrociano. Stringi l’angolo e sposta di poco la seconda retta." say={`$K_2(A) = ${numTex(K, 1)}$. L’errore relativo sul dato è $${numTex(erb * 100, 1)}\\%$, quello sulla soluzione $${numTex(erx * 100, 0)}\\%$, cioè ${erb > 0 ? `$${numTex(erx / erb, 1)}$ volte tanto` : 'niente'}. ${K > 15 ? 'Il problema è mal condizionato.' : K < 4 ? 'Il problema è ben condizionato.' : ''}`}>
      <Piano x={[-3, 5]} y={[-1.6, 3.6]} uguali forma={0.6} nome="Due rette e il loro punto di incontro, prima e dopo la perturbazione">
        <Tratto da={p0} a={p1} colore="var(--serie-1)" spesso={2.8} />
        <Tratto da={q0} a={q1} colore="var(--color-lead)" spesso={1.6} tratti="6 6" />
        <Tratto da={s0} a={s1} colore="var(--serie-2)" spesso={2.8} />
        <Tratto da={[1, 1]} a={[x[0], x[1]]} colore="var(--color-ink)" spesso={3.4} freccia />
        <Punto x={1} y={1} r={7} colore="var(--color-ink)" />
        <Punto x={x[0]} y={x[1]} r={7} colore="var(--color-yellow)" bordo="var(--color-ink)" />
        <Nota x={1} y={1} lato="su" tex={false}>soluzione vera</Nota>
      </Piano>
      <div className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <Slide label="angolo fra le rette" value={g} min={1} max={90} onChange={setG} show={`${g}°`} />
        <Slide label="errore sul termine noto, $\delta b$" value={db} min={-0.3} max={0.3} step={0.01} onChange={setDb} />
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- sostituzione riga per riga */
const SIST: { id: string; nome: string; su: boolean; T: Mat; b: number[] }[] = [
  { id: 'a', nome: 'In avanti', su: false, T: [[1, 0, 0], [2, 1, 0], [-1, -1, 1]], b: [5, -2, 9] },
  { id: 'b', nome: 'All’indietro', su: true, T: [[2, 1, 1], [0, -8, -2], [0, 0, 1]], b: [5, -12, 2] },
  { id: 'c', nome: 'Un altro in avanti', su: false, T: [[2, 0, 0], [1, 3, 0], [-1, 2, 1]], b: [4, 5, 3] },
]
export function Sostituzioni() {
  const [q, setQ] = useState('a')
  const [n, setN] = useState(0)
  const s = SIST.find((x) => x.id === q)!
  const x = s.su ? indietro(s.T, s.b) : avanti(s.T, s.b)
  const ordine = s.su ? [2, 1, 0] : [0, 1, 2]
  const note = (i: number) => ordine.indexOf(i) < n
  const ora = ordine[n]
  const conto = (i: number) => {
    const altri = s.T[i].map((v, j) => [v, j] as const).filter(([v, j]) => j !== i && v !== 0)
    return `x_{${i + 1}} = \\dfrac{${frazione(s.b[i])}${altri.map(([v, j]) => ` ${v > 0 ? '-' : '+'} ${Math.abs(v) === 1 ? '' : `${frazione(Math.abs(v))} \\cdot `}${x[j] < 0 ? `(${frazione(x[j])})` : frazione(x[j])}`).join('')}}{${frazione(s.T[i][i])}} = ${frazione(x[i])}`
  }
  return (
    <Fig title="Una incognita alla volta" hint="Ogni riga introduce una sola incognita nuova. Le altre le conosci già." say={n >= 3 ? `Risolto, $x = (${x.map((v) => frazione(v)).join(',\\, ')})^T$. In tutto servono circa $n^2/2$ moltiplicazioni.` : n === 0 ? `Si comincia dalla riga ${ora + 1}, che contiene solo $x_{${ora + 1}}$.` : `La riga ${ora + 1} contiene solo $x_{${ora + 1}}$ di nuovo. Prova a calcolarla prima di andare avanti.`}>
      <Pick label="Sistema" value={q} onChange={(v) => { setQ(v); setN(0) }} options={SIST.map((a) => ({ id: a.id, label: a.nome }))} />
      <div className="mt-4 flex flex-col gap-2">
        {s.T.map((r, i) => (
          <div key={i} className={`rounded-md border-[1.5px] px-3 py-2.5 text-[18px] transition-colors ${i === ora ? 'border-ink bg-yellow-soft' : note(i) ? 'border-line bg-(--t-verde)' : 'border-line bg-white'}`}>
            <M>{`${r.map((v, j) => (v === 0 ? '' : `${v < 0 ? '-' : j > 0 && r.slice(0, j).some((t) => t !== 0) ? '+' : ''} ${Math.abs(v) === 1 ? '' : Math.abs(v)}x_{${j + 1}}`)).join(' ')} = ${frazione(s.b[i])}`}</M>
            {note(i) && <p className="mt-1 text-[17px]"><M>{conto(i)}</M></p>}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" disabled={n >= 3} onClick={() => setN(n + 1)} className="btn btn-ink"><StepForward size={17} /> {n < 3 ? <span className="inline-flex gap-1.5">Calcola <M>{`x_{${ora + 1}}`}</M></span> : 'Finito'}</button>
        <button type="button" onClick={() => setN(0)} className="btn">Da capo</button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- la stima e il caso peggiore */
export function CasoPeggiore() {
  const A: Mat = [[2, 1], [1, 1]]
  const [d, setD] = useState<[number, number]>([0.03, 0])
  const inv = useMemo(() => inversa(A)!, []) // eslint-disable-line react-hooks/exhaustive-deps
  const K = normaInf(A) * normaInf(inv)
  const dx = [inv[0][0] * d[0] + inv[0][1] * d[1], inv[1][0] * d[0] + inv[1][1] * d[1]]
  const erb = Math.max(...d.map(Math.abs)) / 3
  const erx = Math.max(...dx.map(Math.abs))
  const amp = erb > 0 ? erx / erb : 0
  const q = 0.03
  return (
    <Fig title="Quanto si amplifica un errore dell’1%?" hint="Il quadrato contiene tutti gli errori $\delta b$ con norma infinito entro l’1% del dato. Cerca quello che fa più danni." say={`$\\delta x = A^{-1}\\delta b = (${numTex(dx[0], 3)},\\ ${numTex(dx[1], 3)})^T$. L’errore relativo passa dal $${numTex(erb * 100, 1)}\\%$ al $${numTex(erx * 100, 1)}\\%$, quindi si moltiplica per $${numTex(amp, 1)}$. ${amp > K - 0.05 ? `È il caso peggiore, e $K_\\infty(A) = ${numTex(K, 0)}$ lo aveva previsto.` : `Il limite è $K_\\infty(A) = ${numTex(K, 0)}$.`}`}>
      <p className="mb-2 text-[17px]"><M>{`A = ${tMat(A)}, \\quad b = (3, 2)^T, \\quad x = (1, 1)^T, \\quad A^{-1} = ${tMat(inv, 0)}`}</M></p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Piano x={[-0.05, 0.05]} y={[-0.05, 0.05]} uguali forma={0.8} min={230} max={300} assi="zero" nome="Errore sul termine noto">
            <Curva pts={[[-q, -q], [q, -q], [q, q], [-q, q], [-q, -q]]} colore="var(--serie-1)" riempi="var(--t-teal)" />
            <Tratto da={[0, 0]} a={d} freccia spesso={3} colore="var(--serie-1)" />
            <Maniglia x={d[0]} y={d[1]} passo={0.005} nome="Errore sul termine noto" su={(x, y) => { const m = (v: number) => (Math.abs(Math.abs(v) - q) < 0.004 ? Math.sign(v) * q : v); setD([Math.max(-q, Math.min(q, m(x))), Math.max(-q, Math.min(q, m(y)))]) }} />
          </Piano>
          <p className="text-center text-[15px]"><M>{'\\delta b'}</M></p>
        </div>
        <div>
          <Piano x={[-0.12, 0.12]} y={[-0.12, 0.12]} uguali forma={0.8} min={230} max={300} assi="zero" nome="Errore sulla soluzione">
            <Curva pts={[[-q, -q], [q, -q], [q, q], [-q, q], [-q, -q]].map(([x, y]): [number, number] => [inv[0][0] * x + inv[0][1] * y, inv[1][0] * x + inv[1][1] * y])} colore="var(--serie-2)" riempi="var(--t-rosa)" />
            <Tratto da={[0, 0]} a={[dx[0], dx[1]]} freccia spesso={3} colore="var(--serie-2)" />
          </Piano>
          <p className="text-center text-[15px]"><M>{'\\delta x = A^{-1}\\delta b'}</M></p>
        </div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- cifre che si perdono */
export function CifrePerse() {
  const [k, setK] = useState(3)
  const [t, setT] = useState(6)
  const buone = Math.max(0, t - 1 - k)
  return (
    <Fig title="Quante cifre sopravvivono" hint="I dati hanno $t$ cifre giuste e la matrice ha numero di condizione $10^k$." say={`Errore sui dati al più $10^{${1 - t}}$, sulla soluzione fino a $10^{${k}} \\cdot 10^{${1 - t}} = 10^{${k + 1 - t}}$. ${buone === 0 ? 'Non resta nessuna cifra di cui fidarsi, qualunque algoritmo si usi.' : `Restano affidabili circa ${buone} o ${buone + 1} cifre.`}`}>
      <div className="flex flex-wrap items-center gap-1.5" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => <span key={i} className={`grid h-12 w-9 place-items-center rounded-md font-display text-[20px] font-semibold ${i < buone ? 'bg-(--t-verde)' : i <= buone && buone > 0 ? 'bg-yellow-soft' : i < t ? 'bg-(--t-rosa) line-through decoration-2' : 'bg-paper-deep text-transparent'}`}>{i < t ? '3141592653589793'[i] : '0'}</span>)}
      </div>
      <div className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <Slide label="cifre dei dati, $t$" value={t} min={2} max={16} onChange={setT} />
        <Slide label="$K(A) = 10^k$" value={k} min={0} max={16} onChange={setK} show={`k = ${k}`} />
      </div>
      <p className="mt-3 text-[15.5px]">{inline(k >= 15 ? 'È il caso della matrice di Hilbert $12 \\times 12$, che ha $K_2 \\approx 1.8 \\cdot 10^{16}$.' : k >= 10 ? 'La matrice di Hilbert $8 \\times 8$ ha $K_2 \\approx 1.5 \\cdot 10^{10}$.' : k >= 4 ? 'La matrice di Hilbert $4 \\times 4$ ha già $K_2 \\approx 1.6 \\cdot 10^4$.' : 'Una matrice così è comoda da usare.', '', false)}</p>
    </Fig>
  )
}
