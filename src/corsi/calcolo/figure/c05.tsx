import { motion } from 'framer-motion'
import { ArrowUpDown, RotateCcw, StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { inline } from '../../../components/Md'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, numTex, Piano } from '../../../viz/Piano'
import { cholesky, type Mat } from '../num/matrici'
import { eliminazione } from '../num/eliminazione'
import { frazione } from '../num/frazioni'
import { tMat } from './c04'

/* ------------------------------------------------- eliminazione, un numero alla volta */
const LUA: { id: string; A: Mat }[] = [
  { id: 'a', A: [[2, 1, 1], [4, -6, 0], [-2, 7, 2]] },
  { id: 'b', A: [[1, 0, 2], [3, 1, 5], [2, 4, 9]] },
  { id: 'c', A: [[1, 2, 3], [2, 4, 5], [1, 3, 4]] },
  { id: 'd', A: [[0, 2, 1], [1, -2, -3], [2, 3, 1]] },
]
function Griglia({ A, acceso, pivot, nome }: { A: Mat; acceso?: (i: number, j: number) => boolean; pivot?: [number, number]; nome: string }) {
  return (
    <div>
      <p className="mb-1 text-[17px]"><M>{nome}</M></p>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${A[0].length}, minmax(44px, 62px))` }}>
        {A.flatMap((r, i) => r.map((v, j) => (
          <motion.span key={`${i}${j}`} initial={false} animate={{ backgroundColor: pivot && pivot[0] === i && pivot[1] === j ? '#f4c54a' : acceso?.(i, j) ? '#fbdce5' : '#ffffff' }} className={`grid h-12 place-items-center rounded-md border-[1.5px] text-[17px] ${pivot && pivot[0] === i && pivot[1] === j ? 'border-ink' : 'border-line'}`}>
            <M>{frazione(v)}</M>
          </motion.span>
        )))}
      </div>
    </div>
  )
}
export function PassiLU() {
  const [q, setQ] = useState('a')
  const [piv, setPiv] = useState<'no' | 'si'>('no')
  const [n, setN] = useState(0)
  const A = LUA.find((x) => x.id === q)!.A
  const passi = useMemo(() => eliminazione(A, piv === 'si'), [A, piv])
  const s = passi[Math.min(n, passi.length - 1)]
  const cambia = (f: () => void) => { f(); setN(0) }
  return (
    <Fig title="Gauss con il quaderno accanto" hint="$U$ si riempie di zeri e $L$ annota i moltiplicatori. In giallo il pivot, in rosa la riga appena cambiata." say={`${s.nota}${s.fine ? ` Fatto, $${piv === 'si' ? 'PA' : 'A'} = LU$.` : ''}`}>
      <div className="flex flex-col gap-3">
        <Pick label="Matrice" value={q} onChange={(v) => cambia(() => setQ(v))} options={LUA.map((x) => ({ id: x.id, label: `$${tMat(x.A)}$` }))} />
        <Pick label="Scambi di righe" value={piv} onChange={(v) => cambia(() => setPiv(v))} options={[{ id: 'no', label: 'Senza scambi' }, { id: 'si', label: 'Pivoting parziale' }]} />
      </div>
      <div className="mt-4 flex flex-wrap gap-x-10 gap-y-4">
        <Griglia nome="L" A={s.L} acceso={(i, j) => n > 0 && i === s.i && j === s.k && i > j} />
        <Griglia nome="U" A={s.U} acceso={(i, j) => n > 0 && i === s.i && j >= s.k} pivot={s.fine ? undefined : [s.k, s.k]} />
        {piv === 'si' && <div><p className="mb-1 text-[17px]">Ordine delle righe</p><p className="flex items-center gap-2 pt-2 text-[18px] font-semibold tabular-nums"><ArrowUpDown size={18} /> {s.P.map((p) => p + 1).join(', ')}</p></div>}
      </div>
      <div className="mt-4 min-h-[52px] rounded-md bg-paper px-4 py-2.5 text-[17px]">{s.tex ? <M>{s.tex}</M> : inline('Premi *Passo* per cominciare.', '', false)}</div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" disabled={n >= passi.length - 1} onClick={() => setN(n + 1)} className="btn btn-ink"><StepForward size={17} /> Passo</button>
        <button type="button" onClick={() => setN(0)} className="btn"><RotateCcw size={16} /> Da capo</button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- un pivot troppo piccolo */
const senza = (e: number) => {
  const l = 1 / e
  const x2 = (2 - l) / (1 - l)
  return [(1 - x2) / e, x2]
}
export function PivotPiccolo() {
  const [k, setK] = useState(16)
  const e = 10 ** -k
  const vero = 1 / (1 - e)
  const [x1] = senza(e)
  const er = (t: number) => Math.max(1e-17, Math.abs(senza(t)[0] - 1 / (1 - t)) / (1 / (1 - t)))
  const pts = useMemo(() => Array.from({ length: 181 }, (_, i): [number, number] => [10 ** (-1 - (i / 180) * 17), er(10 ** (-1 - (i / 180) * 17))]), [])
  return (
    <Fig title="Un pivot diverso da zero può rovinare tutto" hint="Il sistema ha matrice $\begin{pmatrix} \varepsilon & 1 \\ 1 & 1 \end{pmatrix}$ e termine noto $(1, 2)^T$. La soluzione vera è quasi $(1, 1)^T$." say={`Con $\\varepsilon = 10^{${-k}}$ e senza scambi si ottiene $x_1 = ${numTex(x1, 6)}$ invece di $${numTex(vero, 6)}$. ${er(e) > 0.5 ? 'Un errore del 100% su un sistema che non aveva niente di difficile.' : er(e) > 1e-6 ? 'Le cifre stanno già sparendo.' : 'Per ora va ancora bene.'} Scambiando le righe viene sempre giusto.`}>
      <Piano x={[1e-18, 0.1]} y={[1e-17, 1e3]} logX logY forma={0.5} etX="\varepsilon" etY="\text{errore relativo su } x_1" nome="Errore relativo in funzione di epsilon, con e senza scambio di righe">
        <Curva pts={pts} colore="var(--serie-2)" />
        <Curva pts={[[1e-18, 1.4e-16], [0.1, 1.4e-16]]} colore="var(--serie-5)" tratti="7 5" />
        <Nota x={1e-6} y={1.4e-16} lato="su" tex={false} colore="var(--color-green-deep)">con lo scambio</Nota>
        <Nota x={2e-14} y={1e-9} lato="su" tex={false} colore="var(--color-pink-deep)">senza scambio</Nota>
        <Maniglia x={e} y={er(e)} asse="x" nome="Esponente di epsilon" su={(a) => setK(Math.max(1, Math.min(18, Math.round(-Math.log10(a)))))} />
      </Piano>
      <Slide label="$\varepsilon = 10^{-k}$" value={k} min={1} max={18} onChange={setK} show={`k = ${k}`} />
    </Fig>
  )
}

/* ------------------------------------------------- Cholesky confrontando gli elementi */
export function CholeskyMano() {
  const [a, setA] = useState(9)
  const [b, setB] = useState(6)
  const [c, setC] = useState(5)
  const L = cholesky([[a, b], [b, c]])
  const r = (v: number) => {
    const s = Math.sqrt(v)
    return Number.isInteger(s) ? String(s) : `\\sqrt{${numTex(v, 3)}}`
  }
  const l21 = b / Math.sqrt(a)
  const resto = c - (b * b) / a
  return (
    <Fig title="Tre equazioni, una alla volta" hint="Si scrive $LL^T$ e si confronta con $A$ elemento per elemento. Cambia i numeri e guarda quando si rompe." say={L ? `$L = \\begin{pmatrix} ${r(a)} & 0 \\\\ ${numTex(l21, 3)} & ${r(resto)} \\end{pmatrix}$, quindi $A$ è definita positiva.` : `L’ultima equazione chiede $z^2 = ${numTex(resto, 3)}$, impossibile con $z > 0$. $A$ è simmetrica ma **non** definita positiva.`}>
      <div className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
        <Slide label="$a_{11}$" value={a} min={1} max={16} onChange={setA} />
        <Slide label="$a_{21} = a_{12}$" value={b} min={-10} max={10} onChange={setB} />
        <Slide label="$a_{22}$" value={c} min={1} max={16} onChange={setC} />
      </div>
      <div className="mt-4 overflow-x-auto text-[18px]"><M block>{`\\begin{pmatrix} x & 0 \\\\ y & z \\end{pmatrix}\\begin{pmatrix} x & y \\\\ 0 & z \\end{pmatrix} = \\begin{pmatrix} x^2 & xy \\\\ xy & y^2 + z^2 \\end{pmatrix} = \\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${c} \\end{pmatrix}`}</M></div>
      <ol className="mt-2 grid gap-2 text-[17.5px] sm:grid-cols-3">
        <li className="rounded-md bg-(--t-teal) px-3 py-2"><M>{`x^2 = ${a} \\Rightarrow x = ${r(a)}`}</M></li>
        <li className="rounded-md bg-(--t-teal) px-3 py-2"><M>{`xy = ${b} \\Rightarrow y = ${numTex(l21, 3)}`}</M></li>
        <li className={`rounded-md px-3 py-2 ${resto > 1e-12 ? 'bg-(--t-teal)' : 'bg-(--t-rosa)'}`}><M>{`z^2 = ${c} - ${numTex(l21 * l21, 3)} = ${numTex(resto, 3)}`}</M></li>
      </ol>
    </Fig>
  )
}
