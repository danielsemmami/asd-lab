import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Pick, Slide } from '../../../lesson/kit'
import { Curva, Maniglia, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { eulero, euleroImplicito, type F2t } from '../num/ode'
import { Banco, CampoFunzione, useFunzione, Valori, Voce } from './pezzi'

type P2 = [number, number]
type Vista = 'e' | 'i' | 'due'
const ESEMPI: { s: string; y0: number; T: number; y: P2 }[] = [
  { s: '-y', y0: 1, T: 5, y: [-1.2, 1.8] },
  { s: '-15y', y0: 1, T: 1.5, y: [-1.6, 1.8] },
  { s: 'y(1 - y)', y0: 0.1, T: 8, y: [-0.4, 1.6] },
  { s: 't - y', y0: 1, T: 5, y: [-0.8, 4.6] },
  { s: 'y cos(t)', y0: 1, T: 10, y: [-0.4, 3.6] },
  { s: '-2t y', y0: 1, T: 3, y: [-0.8, 1.6] },
]
/** Passi piccolissimi con un metodo del quarto ordine: fa le veci della soluzione esatta. */
export function quasiEsatta(f: F2t, y0: number, T: number, n = 1500): P2[] {
  const h = T / n
  const out: P2[] = [[0, y0]]
  let y = y0
  for (let k = 0; k < n; k++) {
    const t = k * h
    const a = f(t, y)
    const b = f(t + h / 2, y + (h / 2) * a)
    const c = f(t + h / 2, y + (h / 2) * b)
    const d = f(t + h, y + h * c)
    y += (h / 6) * (a + 2 * b + 2 * c + d)
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) break
    out.push([t + h, y])
  }
  return out
}

