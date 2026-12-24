import { SkipForward, StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Pick } from '../../../lesson/kit'
import { Curva, Maniglia, num, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { Banco, CampoFunzione, Ricomincia, useFunzione, Voce } from './pezzi'

type Metodo = 'bisezione' | 'newton' | 'secanti' | 'fisso'
const NOMI: Record<Metodo, string> = { bisezione: 'Bisezione', newton: 'Newton', secanti: 'Secanti', fisso: 'Punto fisso' }
const ESEMPI: { s: string; g: string; a: number; b: number; x: [number, number]; y: [number, number] }[] = [
  { s: 'x^2 - 2', g: '(x + 2/x)/2', a: 1, b: 2.6, x: [-1, 3.2], y: [-3, 7] },
  { s: 'cos(x) - x', g: 'cos(x)', a: 0, b: 1.6, x: [-1, 3], y: [-3.4, 2] },
  { s: 'x^3 + 4x^2 - 10', g: 'sqrt(10/(x + 4))', a: 1, b: 2, x: [-0.5, 2.8], y: [-14, 30] },
  { s: 'e^x - 3x', g: 'e^x/3', a: 0, b: 1.1, x: [-0.6, 2.2], y: [-1.4, 3.4] },
  { s: 'x^3 - 2x + 2', g: 'x^3 - x + 2', a: -2.4, b: 0.2, x: [-2.8, 2], y: [-8, 7] },
]
const cifra = (v: number) => (Number.isFinite(v) ? (Math.abs(v) >= 1e6 || (v !== 0 && Math.abs(v) < 1e-4) ? v.toExponential(2) : v.toFixed(8).replace(/0+$/, '').replace(/\.$/, '')) : 'non esiste')

interface Passo { x: number; e: number; a?: number; b?: number }
/** Quattro modi per trovare uno zero, su una funzione scelta da chi prova. */
export default function Zeri() {
  const F = useFunzione(ESEMPI[0].s)
  const G = useFunzione(ESEMPI[0].g)
  const [vista, setVista] = useState(ESEMPI[0])
  const [met, setMet] = useState<Metodo>('newton')
  const [ab, setAb] = useState<[number, number]>([1, 2.6])
  const [n, setN] = useState(1)
  const { f, d } = F.f
  const g = G.f.f
  const passi = useMemo((): Passo[] => {
    const out: Passo[] = []
    const metti = (x: number, prima: number, extra = {}) => out.push({ x, e: Math.abs(x - prima), ...extra })
    if (met === 'bisezione') {
      let [a, b] = [Math.min(...ab), Math.max(...ab)]
      if (!(f(a) * f(b) < 0)) return []
      for (let k = 0; k < 40; k++) {
        const c = (a + b) / 2
        out.push({ x: c, e: (b - a) / 2, a, b })
        if (f(c) === 0 || (b - a) / 2 < 1e-9) break
        if (f(a) * f(c) < 0) b = c
        else a = c
      }
      return out
    }
    let x = ab[1]
    let p = ab[0]
    out.push({ x, e: NaN })
    for (let k = 0; k < 40; k++) {
      const nuovo = met === 'newton' ? x - f(x) / d(x)[0] : met === 'fisso' ? g(x) : x - (f(x) * (x - p)) / (f(x) - f(p))
      if (!Number.isFinite(nuovo) || Math.abs(nuovo) > 1e7) {
        out.push({ x: nuovo, e: NaN })
        break
      }
      metti(nuovo, x)
      ;[p, x] = [x, nuovo]
      if (out[out.length - 1].e < 1e-12) break
    }
    return out
  }, [met, ab, f, d, g])
  const visti = passi.slice(0, n)
  const ult = visti[visti.length - 1]
  const fine = n >= passi.length
  const residuo = ult ? (met === 'fisso' ? Math.abs(g(ult.x) - ult.x) : Math.abs(f(ult.x))) : NaN
  const trovato = passi.length > 0 && Number.isFinite(passi[passi.length - 1].x) && (met === 'bisezione' || passi[passi.length - 1].e < 1e-9)
  const [X, Y] = [vista.x, vista.y]
  const mostra = met === 'fisso' ? ([X[0], X[1]] as [number, number]) : Y
  const riparti = () => setN(1)
  const usa = (e: (typeof ESEMPI)[number]) => {
    G.setTesto(e.g)
    setVista(e)
    setAb([e.a, e.b])
    setN(1)
  }
  const dice = !passi.length ? 'Agli estremi la funzione ha lo stesso segno, quindi la bisezione non può partire. Sposta uno dei due.' : !ult || !Number.isFinite(ult.x) ? 'Qui il conto si rompe. La derivata è zero o si divide per zero.' : fine && trovato ? `${met === 'bisezione' ? 'Dopo' : 'Trovato in'} ${met === 'bisezione' ? visti.length : visti.length - 1} passi ${met === 'bisezione' ? 'l’errore è sotto un miliardesimo. Lo zero è' : 'lo zero'} $${numTex(ult.x, 8)}$.` : fine ? `Dopo ${visti.length - 1} passi non si è fermato. ${Math.abs(ult.x) > 1e3 ? 'Gli iterati scappano via.' : 'Gli iterati girano in tondo senza avvicinarsi.'}` : `$x_{${met === 'bisezione' ? n : n - 1}} = ${numTex(ult.x, 6)}$, ${met === 'bisezione' ? `e l’errore è al massimo $${numTex(ult.e, 6)}$` : `e $${met === 'fisso' ? '|g(x) - x|' : '|f(x)|'}$ vale $${numTex(residuo, 6)}$`}.`
  return (
    <Banco
      dice={dice}
      disegno={
        <>
          <Piano x={X} y={mostra} forma={0.68} max={500} min={280} nome={`Grafico della funzione con i passi del metodo ${NOMI[met]}`}>
            {met === 'fisso' ? (
              <>
                <Curva f={(x) => x} colore="var(--color-edge)" spesso={2} />
                <Curva f={g} colore="var(--color-ink)" spesso={3} n={400} />
                {visti.slice(1).map((q, i) => (
                  <g key={i}>
                    <Tratto da={[visti[i].x, i ? visti[i].x : 0]} a={[visti[i].x, q.x]} colore="var(--serie-2)" spesso={2} />
                    <Tratto da={[visti[i].x, q.x]} a={[q.x, q.x]} colore="var(--serie-2)" spesso={2} />
                  </g>
                ))}
              </>
            ) : (
              <>
                {met === 'bisezione' && ult && <Tratto da={[ult.a!, 0]} a={[ult.b!, 0]} colore="var(--serie-3)" spesso={9} opaca={0.6} />}
                <Curva f={f} colore="var(--color-ink)" spesso={3} n={500} />
                {met === 'newton' && visti.slice(1).map((q, i) => (
                  <g key={i} opacity={i === visti.length - 2 ? 1 : 0.35}>
                    <Tratto da={[visti[i].x, 0]} a={[visti[i].x, f(visti[i].x)]} colore="var(--color-edge)" spesso={1.6} tratti="4 4" />
                    <Tratto da={[visti[i].x, f(visti[i].x)]} a={[q.x, 0]} colore="var(--serie-2)" spesso={2.4} />
                  </g>
                ))}
                {met === 'secanti' && visti.slice(1).map((q, i) => {
                  const p = i ? visti[i - 1].x : ab[0]
                  return <g key={i} opacity={i === visti.length - 2 ? 1 : 0.35}><Curva pts={[[p, f(p)], [visti[i].x, f(visti[i].x)], [q.x, 0]]} colore="var(--serie-2)" spesso={2.2} /><Punto x={p} y={f(p)} r={4} colore="var(--color-ink)" nelGruppo /></g>
                })}
              </>
            )}
            {visti.map((q, i) => <Punto key={i} x={q.x} y={0} r={i === visti.length - 1 ? 7 : 4} colore={i === visti.length - 1 ? 'var(--serie-2)' : 'var(--serie-1)'} />)}
            {n === 1 && (met === 'bisezione' || met === 'secanti') && <Maniglia x={ab[0]} y={0} asse="x" nome="Primo estremo" su={(x) => { setAb([Number(x.toFixed(2)), ab[1]]); riparti() }} colore="var(--serie-1)" />}
            {n === 1 && <Maniglia x={ab[1]} y={0} asse="x" nome={met === 'bisezione' ? 'Secondo estremo' : 'Punto di partenza'} su={(x) => { setAb([ab[0], Number(x.toFixed(2))]); riparti() }} />}
          </Piano>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => setN(Math.min(passi.length, n + 1))} disabled={fine} className="btn btn-pink"><StepForward size={18} /> Un passo</button>
            <button type="button" onClick={() => setN(passi.length)} disabled={fine} className="btn"><SkipForward size={18} /> Fino alla fine</button>
            <Ricomincia onClick={riparti} />
          </div>
        </>
      }
      comandi={
        <>
          <CampoFunzione nome="f(x)" stato={F} esempi={ESEMPI} onScelta={(s) => usa(ESEMPI.find((e) => e.s === s)!)} />
          <Voce titolo="Metodo">
            <Pick label="Metodo" value={met} onChange={(m) => { setMet(m); riparti() }} options={(Object.keys(NOMI) as Metodo[]).map((m) => ({ id: m, label: NOMI[m] }))} />
          </Voce>
          {met === 'fisso' && <CampoFunzione nome="g(x),\ \text{con } g(x) = x \text{ negli zeri di } f" stato={G} />}
          <p className="text-[15.5px] text-ink-soft">{met === 'bisezione' ? 'Trascina i due estremi. La funzione deve avere segni opposti.' : met === 'secanti' ? 'Come Newton, ma al posto della derivata usa la retta per gli ultimi due punti. Trascina i due punti di partenza.' : 'Trascina il punto di partenza sull’asse.'}</p>
          <div className="max-h-[280px] overflow-auto rounded-(--radius-scheda) border border-line" tabIndex={0} aria-label="Tabella dei passi">
            <table className="w-full text-left text-[15.5px] tabular-nums">
              <thead className="sticky top-0 bg-paper-deep">
                <tr>
                  <th className="px-3 py-2 font-semibold"><M>k</M></th>
                  <th className="px-3 py-2 font-semibold"><M>x_k</M></th>
                  <th className="px-3 py-2 font-semibold">{met === 'bisezione' ? 'errore massimo' : <M>{'|x_k - x_{k-1}|'}</M>}</th>
                </tr>
              </thead>
              <tbody>
                {visti.map((q, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="px-3 py-1.5">{met === 'bisezione' ? i + 1 : i}</td>
                    <td className="px-3 py-1.5">{cifra(q.x).replace('-', '−')}</td>
                    <td className="px-3 py-1.5">{Number.isNaN(q.e) ? '' : num(q.e, 6)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
    />
  )
}
