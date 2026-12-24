import { Eraser, Undo2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Pick, Slide } from '../../../lesson/kit'
import { makeRng } from '../../../lib/rng'
import { Curva as Linea, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { adatta, media, minimi, potenze } from '../num/modelli'
import { Banco, Valori, Voce } from './pezzi'

type P2 = [number, number]
const gauss = (r: ReturnType<typeof makeRng>) => Math.sqrt(-2 * Math.log(1 - r.next())) * Math.cos(2 * Math.PI * r.next())
const serie = (seme: number, n: number, f: (x: number) => number, rumore: number): P2[] => {
  const r = makeRng(seme)
  return Array.from({ length: n }, (_, i) => {
    const x = 0.4 + (9.2 * (i + 0.2 + 0.6 * r.next())) / n
    return [Number(x.toFixed(2)), Number(Math.max(-5.6, Math.min(5.6, f(x) + rumore * gauss(r))).toFixed(2))]
  })
}
const DATI: { id: string; nome: string; pts: P2[] }[] = [
  { id: 'onda', nome: 'Un’onda', pts: serie(331, 16, (x) => 3.2 * Math.sin(0.75 * x), 0.55) },
  { id: 'retta', nome: 'Quasi una retta', pts: serie(62, 14, (x) => -3 + 0.65 * x, 0.6) },
  { id: 'fuori', nome: 'Un punto sbagliato', pts: [...serie(3, 11, (x) => -2 + 0.45 * x, 0.25), [8.6, -5.2]] },
  { id: 'gobba', nome: 'Una gobba', pts: serie(78, 18, (x) => 4 - 0.32 * (x - 5) ** 2, 0.45) },
]
const errore = (pts: P2[], f: (x: number) => number) => (pts.length ? pts.reduce((s, [x, y]) => s + (f(x) - y) ** 2, 0) / pts.length : NaN)

/** Punti messi con il dito e un polinomio che li insegue. */
export default function Curva() {
  const [pts, setPts] = useState<P2[]>(DATI[0].pts)
  const [g, setG] = useState(3)
  const [lam, setLam] = useState(-7) // log10, −7 vuol dire zero
  const [prova, setProva] = useState(true)
  const lambda = lam <= -7 ? 0 : 10 ** lam
  // un punto ogni quattro resta fuori dall'addestramento
  const ordinati = useMemo(() => pts.map((p, i) => ({ p, i })), [pts])
  const test = prova ? ordinati.filter((q) => q.i % 4 === 2).map((q) => q.p) : []
  const train = prova ? ordinati.filter((q) => q.i % 4 !== 2).map((q) => q.p) : pts
  const chiave = JSON.stringify([train, lambda])
  const modelli = useMemo(() => {
    const [x, y] = [train.map((p) => p[0]), train.map((p) => p[1])]
    return Array.from({ length: 11 }, (_, k) => k + 1).map((n) => (train.length >= 2 && (lambda > 0 || train.length > n) ? adatta(x, y, n, lambda) : null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiave])
  const f = modelli[g - 1]
  const ett = modelli.map((m) => (m ? [errore(train, m), errore(test, m)] : null))
  const mig = prova ? ett.reduce((b, e, i) => (e && Number.isFinite(e[1]) && (b < 0 || e[1] < ett[b]![1]) ? i : b), -1) : -1
  const ym = media(train.map((p) => p[1]))
  const sst = train.reduce((s, p) => s + (p[1] - ym) ** 2, 0)
  const sse = f ? errore(train, f) * train.length : NaN
  const coeff = f && g <= 3 ? minimi(potenze(train.map((p) => p[0]), g), train.map((p) => p[1]), lambda) : null
  const [a, b] = ett[g - 1] ?? [NaN, NaN]
  const dice = !f ? `Un polinomio di grado ${g} ha ${g + 1} coefficienti. Servono almeno ${g + 1} punti diversi, oppure un po’ di regolarizzazione.` : !prova ? `Con il grado ${g} l’errore quadratico medio è $${numTex(a, 3)}$. Alzando il grado può solo scendere, anche quando la curva peggiora.` : b > 4 * a + 0.3 ? `Sui punti usati sbaglia poco, $${numTex(a, 2)}$, su quelli tenuti da parte molto di più, $${numTex(b, 2)}$. La curva sta imparando a memoria.` : a > 1.4 && b > 1.4 ? `Sbaglia parecchio sia sui punti usati, $${numTex(a, 2)}$, sia sugli altri, $${numTex(b, 2)}$. Il modello è troppo semplice.` : `L’errore è $${numTex(a, 2)}$ sui punti usati e $${numTex(b, 2)}$ su quelli tenuti da parte. Sono vicini, il modello regge.`
  const tocca = (x: number, y: number) => {
    const v = pts.findIndex((p) => Math.hypot((p[0] - x) * 0.7, p[1] - y) < 0.28)
    setPts(v >= 0 ? pts.filter((_, i) => i !== v) : pts.length < 40 ? [...pts, [Number(x.toFixed(2)), Number(y.toFixed(2))]] : pts)
  }
  const tetto = Math.max(0.5, Math.min(12, 1.15 * Math.max(...ett.flatMap((e) => (e ? e.filter((v) => Number.isFinite(v) && v < 12) : [0])))))
  return (
    <Banco
      dice={dice}
      disegno={
        <>
          <Piano x={[0, 10]} y={[-6, 6]} forma={0.62} max={470} nome="Punti e curva che li approssima. Tocca per aggiungere o togliere un punto." tocca={tocca}>
            {f && train.map(([x, y], i) => <Tratto key={i} da={[x, y]} a={[x, f(x)]} colore="var(--serie-1)" spesso={1.6} opaca={0.5} />)}
            {f && <Linea f={f} colore="var(--color-segno)" spesso={3} n={400} />}
            {train.map(([x, y], i) => <Punto key={i} x={x} y={y} r={6} colore="var(--serie-1)" />)}
            {test.map(([x, y], i) => <Punto key={i} x={x} y={y} r={6} colore="var(--serie-3)" vuoto />)}
          </Piano>
          <p className="mt-1 text-[15px] text-ink-soft">Tocca il foglio per aggiungere un punto, tocca un punto per toglierlo.{prova && ' I cerchietti vuoti sono tenuti da parte e servono solo a controllare.'}</p>
        </>
      }
      comandi={
        <>
          <Voce titolo="Punti">
            <div className="flex flex-wrap gap-2">
              {DATI.map((d) => <button key={d.id} type="button" onClick={() => setPts(d.pts)} aria-pressed={pts === d.pts} className="chip !px-3 !py-1.5 text-[15px]">{d.nome}</button>)}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button type="button" onClick={() => setPts(pts.slice(0, -1))} disabled={!pts.length} className="btn btn-sm"><Undo2 size={16} /> Togli l’ultimo</button>
              <button type="button" onClick={() => setPts([])} disabled={!pts.length} className="btn btn-sm"><Eraser size={16} /> Foglio vuoto</button>
            </div>
          </Voce>
          <Slide label="grado" value={g} min={1} max={11} onChange={setG} />
          <Slide label="regolarizzazione $\lambda$" value={lam} min={-7} max={2} step={0.25} onChange={setLam} show={lambda === 0 ? '0' : lambda >= 0.01 ? num(lambda, 2) : lambda.toExponential(0).replace('e-', ' · 10⁻').replace(/⁻(\d)/, (_, d: string) => `⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]}`)} />
          <Pick label="Punti da parte" value={prova ? 1 : 0} onChange={(v) => setProva(v === 1)} options={[{ id: 1, label: 'Un punto su 4 da parte' }, { id: 0, label: 'Usali tutti' }]} />
          <Valori righe={[['Somma dei quadrati', `$${numTex(sse, 3)}$`], ['$R^2$', sst > 0 ? `$${numTex(1 - sse / sst, 3)}$` : 'non definito'], ['Punti usati', `${train.length}${prova ? ` e ${test.length} da parte` : ''}`]]} />
          {coeff && <p className="overflow-x-auto text-[16px]"><M>{`p(x) = ${coeff.map((c, i) => `${i ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''}${numTex(Math.abs(c), 2)}${i ? `\\,x${i > 1 ? `^${i}` : ''}` : ''}`).join('')}`}</M></p>}
        </>
      }
      sotto={
        prova && test.length > 0 ? (
          <div>
            <h3 className="font-display text-[1.12rem] font-semibold">Errore al crescere del grado</h3>
            <Piano x={[0.6, 11.4]} y={[0, tetto]} forma={0.36} min={190} max={240} etX="\text{grado}" nome="Errore quadratico medio sui punti usati e su quelli tenuti da parte, per ogni grado">
              <Linea pts={ett.map((e, i): P2 => [i + 1, e ? Math.min(tetto * 2, e[0]) : NaN])} colore="var(--serie-1)" />
              <Linea pts={ett.map((e, i): P2 => [i + 1, e ? Math.min(tetto * 2, e[1]) : NaN])} colore="var(--serie-3)" />
              {ett.map((e, i) => e && <g key={i}><Punto x={i + 1} y={e[0]} r={i + 1 === g ? 6 : 4} colore="var(--serie-1)" /><Punto x={i + 1} y={e[1]} r={i + 1 === g ? 6 : 4} colore="var(--serie-3)" vuoto /></g>)}
            </Piano>
            <p className="flex flex-wrap gap-x-6 gap-y-1 text-[15.5px]">
              <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-(--serie-1)" /> punti usati</span>
              <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-full border-[2.5px] border-(--serie-3)" /> punti da parte</span>
              {mig >= 0 && <span>Il grado che sbaglia meno sui punti da parte è <b>{mig + 1}</b>.</span>}
            </p>
          </div>
        ) : undefined
      }
    />
  )
}
