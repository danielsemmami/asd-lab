import { RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { mae, media, minimi, mse, potenze, rettaL1 } from '../num/modelli'

/* ------------------------------------------------- la tabella è una matrice */
const CLIENTI = [[5, 2.1, 1, 25], [12, 5.4, 4, 110], [8, 3.2, 2, 55], [20, 8.1, 7, 210], [16, 6.7, 5, 160], [4, 1.8, 1, 18]]
const NOMI = ['visite', 'minuti', 'acquisti', 'spesa']
export function TabellaDati() {
  const [riga, setRiga] = useState<number | null>(1)
  const [col, setCol] = useState<number | null>(null)
  const say = riga !== null ? `La riga ${riga + 1} è un cliente, cioè un vettore $x_{${riga + 1}} = (${CLIENTI[riga].join(',\\ ')})^T$ di $\\R^4$.` : col !== null ? `La colonna ${col + 1} è la variabile *${NOMI[col]}* misurata su tutti i clienti. La media è $${numTex(media(CLIENTI.map((r) => r[col])), 1)}$.` : 'Tocca l’intestazione di una riga o di una colonna.'
  return (
    <Fig title="Sei clienti, quattro numeri a testa" hint="Tocca il nome di una riga oppure di una colonna. La stessa tabella si legge in due modi." say={say}>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1 tabular-nums">
          <thead>
            <tr>
              <th className="px-2 text-left text-[15px] font-medium text-lead">6 × 4</th>
              {NOMI.map((n, j) => (
                <th key={n} className="p-0">
                  <button type="button" onClick={() => { setCol(j); setRiga(null) }} aria-pressed={col === j} className={`h-11 w-full min-w-[74px] rounded-md px-2 text-[15px] font-semibold ${col === j ? 'bg-pine text-white' : 'bg-(--t-teal)'}`}>{n}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CLIENTI.map((r, i) => (
              <tr key={i}>
                <th className="p-0">
                  <button type="button" onClick={() => { setRiga(i); setCol(null) }} aria-pressed={riga === i} className={`h-11 w-full min-w-[88px] rounded-md px-2 text-[15px] font-semibold ${riga === i ? 'bg-pine text-white' : 'bg-(--t-teal)'}`}>cliente {i + 1}</button>
                </th>
                {r.map((v, j) => <td key={j} className={`h-11 rounded-md border-[1.5px] px-2 text-center text-[16.5px] font-semibold transition-colors ${riga === i || col === j ? 'border-ink bg-yellow' : 'border-line bg-white'}`}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- centroide più vicino */
const SET = [[1.4, 0.2], [1.3, 0.2], [1.5, 0.2], [1.7, 0.4], [1.4, 0.3], [1.6, 0.2]]
const VER = [[4.7, 1.4], [4.5, 1.5], [4.9, 1.5], [4.0, 1.3], [4.6, 1.5], [4.4, 1.3]]
const cen = (p: number[][]): [number, number] => [media(p.map((a) => a[0])), media(p.map((a) => a[1]))]
export function Centroidi() {
  const [p, setP] = useState<[number, number]>([3.4, 1.1])
  const [a, b] = [cen(SET), cen(VER)]
  const d = (c: [number, number]) => Math.hypot(p[0] - c[0], p[1] - c[1])
  const [da, db] = [d(a), d(b)]
  const primo = da < db
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const pend = -(b[0] - a[0]) / (b[1] - a[1])
  const fr = (x: number) => m[1] + pend * (x - m[0])
  return (
    <Fig title="A quale gruppo somiglia di più?" hint="Trascina il fiore nuovo. Il classificatore guarda solo quale punto medio è più vicino." say={`Distanze $${numTex(da, 2)}$ e $${numTex(db, 2)}$. Il fiore va con ${primo ? 'Setosa' : 'Versicolor'}. ${Math.abs(da - db) < 0.12 ? 'Sei quasi sulla frontiera di decisione, basta poco per cambiare risposta.' : ''}`}>
      <Piano x={[0.5, 5.5]} y={[-0.6, 2.4]} etX="\text{lunghezza del petalo}" etY="\text{larghezza}" uguali forma={0.62} assi="bordo" nome="Dodici fiori di due specie, i due centroidi e la frontiera fra le due regioni" tocca={(x, y) => setP([x, y])}>
        <Curva f={fr} colore="var(--color-ink)" tratti="6 6" spesso={1.8} n={1200} />
        <Tratto da={p} a={a} colore="var(--serie-1)" spesso={primo ? 2.6 : 1.4} tratti={primo ? undefined : '4 5'} />
        <Tratto da={p} a={b} colore="var(--serie-2)" spesso={primo ? 1.4 : 2.6} tratti={primo ? '4 5' : undefined} />
        {SET.map((q, i) => <Punto key={`s${i}`} x={q[0]} y={q[1]} r={5} colore="var(--serie-1)" />)}
        {VER.map((q, i) => <Punto key={`v${i}`} x={q[0]} y={q[1]} r={5} colore="var(--serie-2)" />)}
        <Punto x={a[0]} y={a[1]} r={9} colore="var(--serie-1)" bordo="var(--color-ink)" />
        <Punto x={b[0]} y={b[1]} r={9} colore="var(--serie-2)" bordo="var(--color-ink)" />
        <Nota x={a[0]} y={a[1]} lato="giu" dy={8} tex={false}>Setosa</Nota>
        <Nota x={b[0]} y={b[1]} lato="su" dy={-8} tex={false}>Versicolor</Nota>
        <Maniglia x={p[0]} y={p[1]} su={(x, y) => setP([x, y])} nome="Fiore nuovo" colore="var(--color-yellow)" limiti={{ x: [0.6, 5.4], y: [-0.4, 2.3] }} />
      </Piano>
    </Fig>
  )
}

/* ------------------------------------------------- la somma dei residui non basta */
const PX = [1, 2, 3, 4, 5, 6]
const PY = [1.6, 2.1, 3.4, 3.6, 4.9, 5.2]
export function SommaResidui() {
  const [m, setM] = useState(-0.4)
  const [mx, my] = [media(PX), media(PY)]
  const r = PX.map((x, i) => my + m * (x - mx) - PY[i])
  const [piu, meno] = [r.filter((v) => v > 0).reduce((a, b) => a + b, 0), r.filter((v) => v < 0).reduce((a, b) => a + b, 0)]
  const q = r.reduce((a, v) => a + v * v, 0)
  const top = 40
  return (
    <Fig title="Errori che si cancellano" hint="Ruota la retta attorno al punto medio dei dati e tieni d’occhio le due somme." say={`I residui positivi fanno $${numTex(piu, 2)}$ e i negativi $${numTex(meno, 2)}$, quindi la somma è sempre $0$. La somma dei quadrati vale $${numTex(q, 2)}$ e si accorge della differenza.`}>
      <Piano x={[0, 7]} y={[-1, 8]} forma={0.55} nome="Sei punti e una retta che ruota attorno al loro punto medio">
        {PX.map((x, i) => <Tratto key={x} da={[x, PY[i]]} a={[x, PY[i] + r[i]]} colore={r[i] > 0 ? 'var(--serie-2)' : 'var(--serie-1)'} spesso={4} />)}
        <Curva f={(x) => my + m * (x - mx)} colore="var(--color-ink)" />
        {PX.map((x, i) => <Punto key={x} x={x} y={PY[i]} colore="var(--color-ink)" />)}
        <Punto x={mx} y={my} r={4} colore="var(--color-yellow)" bordo="var(--color-ink)" />
        <Maniglia x={6.6} y={my + m * (6.6 - mx)} asse="y" su={(_, y) => setM(Math.max(-1.4, Math.min(1.4, (y - my) / (6.6 - mx))))} nome="Pendenza della retta" />
      </Piano>
      <div className="mt-3 max-w-md">
        <Slide label="pendenza" value={Number(m.toFixed(2))} min={-1.4} max={1.4} step={0.02} onChange={setM} />
      </div>
      <div className="mt-3 grid gap-2 text-[15.5px]">
        <Barra nome="somma dei residui" v={0} top={top} colore="var(--color-ink)" />
        <Barra nome="somma dei quadrati" v={q} top={top} colore="var(--color-segno)" />
      </div>
    </Fig>
  )
}
export function Barra({ nome, v, top, colore, cifre = 2 }: { nome: string; v: number; top: number; colore: string; cifre?: number }) {
  return (
    <div className="grid grid-cols-[minmax(110px,170px)_minmax(0,1fr)_56px] items-center gap-3">
      <span>{nome}</span>
      <span className="h-4 overflow-hidden rounded-r-[4px] bg-paper-deep">
        <span className="block h-full rounded-r-[4px]" style={{ width: `${Math.min(100, (100 * Math.abs(v)) / top)}%`, background: colore }} />
      </span>
      <b className="text-right tabular-nums">{num(v, cifre)}</b>
    </div>
  )
}

/* ------------------------------------------------- un outlier e due perdite */
const OX = [1, 2, 3, 4, 5, 6, 7]
const OY = [1.9, 2.4, 3.1, 3.4, 4.2, 4.4, 5.1]
export function Outlier() {
  const [y, setY] = useState(OY)
  const [quale, setQuale] = useState(6)
  const [vedi, setVedi] = useState<'due' | 'q' | 'a'>('due')
  const [l2, l1] = useMemo(() => {
    const c = minimi(potenze(OX, 1), y)!
    return [c as [number, number], rettaL1(OX, y)]
  }, [y])
  const f2 = (x: number) => l2[0] + l2[1] * x
  const f1 = (x: number) => l1[0] + l1[1] * x
  return (
    <Fig title="Un dato sbagliato, due reazioni" hint="Trascina un punto lontano dagli altri. Le due rette sono le migliori possibili, ognuna per la sua perdita." say={`La perdita quadratica dà pendenza $${numTex(l2[1], 2)}$, il valore assoluto dà $${numTex(l1[1], 2)}$. ${Math.abs(l2[1] - l1[1]) > 0.15 ? 'Il quadrato ingigantisce gli errori grandi, quindi la sua retta corre dietro all’outlier.' : 'Finché i dati stanno in fila, le due rette quasi coincidono.'}`}>
      <Pick label="Rette da vedere" value={vedi} onChange={setVedi} options={[{ id: 'due', label: 'Tutte e due' }, { id: 'q', label: 'Quadrati' }, { id: 'a', label: 'Valori assoluti' }]} />
      <div className="mt-3">
        <Piano x={[0, 8]} y={[-1, 11]} forma={0.62} nome="Sette punti trascinabili e due rette di regressione">
          {vedi !== 'a' && OX.map((x, i) => <Tratto key={x} da={[x, y[i]]} a={[x, f2(x)]} colore="var(--serie-2)" spesso={1.6} opaca={0.6} />)}
          {vedi !== 'a' && <Curva f={f2} colore="var(--serie-2)" />}
          {vedi !== 'q' && <Curva f={f1} colore="var(--serie-1)" tratti="9 5" />}
          {OX.map((x, i) => <Maniglia key={x} x={x} y={y[i]} asse="y" r={i === quale ? 10 : 7} colore={i === quale ? 'var(--color-yellow)' : 'var(--color-ink)'} su={(_, v) => { setQuale(i); setY(y.map((t, j) => (j === i ? v : t))) }} limiti={{ y: [-0.6, 10.6] }} nome={`Punto ${i + 1}`} />)}
        </Piano>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 text-[15.5px] sm:grid-cols-2">
        <span className="flex items-center gap-2"><i className="h-[3px] w-6 shrink-0 bg-(--serie-2)" /> quadrati, errore medio <b className="tabular-nums">{num(mse(y, OX.map(f2)), 3)}</b></span>
        <span className="flex items-center gap-2"><i className="w-6 shrink-0 border-t-[3px] border-dashed border-(--serie-1)" /> valori assoluti, errore medio <b className="tabular-nums">{num(mae(y, OX.map(f1)), 3)}</b></span>
      </div>
      <button type="button" onClick={() => setY(OY)} className="btn btn-sm mt-3">
        <RotateCcw size={15} /> Rimetti i dati a posto
      </button>
    </Fig>
  )
}