/** Il campo delle pendenze e i passi di Eulero, su un'equazione scelta da chi prova. */
export default function Campo() {
  const F = useFunzione(ESEMPI[0].s, ['t', 'y'])
  const [e, setE] = useState(ESEMPI[0])
  const [y0, setY0] = useState(1)
  const [n, setN] = useState(8)
  const [v, setV] = useState<Vista>('e')
  const f = F.f.f as F2t
  const h = e.T / n
  const vera = useMemo(() => quasiEsatta(f, y0, e.T), [f, y0, e.T])
  const A = useMemo(() => eulero(f, 0, y0, h, n), [f, y0, h, n])
  const B = useMemo(() => euleroImplicito(f, 0, y0, h, n), [f, y0, h, n])
  const arriva = vera.length > 1500 ? vera[vera.length - 1][1] : NaN
  const err = (p: P2[]) => Math.abs(p[p.length - 1][1] - arriva)
  const [ea, eb] = [err(A), err(B)]
  // errore finale con passi sempre più corti
  const ordini = useMemo(() => [4, 8, 16, 32, 64, 128].map((k) => {
    const q = eulero(f, 0, y0, e.T / k, k)
    return [e.T / k, Math.abs(q[k][1] - arriva)] as P2
  }), [f, y0, e.T, arriva])
  const esplode = A.some((p) => !Number.isFinite(p[1]) || Math.abs(p[1]) > 40 * Math.max(1, Math.abs(y0)))
  const X: P2 = [0, e.T]
  const frecce = useMemo(() => {
    const out: { da: P2; a: P2 }[] = []
    const [nx, ny] = [16, 11]
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const [t, y] = [((i + 0.5) / nx) * e.T, e.y[0] + ((j + 0.5) / ny) * (e.y[1] - e.y[0])]
      const m = f(t, y)
      if (!Number.isFinite(m)) continue
      // lunghezza uguale sullo schermo, qualunque sia la pendenza
      const [sx, sy] = [e.T / nx, (e.y[1] - e.y[0]) / ny]
      const q = (m * sx) / sy
      const k = 0.36 / Math.hypot(1, q * 0.8)
      out.push({ da: [t - k * sx, y - k * m * sx], a: [t + k * sx, y + k * m * sx] })
    }
    return out
  }, [f, e])
  const quale = v === 'i' ? eb : ea
  const dice = esplode && v !== 'i' ? `Con $h = ${numTex(h, 3)}$ il metodo esplicito rimbalza e si allontana. ${v === 'due' ? 'Quello implicito resta tranquillo.' : 'Accorcia il passo, oppure prova quello implicito.'}` : Number.isFinite(quale) ? `Con $h = ${numTex(h, 3)}$ si arriva in fondo con un errore di $${numTex(quale, 4)}$${v === 'due' ? ` con il metodo esplicito e di $${numTex(eb, 4)}$ con quello implicito` : ''}. Dimezzando il passo si dimezza anche lui.` : 'Questa soluzione cresce troppo per stare nel foglio.'
  return (
    <Banco
      dice={dice}
      disegno={
        <>
          <Piano x={X} y={e.y} forma={0.66} max={500} min={270} etX="t" etY="y" nome="Campo delle pendenze con la soluzione e i passi di Eulero">
            {frecce.map((q, i) => <Tratto key={i} da={q.da} a={q.a} colore="var(--color-edge)" spesso={1.5} opaca={0.45} />)}
            <Curva pts={vera} colore="var(--color-ink)" spesso={3} />
            {v !== 'i' && <><Curva pts={A} colore="var(--serie-2)" spesso={2.4} />{n <= 60 && A.map((p, i) => <Punto key={i} x={p[0]} y={p[1]} r={4.2} colore="var(--serie-2)" />)}</>}
            {v !== 'e' && <><Curva pts={B} colore="var(--serie-1)" spesso={2.4} />{n <= 60 && B.map((p, i) => <Punto key={i} x={p[0]} y={p[1]} r={4.2} colore="var(--serie-1)" />)}</>}
            <Maniglia x={0} y={y0} asse="y" nome="Valore iniziale" su={(_, y) => setY0(Number(y.toFixed(2)))} colore="var(--color-ink)" passo={0.05} />
          </Piano>
          <p className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-[15.5px]">
            <span className="flex items-center gap-2"><i className="h-1 w-6 rounded-full bg-ink" /> soluzione</span>
            {v !== 'i' && <span className="flex items-center gap-2"><i className="h-1 w-6 rounded-full bg-(--serie-2)" /> Eulero esplicito</span>}
            {v !== 'e' && <span className="flex items-center gap-2"><i className="h-1 w-6 rounded-full bg-(--serie-1)" /> Eulero implicito</span>}
          </p>
        </>
      }
      comandi={
        <>
          <CampoFunzione nome="y' = f(t, y)" stato={F} esempi={ESEMPI} onScelta={(s) => { const x = ESEMPI.find((q) => q.s === s)!; setE(x); setY0(x.y0) }} />
          <Voce titolo="Metodo">
            <Pick label="Metodo" value={v} onChange={setV} options={[{ id: 'e', label: 'Esplicito' }, { id: 'i', label: 'Implicito' }, { id: 'due', label: 'Tutti e due' }]} />
          </Voce>
          <Slide label="numero di passi" value={n} min={2} max={80} onChange={setN} />
          <Valori righe={[['Passo $h$', `$${numTex(h, 4)}$`], ['Valore iniziale $y_0$', `$${numTex(y0, 2)}$`], ['Soluzione alla fine', Number.isFinite(arriva) ? `$${numTex(arriva, 5)}$` : 'fuori dal foglio'], ['Errore esplicito', `$${numTex(ea, 5)}$`], ['Errore implicito', `$${numTex(eb, 5)}$`]]} />
        </>
      }
      sotto={
        Number.isFinite(arriva) && ordini.every((q) => Number.isFinite(q[1])) ? (
          <div>
            <h3 className="font-display text-[1.12rem] font-semibold">Che cosa succede dimezzando il passo</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="text-left text-[16px] tabular-nums">
                <thead><tr className="border-b border-line">{['passi', 'h', 'errore alla fine', 'rispetto a prima'].map((s) => <th key={s} className="py-1.5 pr-4 align-bottom font-semibold sm:pr-8">{s === 'h' ? <M>h</M> : s}</th>)}</tr></thead>
                <tbody>
                  {ordini.map(([k, er], i) => (
                    <tr key={k} className="border-b border-line/60">
                      <td className="whitespace-nowrap py-1.5 pr-4 sm:pr-8">{4 * 2 ** i}</td>
                      <td className="whitespace-nowrap py-1.5 pr-4 sm:pr-8">{num(k, 4)}</td>
                      <td className="whitespace-nowrap py-1.5 pr-4 sm:pr-8">{num(er, 6)}</td>
                      <td className="whitespace-nowrap py-1.5 pr-4 sm:pr-8">{i && ordini[i - 1][1] ? `× ${num(er / ordini[i - 1][1], 2)}` : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : undefined
      }
    />
  )
}
