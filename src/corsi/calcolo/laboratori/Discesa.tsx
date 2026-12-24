import { useMemo, useState } from 'react'
import { M, T } from '../../../components/Tex'
import { Pick, Slide } from '../../../lesson/kit'
import { makeRng } from '../../../lib/rng'
import { Curva, numTex, Piano, Punto } from '../../../viz/Piano'
import { Mappa } from '../componenti/Mappa'
import { armijo, PAESAGGI } from '../num/ottimo'
import { Banco, CampoFunzione, useFunzione, Valori, Voce } from './pezzi'

type P2 = [number, number]
type Metodo = 'costante' | 'armijo' | 'inerzia' | 'rumore'
const METODI: { id: Metodo; label: string; che: string }[] = [
  { id: 'costante', label: 'Passo costante', che: 'Sempre lo stesso passo, lungo la direzione opposta al gradiente.' },
  { id: 'armijo', label: 'Armijo', che: 'Parte da un passo lungo e lo dimezza finché la funzione scende abbastanza.' },
  { id: 'inerzia', label: 'Con inerzia', che: 'Si ricorda della velocità di prima, come una biglia pesante. Nelle valli strette aiuta.' },
  { id: 'rumore', label: 'Stocastico', che: 'Il gradiente è stimato male a ogni passo. Il passo si accorcia piano piano per calmare il rumore.' },
]
const ESEMPI = [{ s: 'x^2 + 3y^2' }, { s: 'x^2 y^2 + (x - 1)^2 + y^2/4' }, { s: 'sin(x) + cos(2y) + x^2/8 + y^2/8' }, { s: '(1 - x)^2 + 5(y - x^2)^2' }]

