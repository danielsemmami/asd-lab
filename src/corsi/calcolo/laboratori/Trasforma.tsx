import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Pick } from '../../../lesson/kit'
import { Curva, Maniglia, Nota, numTex, Piano, Punto, Tratto } from '../../../viz/Piano'
import { cond2, norma1, normaFro, normaInf, svd, tr } from '../num/matrici'
import { Banco, Valori, Voce } from './pezzi'

type P2 = [number, number]
const ESEMPI: { nome: string; c: [P2, P2] }[] = [
  { nome: 'Simmetrica', c: [[2, 1], [1, 2]] },
  { nome: 'Rotazione', c: [[0.8, 0.6], [-0.6, 0.8]] },
  { nome: 'Scorrimento', c: [[1, 0], [1.5, 1]] },
  { nome: 'Riflessione', c: [[0, 1], [1, 0]] },
  { nome: 'Proiezione', c: [[1, 0.5], [2, 1]] },
  { nome: 'Quasi singolare', c: [[2, 1], [2.1, 1.2]] },
]
type Strato = 'griglia' | 'cerchio' | 'auto' | 'singolari'
const GIRI = Array.from({ length: 97 }, (_, i) => (i / 96) * 2 * Math.PI)
const tondo = (v: number) => Math.round(v * 20) / 20

