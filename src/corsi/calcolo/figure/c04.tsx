import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Livelli, Maniglia, Nota, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { autoSim, norma1, normaFro, normaInf, normaP, svd, type Mat } from '../num/matrici'
import { Barra } from './c03'

/** Contorno di {‖x‖ₚ = r}. */
export const palla = (p: number, r = 1): [number, number][] =>
  Array.from({ length: 241 }, (_, k) => {
    const t = (k / 240) * 2 * Math.PI
    const n = normaP([Math.cos(t), Math.sin(t)], p)
    return [(r * Math.cos(t)) / n, (r * Math.sin(t)) / n]
  })
export const tMat = (A: Mat, c = 2) => `\\begin{pmatrix} ${A.map((r) => r.map((v) => numTex(v, c)).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`

/* ------------------------------------------------- tre modi di misurare una freccia */
export function Palle() {
  const [x, setX] = useState<[number, number]>([3, 4])
  const [p, setP] = useState<'1' | '2' | 'inf'>('2')
  const e = p === 'inf' ? Infinity : Number(p)
  const n = normaP(x, e)
  const [a, b] = [numTex(Math.abs(x[0]), 1), numTex(Math.abs(x[1]), 1)]
  return (
    <Fig title="Quanto è lunga questa freccia?" hint="Sposta la punta e cambia norma. Il contorno passa per tutti i vettori che hanno la stessa lunghezza." say={p === '1' ? `$\\|x\\|_1 = ${a} + ${b} = ${numTex(n, 2)}$, la strada di un taxi in una città a isolati quadrati.` : p === '2' ? `$\\|x\\|_2 = \\sqrt{${a}^2 + ${b}^2} = ${numTex(n, 2)}$, la distanza in linea d’aria.` : `$\\|x\\|_\\infty = \\max(${a},\\, ${b}) = ${numTex(n, 2)}$, conta solo la componente più grande.`}>
      <Pick label="Norma" value={p} onChange={setP} options={[{ id: '1', label: '$\\|x\\|_1$' }, { id: '2', label: '$\\|x\\|_2$' }, { id: 'inf', label: '$\\|x\\|_\\infty$' }]} />
      <div className="mt-3">
        <Piano x={[-6, 6]} y={[-6, 6]} uguali forma={0.72} nome="Un vettore e l’insieme dei vettori con la stessa norma">
          <Curva pts={palla(e, n)} colore="var(--color-segno)" riempi="var(--color-pink-soft)" />
          {p === '1' && <><Tratto da={[0, 0]} a={[x[0], 0]} colore="var(--serie-1)" spesso={4} /><Tratto da={[x[0], 0]} a={x} colore="var(--serie-1)" spesso={4} /></>}
          {p === 'inf' && (Math.abs(x[0]) >= Math.abs(x[1]) ? <Tratto da={[0, 0]} a={[x[0], 0]} colore="var(--serie-1)" spesso={4} /> : <Tratto da={[0, 0]} a={[0, x[1]]} colore="var(--serie-1)" spesso={4} />)}
          <Tratto da={[0, 0]} a={x} freccia spesso={p === '2' ? 4 : 2.2} colore={p === '2' ? 'var(--serie-1)' : 'var(--color-ink)'} />
          <Maniglia x={x[0]} y={x[1]} su={(u, v) => setX([Math.round(u * 2) / 2, Math.round(v * 2) / 2])} passo={0.5} nome="Punta del vettore x" limiti={{ x: [-5, 5], y: [-5, 5] }} />
        </Piano>
      </div>
      <div className="mt-3 grid gap-2 text-[15.5px]">
        <Barra nome="norma 1" v={normaP(x, 1)} top={10} colore="var(--serie-1)" />
        <Barra nome="norma 2" v={normaP(x, 2)} top={10} colore="var(--serie-1)" />
        <Barra nome="norma infinito" v={normaP(x, Infinity)} top={10} colore="var(--serie-1)" />
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- autovettori a tentoni */
const MATRICI: { id: string; A: Mat }[] = [
  { id: 'sim', A: [[2, 1], [1, 2]] },
  { id: 'non', A: [[4, 2], [1, 3]] },
  { id: 'neg', A: [[1, 0], [0, -2]] },
  { id: 'rot', A: [[0, -1], [1, 0]] },
]
const autovalori = ([[a, b], [c, d]]: Mat): number[] => {
  const [t, D] = [a + d, a * d - b * c]
  const q = t * t - 4 * D
  return q < 0 ? [] : [(t + Math.sqrt(q)) / 2, (t - Math.sqrt(q)) / 2]
}
export function Autovettori() {
  const [m, setM] = useState('sim')
  const [t, setT] = useState(70)
  const [visti, setVisti] = useState<string[]>([])
  const A = MATRICI.find((x) => x.id === m)!.A
  const lam = autovalori(A)
  const th = (t * Math.PI) / 180
  const v: [number, number] = [Math.cos(th), Math.sin(th)]
  const Av: [number, number] = [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]
  const l = v[0] * Av[0] + v[1] * Av[1]
  const storto = Math.abs(v[0] * Av[1] - v[1] * Av[0])
  const preso = storto < 0.03 ? lam.find((x) => Math.abs(x - l) < 0.1) : undefined
  const gira = (g: number) => {
    // vicino a un autovettore si aggancia, così lo si trova anche col dito
    let k = ((Math.round(g) % 360) + 360) % 360
    for (const L of lam) {
      const w = Math.abs(A[0][1]) > 1e-9 ? [A[0][1], L - A[0][0]] : Math.abs(L - A[0][0]) < 1e-9 ? [1, 0] : [0, 1]
      const a = (Math.atan2(w[1], w[0]) * 180) / Math.PI
      for (const s of [a, a + 180, a - 180, a + 360]) if (Math.abs(s - k) < 3) {
        k = s
        const key = `${m}${L.toFixed(2)}`
        if (!visti.includes(key)) setVisti([...visti, key])
      }
    }
    setT(k)
  }
  const trovati = lam.filter((L) => visti.includes(`${m}${L.toFixed(2)}`))
  return (
    <Fig title="Le direzioni che non si piegano" hint="Fai girare $v$. Quasi sempre $Av$ punta altrove. Cerca le direzioni in cui i due vettori stanno sulla stessa retta." say={preso !== undefined ? `Trovato un autovettore. $Av = ${numTex(preso, 2)}\\, v$, quindi l’autovalore è $\\lambda = ${numTex(preso, 2)}$. ${preso < 0 ? 'Il segno meno vuol dire che il verso si ribalta.' : ''}` : lam.length ? `Qui $Av$ e $v$ hanno direzioni diverse. ${trovati.length ? `Autovalori trovati, $${trovati.map((x) => numTex(x, 2)).join(',\\ ')}$.` : `Ce ne sono ${lam.length} da trovare.`}` : 'Una rotazione di 90° piega tutte le direzioni. Nessun autovettore reale, puoi girare quanto vuoi.'}>
      <Pick label="Matrice" value={m} onChange={(v) => { setM(v); setT(70) }} options={MATRICI.map((x) => ({ id: x.id, label: `$${tMat(x.A)}$` }))} />
      <div className="mt-3">
        <Piano x={[-3.6, 3.6]} y={[-3.6, 3.6]} uguali forma={0.72} nome="Il vettore v sulla circonferenza unitaria e la sua immagine Av">
          <Curva pts={palla(2)} colore="var(--color-edge)" spesso={1.4} />
          {trovati.map((L) => { const w = Math.abs(A[0][1]) > 1e-9 ? [A[0][1], L - A[0][0]] : Math.abs(L - A[0][0]) < 1e-9 ? [1, 0] : [0, 1]; const k = 9 / Math.hypot(w[0], w[1]); return <Tratto key={L} da={[-w[0] * k, -w[1] * k]} a={[w[0] * k, w[1] * k]} colore="var(--color-yellow)" spesso={7} opaca={0.75} /> })}
          <Tratto da={[0, 0]} a={Av} colore="var(--serie-2)" spesso={3.4} freccia />
          <Tratto da={[0, 0]} a={v} colore="var(--color-ink)" spesso={3} freccia />
          <Nota x={Av[0]} y={Av[1]} lato={Av[1] >= 0 ? 'su' : 'giu'} colore="var(--color-pink-deep)">Av</Nota>
          <Maniglia x={v[0]} y={v[1]} nome="Direzione del vettore v, in gradi" su={(x, y) => gira((Math.atan2(y, x) * 180) / Math.PI)} colore="var(--color-ink)" />
        </Piano>
      </div>
      <div className="mt-3 max-w-md">
        <Slide label="angolo di $v$" value={Math.round(((t % 360) + 360) % 360)} min={0} max={359} onChange={gira} show={`${Math.round(((t % 360) + 360) % 360)}°`} />
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- la norma 2 è lo stiramento massimo */
export function Stiramento() {
  const [m, setM] = useState('a')
  const [t, setT] = useState(20)
  const A: Mat = { a: [[3, 0], [4, 5]], b: [[2, 0], [0, 2]], c: [[1, -2], [3, 4]] }[m]!
  const s = useMemo(() => svd(A).s, [A])
  const im = palla(2).map(([x, y]): [number, number] => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y])
  const th = (t * Math.PI) / 180
  const x = [Math.cos(th), Math.sin(th)]
  const y: [number, number] = [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]]
  const k = Math.hypot(...y)
  const migliore = useMemo(() => {
    let b = 0
    for (let g = 0; g < 180; g++) if (Math.hypot(...[A[0][0] * Math.cos((g * Math.PI) / 180) + A[0][1] * Math.sin((g * Math.PI) / 180), A[1][0] * Math.cos((g * Math.PI) / 180) + A[1][1] * Math.sin((g * Math.PI) / 180)]) > Math.hypot(...[A[0][0] * Math.cos((b * Math.PI) / 180) + A[0][1] * Math.sin((b * Math.PI) / 180), A[1][0] * Math.cos((b * Math.PI) / 180) + A[1][1] * Math.sin((b * Math.PI) / 180)])) b = g
    return b
  }, [A])
  return (
    <Fig title="Quanto può allungare un vettore?" hint="$x$ gira sulla circonferenza di raggio 1 e $Ax$ disegna un’ellisse. Cerca il punto più lontano dal centro." say={`$\\|Ax\\|_2 = ${numTex(k, 3)}$. ${k > s[0] - 0.005 ? `È il massimo possibile, quindi $\\|A\\|_2 = ${numTex(s[0], 3)}$.` : `Il massimo è un po’ più in là.`}`}>
      <Pick label="Matrice" value={m} onChange={setM} options={[{ id: 'a', label: `$${tMat([[3, 0], [4, 5]])}$` }, { id: 'c', label: `$${tMat([[1, -2], [3, 4]])}$` }, { id: 'b', label: `$${tMat([[2, 0], [0, 2]])}$` }]} />
      <div className="mt-3">
        <Piano x={[-7, 7]} y={[-7, 7]} uguali forma={0.72} nome="La circonferenza unitaria e la sua immagine, un’ellisse">
          <Curva pts={im} colore="var(--serie-2)" riempi="var(--color-pink-soft)" />
          <Curva pts={palla(2)} colore="var(--serie-1)" spesso={2} />
          <Tratto da={[0, 0]} a={y} colore="var(--serie-2)" spesso={3.2} freccia />
          <Tratto da={[0, 0]} a={[x[0], x[1]]} colore="var(--serie-1)" spesso={3} freccia />
          <Maniglia x={y[0]} y={y[1]} nome="Angolo di x, in gradi" su={(a, b) => { const d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; const u = (A[1][1] * a - A[0][1] * b) / d; const v = (-A[1][0] * a + A[0][0] * b) / d; setT((Math.atan2(v, u) * 180) / Math.PI) }} />
        </Piano>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-4">
        <div className="max-w-md flex-1"><Slide label="angolo di $x$" value={Math.round(((t % 360) + 360) % 360)} min={0} max={359} onChange={setT} show={`${Math.round(((t % 360) + 360) % 360)}°`} /></div>
        <button type="button" onClick={() => setT(migliore)} className="btn btn-sm">Vai al massimo</button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- colonne, righe, tutto */
const NM: Mat = [[1, -3, 0], [2, 1, -4], [0, 2, 1]]
export function NormeMatrice() {
  const [A, setA] = useState<Mat>(NM)
  const [q, setQ] = useState<'1' | 'inf' | 'F'>('1')
  const col = [0, 1, 2].map((j) => A.reduce((s, r) => s + Math.abs(r[j]), 0))
  const rig = A.map((r) => r.reduce((s, v) => s + Math.abs(v), 0))
  const [mc, mr] = [col.indexOf(Math.max(...col)), rig.indexOf(Math.max(...rig))]
  const v = q === '1' ? norma1(A) : q === 'inf' ? normaInf(A) : normaFro(A)
  const quadrati = A.flat().reduce((s, x) => s + x * x, 0)
  return (
    <Fig title="Colonne, righe o tutto insieme" hint="Tocca un numero per farlo crescere di 1, da −4 a 4. Il risultato si aggiorna." say={q === '1' ? `Vince la colonna ${mc + 1}, quindi $\\|A\\|_1 = ${v}$.` : q === 'inf' ? `Vince la riga ${mr + 1}, quindi $\\|A\\|_\\infty = ${v}$.` : `Somma dei quadrati $${quadrati}$, quindi $\\|A\\|_F = \\sqrt{${quadrati}} \\approx ${numTex(v, 2)}$.`}>
      <Pick label="Norma" value={q} onChange={setQ} options={[{ id: '1', label: '$\\|A\\|_1$' }, { id: 'inf', label: '$\\|A\\|_\\infty$' }, { id: 'F', label: '$\\|A\\|_F$' }]} />
      <div className="mt-4 inline-grid grid-cols-[repeat(3,56px)_auto] items-center gap-1.5">
        {A.flatMap((r, i) => [
          ...r.map((x, j) => (
            <button key={`${i}${j}`} type="button" aria-label={`Elemento ${i + 1}, ${j + 1}, vale ${x}`} onClick={() => setA(A.map((s, a) => s.map((y, b) => (a === i && b === j ? (y === 4 ? -4 : y + 1) : y))))} className={`h-13 rounded-md border-[1.5px] text-[19px] font-semibold tabular-nums transition-colors ${(q === '1' && j === mc) || (q === 'inf' && i === mr) || q === 'F' ? 'border-ink bg-yellow' : 'border-line bg-white'}`} style={{ height: 52 }}>
              {num(x)}
            </button>
          )),
          <span key={`r${i}`} className={`pl-3 text-[16px] tabular-nums ${q === 'inf' ? (i === mr ? 'font-bold' : '') : 'invisible'}`}>somma {rig[i]}</span>,
        ])}
        {col.map((c, j) => <span key={j} className={`pt-1 text-center text-[16px] tabular-nums ${q === '1' ? (j === mc ? 'font-bold' : '') : 'invisible'}`}>{c}</span>)}
        <span className={`pl-3 pt-1 text-[16px] ${q === '1' ? '' : 'invisible'}`}>somme</span>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- definita, semidefinita, indefinita */
export function Definita() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(1)
  const [c, setC] = useState(2)
  const f = useMemo(() => (x: number, y: number) => a * x * x + 2 * b * x * y + c * y * y, [a, b, c])
  const [l1, l2] = useMemo(() => [...autoSim([[a, b], [b, c]]).val].sort((x, y) => y - x), [a, b, c])
  const zero = (v: number) => Math.abs(v) < 1e-9
  const tipo = l2 > 1e-9 ? 'definita positiva' : l1 < -1e-9 ? 'definita negativa' : zero(l1) && zero(l2) ? 'la matrice nulla' : zero(l2) ? 'semidefinita positiva' : zero(l1) ? 'semidefinita negativa' : 'indefinita'
  return (
    <Fig title="Che forma ha $x^T A x$?" hint="Le curve di livello di $x^T A x$, viste dall’alto. Il rosa è dove il valore è negativo." say={`Autovalori $${numTex(l1, 2)}$ e $${numTex(l2, 2)}$. La matrice è **${tipo}**. ${tipo === 'definita positiva' ? 'In mezzo c’è il fondo di una conca, unico.' : tipo === 'indefinita' ? 'È una sella, sale in una direzione e scende in un’altra.' : tipo === 'semidefinita positiva' ? 'Il fondo è una valle piatta, con infiniti punti minimi.' : tipo === 'definita negativa' ? 'È la cima di una collina.' : ''}`}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="text-[19px]"><M>{`A = ${tMat([[a, b], [b, c]])}`}</M></span>
        <Slide label="$a_{11}$" value={a} min={-3} max={3} onChange={setA} />
        <Slide label="$a_{12} = a_{21}$" value={b} min={-3} max={3} onChange={setB} />
        <Slide label="$a_{22}$" value={c} min={-3} max={3} onChange={setC} />
      </div>
      <div className="mt-3">
        <Piano x={[-2, 2]} y={[-2, 2]} uguali forma={0.66} griglia={false} assi="zero" nome={`Curve di livello della forma quadratica, matrice ${tipo}`}>
          <Livelli f={f} soglie={[-16, -8, -4, -2, -0.6, 0, 0.6, 2, 4, 8, 16]} colori={['#0f4655', '#2b7f8c', '#6fb1b5', '#a9d3cd', '#d3e8e0', '#f1f6ef', '#fbdfe6', '#f3b0c1', '#e47c97', '#cf4a72', '#a02350', '#7c1339']} linea="#ffffff" />
          <Punto x={0} y={0} r={5} colore="var(--color-ink)" />
        </Piano>
      </div>
      <p className="mt-2 text-[15.5px]">
        Minori principali di testa, <M>{`${a} ${a > 0 ? '> 0' : '\\le 0'}`}</M> e <M>{`\\det A = ${a * c - b * b} ${a * c - b * b > 0 ? '> 0' : '\\le 0'}`}</M>.
      </p>
    </Fig>
  )
}