export default function Discesa() {
  const F = useFunzione(ESEMPI[0].s, ['x', 'y'])
  const [id, setId] = useState('valle')
  const [met, setMet] = useState<Metodo>('costante')
  const [alfa, setAlfa] = useState(0.15)
  const [da, setDa] = useState<P2>([-2.6, 1])
  const mia = id === 'mia'
  const base = PAESAGGI.find((p) => p.id === id)
  const { f, d } = F.f
  const p = useMemo(() => base ?? { id: 'mia', nome: 'la tua funzione', f, g: (x: number, y: number) => d(x, y) as P2, x: [-3, 3] as P2, y: [-2, 2] as P2, minimi: [], tex: F.f.tex, da: [-2, 1.2] as P2, alfa: 0.1 }, [base, f, d, F.f.tex])
  const { pts, passi } = useMemo(() => {
    const pts: P2[] = [da]
    const passi: number[] = []
    const r = makeRng(12)
    let v: P2 = [0, 0]
    for (let k = 0; k < 250; k++) {
      const [x, y] = pts[k]
      const g = p.g(x, y)
      if (!(Math.hypot(...g) > 1e-4) || Math.hypot(x, y) > 60) break
      let a = alfa
      if (met === 'armijo') a = armijo((q) => p.f(q[0], q[1]), (q) => p.g(q[0], q[1]), [x, y], Math.max(alfa, 0.01) * 8).alfa
      if (met === 'rumore') {
        a = alfa / (1 + k / 25)
        const s = 0.55 * Math.max(0.6, Math.hypot(...g))
        g[0] += s * (2 * r.next() - 1)
        g[1] += s * (2 * r.next() - 1)
      }
      if (met === 'inerzia') {
        v = [0.8 * v[0] - a * g[0], 0.8 * v[1] - a * g[1]]
        pts.push([x + v[0], y + v[1]])
      } else pts.push([x - a * g[0], y - a * g[1]])
      passi.push(a)
      if (!Number.isFinite(pts[k + 1][0] + pts[k + 1][1])) break
    }
    return { pts, passi }
  }, [p, da, alfa, met])
  const fine = pts[pts.length - 1]
  const g = Math.hypot(...p.g(...fine))
  const via = !Number.isFinite(g) || Math.hypot(...fine) > 50
  const vals = pts.map((q) => p.f(...q))
  const basso = Math.min(...vals.filter(Number.isFinite), ...p.minimi.map((m) => p.f(...m)))
  const quota = vals.map((v, k): P2 => [k, Math.max(1e-8, v - basso)])
  const top = Math.max(1e-3, Math.min(1e6, Math.max(...quota.map((q) => (Number.isFinite(q[1]) ? q[1] : 0)))))
  const vicino = p.minimi.find((m) => Math.hypot(m[0] - fine[0], m[1] - fine[1]) < 0.05)
  const zero = (v: number) => (Math.abs(v) < 5e-4 ? 0 : v)
  const dice = via ? `Con $\\alpha = ${numTex(alfa, 3)}$ ogni passo porta più in alto di prima e gli iterati scappano.` : met === 'rumore' ? `Il percorso trema perché ogni gradiente è un po’ sbagliato. Alla fine è a $(${numTex(fine[0], 2)},\\ ${numTex(fine[1], 2)})$.` : g <= 1e-4 ? `Fermo dopo ${pts.length - 1} passi in $(${numTex(zero(fine[0]), 3)},\\ ${numTex(zero(fine[1]), 3)})$, dove il gradiente è praticamente zero.${p.minimi.length > 1 && vicino ? ' Da un’altra partenza poteva finire nell’altra conca.' : ''}` : `Dopo ${pts.length - 1} passi il gradiente vale ancora $${numTex(g, 3)}$.`
  const top0 = p.id === 'banana' ? 0.05 : base?.L ? 2.2 / base.L : 0.6
  const scegli = (v: string) => {
    setId(v)
    const n = PAESAGGI.find((q) => q.id === v)
    setDa(n?.da ?? [-2, 1.2])
    setAlfa(n?.alfa ?? 0.1)
  }
  return (
    <Banco
      dice={dice}
      disegno={
        <>
          <Mappa p={p} tracce={[{ pts, colore: 'var(--color-segno)' }]} da={da} su={(x, y) => setDa([Number(x.toFixed(2)), Number(y.toFixed(2))])} arrivi forma={0.68} max={520} min={270} />
          <p className="mt-1 text-[15px] text-ink-soft">Tocca la mappa per scegliere da dove partire. Dove il colore è scuro la funzione è bassa.</p>
        </>
      }
      comandi={
        <>
          <Voce titolo="Funzione">
            <Pick label="Funzione" value={id} onChange={scegli} options={[...PAESAGGI.map((q) => ({ id: q.id, label: q.nome })), { id: 'mia', label: 'Scrivila tu' }]} />
            {mia ? <div className="mt-3"><CampoFunzione nome="f(x, y)" stato={F} esempi={ESEMPI} /></div> : <p className="mt-3 text-[17px]"><M>{`f(x, y) = ${p.tex}`}</M></p>}
          </Voce>
          <Voce titolo="Metodo">
            <Pick label="Metodo" value={met} onChange={setMet} options={METODI} />
            <p className="mt-2 text-[15.5px] text-ink-soft">{METODI.find((m) => m.id === met)!.che}</p>
          </Voce>
          <Slide label={met === 'armijo' ? 'primo passo provato' : 'passo $\\alpha$'} value={Math.min(alfa, top0)} min={top0 / 100} max={top0} step={top0 / 100} onChange={setAlfa} show={(met === 'armijo' ? Math.max(alfa, 0.01) * 8 : alfa).toFixed(3)} />
          <Valori righe={[['Passi fatti', String(pts.length - 1)], ['$f$ all’inizio', `$${numTex(vals[0], 3)}$`], ['$f$ alla fine', `$${numTex(vals[vals.length - 1], 5)}$`], ...(met === 'armijo' && passi.length ? [['Passi accettati', `da $${numTex(Math.min(...passi), 4)}$ a $${numTex(Math.max(...passi), 4)}$`] as [string, string]] : []), ...(base?.L ? [['Limite per il passo costante', `$${numTex(2 / base.L, 3)}$`, '$2/\\lambda_{\\max}$'] as [string, string, string]] : [])]} />
        </>
      }
      sotto={
        <div>
          <h3 className="font-display text-[1.12rem] font-semibold">Quanto manca al fondo</h3>
          <Piano x={[0, Math.max(5, pts.length - 1)]} y={[Math.max(1e-8, Math.min(...quota.map((q) => q[1]), 1e-2)), top * 1.5]} logY forma={0.36} min={190} max={240} etX="k" nome="Distanza dal valore minimo a ogni passo, in scala logaritmica">
            <Curva pts={quota} colore="var(--color-segno)" spesso={2.6} />
            {quota.length < 60 && quota.map((q) => <Punto key={q[0]} x={q[0]} y={q[1]} r={3.4} />)}
          </Piano>
          <p className="text-[15px] text-ink-soft"><T s="In verticale c’è $f(x_k) - f_{\min}$ in scala logaritmica. Una discesa dritta vuol dire convergenza lineare." /></p>
        </div>
      }
    />
  )
}