/** Una matrice 2 per 2 e quello che fa al piano. Le colonne si trascinano. */
export default function Trasforma() {
  const [[a, b], setC] = useState<[P2, P2]>(ESEMPI[0].c)
  const [s, setS] = useState<Strato>('cerchio')
  const [t, setT] = useState(1) // da identità a A
  const A = useMemo(() => [[a[0], b[0]], [a[1], b[1]]], [a, b])
  const m = (x: number, y: number): P2 => [(1 - t) * x + t * (a[0] * x + b[0] * y), (1 - t) * y + t * (a[1] * x + b[1] * y)]
  const f = useMemo(() => svd(A), [A])
  const det = a[0] * b[1] - a[1] * b[0]
  const traccia = a[0] + b[1]
  const delta = traccia * traccia - 4 * det
  const reali = delta >= -1e-9
  const lam = reali ? [(traccia + Math.sqrt(Math.max(0, delta))) / 2, (traccia - Math.sqrt(Math.max(0, delta))) / 2] : []
  const vettore = (l: number): P2 => {
    const [p, q] = [[b[0], l - a[0]], [l - b[1], a[1]]]
    const v = Math.hypot(...p) > Math.hypot(...q) ? p : q
    const n = Math.hypot(...v)
    return n < 1e-9 ? [1, 0] : [v[0] / n, v[1] / n]
  }
  const multipla = reali && Math.abs(lam[0] - lam[1]) < 1e-6
  const diagonale = Math.abs(a[1]) < 1e-9 && Math.abs(b[0]) < 1e-9
  const auto = reali ? (multipla ? (diagonale ? [[1, 0], [0, 1]] as P2[] : [vettore(lam[0])]) : lam.map(vettore)) : []
  const rho = reali ? Math.max(...lam.map(Math.abs)) : Math.sqrt(Math.abs(det))
  const k = cond2(A)
  const [v1, v2] = tr(f.V) as [P2, P2]
  const cosa: Record<Strato, string> = {
    griglia: Math.abs(det) < 0.03 ? 'Il determinante è zero e tutto il piano si schiaccia su una retta. Non si può più tornare indietro.' : `Ogni quadretto di area 1 diventa un parallelogramma di area $${numTex(Math.abs(det), 2)}$. ${det < 0 ? 'Il segno meno dice che il piano si è anche ribaltato.' : ''}`,
    cerchio: `Il cerchio di raggio 1 diventa un’ellisse con i semiassi lunghi $${numTex(f.s[0], 2)}$ e $${numTex(f.s[1], 2)}$. Sono i valori singolari, e il più lungo è $\\|A\\|_2$.`,
    auto: !reali ? 'Nessuna direzione resta al suo posto, perché gli autovalori sono complessi. Succede con le rotazioni.' : auto.length === 1 ? `C’è un solo autovalore, $${numTex(lam[0], 2)}$, e una sola direzione che non gira.` : `Sulle due rette colorate i vettori si allungano senza girare, di $${numTex(lam[0], 2)}$ e di $${numTex(lam[1], 2)}$.`,
    singolari: `$v_1$ e $v_2$ sono perpendicolari, e lo restano anche dopo. Diventano $${numTex(f.s[0], 2)}\\,u_1$ e $${numTex(f.s[1], 2)}\\,u_2$.`,
  }
  return (
    <Banco
      dice={cosa[s]}
      disegno={
        <>
        <Piano x={[-3.4, 3.4]} y={[-3, 3]} uguali forma={0.8} max={560} min={300} nome="Il piano trasformato dalla matrice">
          {s === 'griglia' && Array.from({ length: 13 }, (_, i) => i - 6).map((q) => (
            <g key={q}>
              <Curva pts={[m(q, -6), m(q, 6)]} colore="var(--serie-1)" spesso={q ? 1.2 : 2.4} opaca={q ? 0.55 : 1} />
              <Curva pts={[m(-6, q), m(6, q)]} colore="var(--serie-1)" spesso={q ? 1.2 : 2.4} opaca={q ? 0.55 : 1} />
            </g>
          ))}
          {s === 'griglia' && <Curva pts={[m(0, 0), m(1, 0), m(1, 1), m(0, 1), m(0, 0)]} colore="var(--serie-3)" riempi="rgb(244 197 74 / 0.45)" />}
          {s !== 'griglia' && (
            <>
              <Curva pts={GIRI.map((g): P2 => [Math.cos(g), Math.sin(g)])} colore="var(--color-edge)" spesso={1.6} tratti="4 5" />
              <Curva pts={GIRI.map((g) => m(Math.cos(g), Math.sin(g)))} colore="var(--serie-1)" spesso={2.8} riempi="rgb(10 126 164 / 0.12)" />
            </>
          )}
          {s === 'auto' && auto.map((v, i) => (
            <g key={i}>
              <Curva pts={[[-9 * v[0], -9 * v[1]], [9 * v[0], 9 * v[1]]]} colore={i ? 'var(--serie-4)' : 'var(--serie-5)'} spesso={2} opaca={0.6} />
              <Tratto da={[0, 0]} a={m(...v)} colore={i ? 'var(--serie-4)' : 'var(--serie-5)'} spesso={3.4} freccia />
              <Punto x={v[0]} y={v[1]} r={4.5} colore={i ? 'var(--serie-4)' : 'var(--serie-5)'} />
            </g>
          ))}
          {s === 'singolari' && [v1, v2].map((v, i) => {
            const w = m(...v)
            const c = i ? 'var(--serie-4)' : 'var(--serie-5)'
            return (
              <g key={i}>
                <Tratto da={[0, 0]} a={v} colore={c} spesso={2} tratti="5 4" />
                <Tratto da={[0, 0]} a={w} colore={c} spesso={3.4} freccia />
                {Math.hypot(...w) > 0.35 && <Nota x={w[0]} y={w[1]} colore={c} lato={w[1] >= 0 ? 'su' : 'giu'}>{t > 0.98 ? `\\sigma_${i + 1}u_${i + 1}` : `v_${i + 1}`}</Nota>}
              </g>
            )
          })}
          {(s === 'griglia' || s === 'cerchio') && (
            <>
              <Tratto da={[0, 0]} a={m(1, 0)} colore="var(--serie-2)" spesso={3} freccia />
              <Tratto da={[0, 0]} a={m(0, 1)} colore="var(--color-ink)" spesso={3} freccia />
            </>
          )}
          {t > 0.98 && (
            <>
              <Maniglia x={a[0]} y={a[1]} nome="Prima colonna della matrice" passo={0.1} colore="var(--serie-2)" su={(x, y) => setC([[tondo(x), tondo(y)], b])} limiti={{ x: [-3, 3], y: [-2.8, 2.8] }} />
              <Maniglia x={b[0]} y={b[1]} nome="Seconda colonna della matrice" passo={0.1} colore="var(--color-ink)" su={(x, y) => setC([a, [tondo(x), tondo(y)]])} limiti={{ x: [-3, 3], y: [-2.8, 2.8] }} />
            </>
          )}
        </Piano>
        <div className="mt-3">
          <Voce titolo="Matrici da provare">
            <div className="flex flex-wrap gap-2">
              {ESEMPI.map((e) => (
                <button key={e.nome} type="button" onClick={() => setC(e.c)} className="chip !px-3 !py-1.5 text-[15px]">{e.nome}</button>
              ))}
            </div>
          </Voce>
        </div>
        </>
      }
      comandi={
        <>
          <div className="text-[21px]">
            <M>{`A = \\begin{pmatrix} \\ink{b}{${numTex(a[0], 2)}} & ${numTex(b[0], 2)} \\\\ \\ink{b}{${numTex(a[1], 2)}} & ${numTex(b[1], 2)} \\end{pmatrix}`}</M>
          </div>
          <p className="-mt-2 text-[15.5px] text-ink-soft">Le due punte sul disegno sono le colonne di <M>A</M>. Trascinale.</p>
          <Voce titolo="Che cosa guardare">
            <Pick label="Che cosa guardare" value={s} onChange={setS} options={[{ id: 'cerchio', label: 'Cerchio' }, { id: 'griglia', label: 'Griglia' }, { id: 'auto', label: 'Autovettori' }, { id: 'singolari', label: 'Valori singolari' }]} />
          </Voce>
          <label className="block text-[15.5px] font-medium">
            Dal piano fermo a quello trasformato
            <input type="range" min={0} max={1} step={0.01} value={t} onChange={(e) => setT(Number(e.target.value))} className="mt-1 h-8 w-full" style={{ ['--fill' as string]: `linear-gradient(90deg, var(--accent) ${t * 100}%, #fff 0)` }} />
          </label>
          <Valori
            righe={[
              ['$\\det A$ e traccia', `$${numTex(det, 2)}$ e $${numTex(traccia, 2)}$`],
              ['Autovalori', reali ? `$${numTex(lam[0], 2)}$ e $${numTex(lam[1], 2)}$` : `$${numTex(traccia / 2, 2)} \\pm ${numTex(Math.sqrt(-delta) / 2, 2)}\\,i$`],
              ['$\\rho(A)$', `$${numTex(rho, 2)}$`],
              ['$\\|A\\|_1$ e $\\|A\\|_\\infty$', `$${numTex(norma1(A), 2)}$ e $${numTex(normaInf(A), 2)}$`],
              ['$\\|A\\|_2$ e $\\|A\\|_F$', `$${numTex(f.s[0], 2)}$ e $${numTex(normaFro(A), 2)}$`],
              ['$K_2(A)$', k > 1e6 ? '$\\infty$' : `$${numTex(k, 1)}$`],
            ]}
          />
        </>
      }
    />
  )
}
