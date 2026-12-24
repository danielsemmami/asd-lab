import { motion } from 'framer-motion'
import { useState } from 'react'
import { Colorato } from '../../../components/Codice'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { num, useLargo } from '../../../viz/Piano'
import { arange, linspace, ritaglia, stampa } from '../num/fette'

const Riga = ({ children }: { children: string }) => (
  <code className="block overflow-x-auto whitespace-pre rounded-md border border-line bg-paper px-3 py-2 font-code text-[15.5px]">
    <Colorato testo={children} />
  </code>
)
const Uscita = ({ children, shape }: { children: string; shape?: string }) => (
  <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
    <pre className="overflow-x-auto font-code text-[16px] font-medium leading-relaxed">{children}</pre>
    {shape && <span className="rounded-md bg-yellow-soft px-2.5 py-1 text-[15px]">shape <code className="font-code font-semibold">{shape}</code></span>}
  </div>
)

/** Griglia di numeri con righe e colonne numerate da zero. */
export function Tabella({ A, acceso, colori, piccola }: { A: number[][]; acceso?: (i: number, j: number) => boolean; colori?: (i: number, j: number) => string | undefined; piccola?: boolean }) {
  const lato = piccola ? 'h-9 min-w-9 text-[15px]' : 'h-11 min-w-11 sm:h-12 sm:min-w-12 text-[17px]'
  return (
    <div className="overflow-x-auto">
      <table className="border-separate border-spacing-1 tabular-nums">
        <thead>
          <tr>
            <th aria-hidden />
            {A[0]?.map((_, j) => <th key={j} className="text-[13px] font-medium text-lead">{j}</th>)}
          </tr>
        </thead>
        <tbody>
          {A.map((r, i) => (
            <tr key={i}>
              <th className="pr-1 text-[13px] font-medium text-lead">{i}</th>
              {r.map((v, j) => {
                const on = acceso?.(i, j)
                return (
                  <td key={j} className={`${lato} rounded-md border-[1.5px] px-2 text-center font-semibold transition-colors ${on ? 'border-ink bg-yellow' : 'border-line bg-white'}`} style={!on && colori ? { background: colori(i, j) } : undefined}>
                    {num(v, 2)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------------------------- A[righe, colonne] */
const A45 = [[10, 11, 12, 13, 14], [20, 21, 22, 23, 24], [30, 31, 32, 33, 34], [40, 41, 42, 43, 44]]
const PROVE: [string, string][] = [['1', '2'], [':', '1'], [':', '1:2'], ['-1', ':'], [':-1', '-1'], ['1:3', '::2'], ['::-1', '0:2'], ['1:-1', '3:3']]
export function Fette() {
  const [r, setR] = useState('1:3')
  const [c, setC] = useState('::2')
  const x = ritaglia(A45, r || ' ', c || ' ')
  const campo = (v: string, su: (s: string) => void, nome: string) => <input value={v} onChange={(e) => su(e.target.value.replace(/[^\d:\-−]/g, '').slice(0, 8))} aria-label={nome} spellCheck={false} className="field !w-[104px] !px-2 text-center font-mono !text-[18px]" />
  const parla = !x
    ? 'Così Python si lamenta. Usa un indice che esiste oppure una fetta come ~1:3~, ~:-1~ o ~::2~.'
    : x.shape === 'un numero'
      ? 'Due indici singoli, un numero solo.'
      : `Righe ${x.righe.length ? x.righe.join(', ') : 'nessuna'}. Colonne ${x.colonne.length ? x.colonne.join(', ') : 'nessuna'}. ${x.shape.endsWith(',)') ? 'Un indice singolo toglie il suo asse, quindi resta un vettore.' : 'Due fette conservano i due assi, quindi resta una matrice.'}`
  return (
    <Fig title="Che pezzo prendi?" hint="Scrivi quello che vuoi fra le parentesi quadre, prima le righe e poi le colonne. Si conta da zero." say={parla}>
      <div className="flex flex-wrap items-center gap-1.5 font-code text-[22px] font-semibold">
        A[{campo(r, setR, 'Righe')},{campo(c, setC, 'Colonne')}]
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {PROVE.map(([a, b]) => (
          <button key={a + b} type="button" onClick={() => { setR(a); setC(b) }} aria-pressed={r === a && c === b} className={`min-h-10 rounded-md border-[1.5px] border-line px-2.5 font-mono text-[14.5px] font-medium ${r === a && c === b ? 'bg-pine text-white' : 'bg-white hover:bg-paper'}`}>
            A[{a}, {b}]
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 items-start gap-x-8 gap-y-4 md:grid-cols-[auto_minmax(0,1fr)]">
        <Tabella A={A45} acceso={(i, j) => !!x && x.righe.includes(i) && x.colonne.includes(j)} />
        <div className="md:pt-7">{x && <Uscita shape={x.shape}>{stampa(x.val)}</Uscita>}</div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- linspace e arange */
export function Punti() {
  const [q, setQ] = useState<'lin' | 'ara'>('lin')
  const [a, setA] = useState(1)
  const [b, setB] = useState(6)
  const [n, setN] = useState(6)
  const [h, setH] = useState(1)
  const [ref, largo] = useLargo<HTMLDivElement>()
  const v = q === 'lin' ? linspace(a, b, n) : arange(a, b, h)
  const X = (t: number) => 24 + (t / 10) * (largo - 48)
  return (
    <Fig title="Due modi di mettere punti su un segmento" hint="Il primo vuole sapere quanti punti, il secondo vuole il passo. Guarda che fine fa l’estremo destro." say={q === 'lin' ? `${n} punti con tutti e due gli estremi. Il passo viene $\\dfrac{${b} - ${a}}{${n} - 1} = ${num((b - a) / (n - 1), 3)}$.` : v.length ? `Parte da ${a} e va avanti di ${h}. Si ferma prima di ${b}, che resta **escluso**.` : `Da ${a} a ${b} non c’è niente da prendere, l’array è vuoto.`}>
      <Pick label="Funzione" value={q} onChange={setQ} options={[{ id: 'lin', label: 'np.linspace' }, { id: 'ara', label: 'np.arange' }]} />
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <Slide label="inizio" value={a} min={0} max={9} onChange={setA} />
        <Slide label="fine" value={b} min={1} max={10} onChange={setB} />
        {q === 'lin' ? <Slide label="quanti punti" value={n} min={2} max={11} onChange={setN} /> : <Slide label="passo" value={h} min={0.5} max={4} step={0.5} onChange={setH} />}
      </div>
      <div ref={ref} className="mt-2">
        <svg width={largo} height={86} role="img" aria-label={`Punti ${v.join(', ')}`}>
          <line x1={X(0)} x2={X(10)} y1="42" y2="42" stroke="var(--color-edge)" strokeWidth="2" />
          <line x1={X(a)} x2={X(b)} y1="42" y2="42" stroke="var(--color-ink)" strokeWidth="6" strokeOpacity="0.18" />
          {Array.from({ length: 11 }, (_, k) => <text key={k} x={X(k)} y="74" textAnchor="middle" fontSize="14" fill="var(--color-lead)">{k}</text>)}
          {q === 'ara' && <circle cx={X(b)} cy="42" r="9" fill="#fff" stroke="var(--color-red)" strokeWidth="2.5" strokeDasharray="4 3" />}
          {v.map((t, i) => <motion.circle key={i} cy="42" r="8" fill="var(--color-segno)" stroke="#fff" strokeWidth="2" initial={false} animate={{ cx: X(t) }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} />)}
        </svg>
      </div>
      <Riga>{q === 'lin' ? `np.linspace(${a}, ${b}, ${n})` : `np.arange(${a}, ${b}, ${h})`}</Riga>
      <pre className="mt-2 overflow-x-auto font-code text-[16px] font-medium">[{v.map((t) => (q === 'lin' || h % 1 ? `${num(t, 2)}${Number.isInteger(+t.toFixed(2)) ? '.' : ''}` : String(t))).join('  ')}]</pre>
    </Fig>
  )
}

/* ------------------------------------------------- asse 0 e asse 1 */
const A3 = [[1, 2, 6], [3, 8, 4]]
export function Assi() {
  const [ax, setAx] = useState<'0' | '1' | 'no'>('0')
  const [op, setOp] = useState<'sum' | 'mean' | 'centra'>('sum')
  const [sel, setSel] = useState(0)
  const f = (v: number[]) => v.reduce((s, t) => s + t, 0) / (op === 'sum' ? 1 : v.length)
  const col = [0, 1, 2].map((j) => f(A3.map((r) => r[j])))
  const rig = A3.map(f)
  const asse = op === 'centra' ? '0' : ax
  const res = asse === '0' ? col : asse === '1' ? rig : [f(A3.flat())]
  const k = Math.min(sel, res.length - 1)
  const scritto = (v: number) => (op === 'sum' ? num(v) : num(v, 2) + (Number.isInteger(v) ? '.' : ''))
  const cod = op === 'centra' ? 'A - A.mean(axis=0)' : `A.${op}(${asse === 'no' ? '' : `axis=${asse}`})`
  const cent = A3.map((r) => r.map((v, j) => v - [2, 5, 5][j]))
  return (
    <Fig title="axis, l’asse che sparisce" hint="Tocca un risultato per vedere da quali numeri viene." say={op === 'centra' ? '~A~ ha shape ~(2, 3)~ e le medie hanno shape ~(3,)~. NumPy ripete le medie su ogni riga e sottrae. Si chiama **broadcasting**.' : asse === '0' ? '~axis=0~ scorre lungo le righe e le fa sparire. Resta un numero per ogni **colonna**.' : asse === '1' ? '~axis=1~ scorre lungo le colonne e le fa sparire. Resta un numero per ogni **riga**.' : 'Senza ~axis~ si usano tutti gli elementi.'}>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Pick label="Operazione" value={op} onChange={setOp} options={[{ id: 'sum', label: 'Somma' }, { id: 'mean', label: 'Media' }, { id: 'centra', label: 'Togli la media' }]} />
        {op !== 'centra' && <Pick label="Asse" value={ax} onChange={setAx} options={[{ id: '0', label: 'axis=0' }, { id: '1', label: 'axis=1' }, { id: 'no', label: 'nessuno' }]} />}
      </div>
      <div className="mt-4 grid grid-cols-1 items-start gap-x-8 gap-y-4 sm:grid-cols-[auto_minmax(0,1fr)]">
        <Tabella A={A3} acceso={(i, j) => (asse === '0' ? j === k : asse === '1' ? i === k : true)} />
        <div className="sm:pt-6">
          <Riga>{cod}</Riga>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Risultati">
            {res.map((v, i) => (
              <button key={i} type="button" onClick={() => setSel(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setSel(i)} aria-pressed={k === i} className={`h-12 min-w-14 rounded-md border-[1.5px] px-3 text-[18px] font-semibold tabular-nums ${k === i ? 'border-ink bg-yellow' : 'border-line bg-white'}`}>
                {scritto(v)}
              </button>
            ))}
          </div>
          {op === 'centra' && <div className="mt-3"><Tabella A={cent} piccola acceso={(_, j) => j === k} /></div>}
        </div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- trasposta e reshape */
const TINTE = ['var(--t-teal)', 'var(--t-rosa)', 'var(--t-giallo)', 'var(--t-viola)']
export function Forme() {
  const [t, setT] = useState(false)
  const [f, setF] = useState('2,6')
  const base = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
  const riga0 = (v: number) => Math.floor((v - 1) / 4)
  const X = t ? [0, 1, 2, 3].map((j) => base.map((r) => r[j])) : base
  const [m, n] = f.split(',').map(Number)
  const piatto = X.flat()
  const Y = Array.from({ length: m }, (_, i) => piatto.slice(i * n, (i + 1) * n))
  return (
    <Fig title="reshape legge per righe" hint="I colori sono le righe della matrice di partenza. Prova a trasporre prima di cambiare forma." say={`L’ordine di lettura è ~${piatto.join(' ')}~. ${t ? 'Dopo la trasposta le righe sono cambiate, quindi cambia anche l’ordine.' : 'La forma nuova si riempie riga per riga nello stesso ordine.'}`}>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Pick label="Partenza" value={t ? 't' : 'a'} onChange={(v) => setT(v === 't')} options={[{ id: 'a', label: 'A' }, { id: 't', label: 'A.T' }]} />
        <Pick label="Forma nuova" value={f} onChange={setF} options={['2,6', '4,3', '6,2', '1,12'].map((id) => ({ id, label: `(${id.replace(',', ', ')})` }))} />
      </div>
      <div className="mt-4 grid grid-cols-1 items-start gap-x-10 gap-y-5 md:grid-cols-[auto_minmax(0,1fr)]">
        <Tabella A={X} colori={(i, j) => TINTE[riga0(X[i][j])]} />
        <div>
          <Riga>{`A${t ? '.T' : ''}.reshape((${m}, ${n}))`}</Riga>
          <div className="mt-3"><Tabella A={Y} piccola colori={(i, j) => TINTE[riga0(Y[i][j])]} /></div>
        </div>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- tre prodotti diversi */
export function Prodotti() {
  const [q, setQ] = useState<'*' | '@' | 'outer'>('@')
  const [s, setS] = useState<[number, number]>([0, 1])
  const A = [[1, 2], [3, 4]]
  const B = [[5, 0], [1, 2]]
  const [u, v] = [[1, 2, 3], [10, 20]]
  const C = q === '*' ? A.map((r, i) => r.map((x, j) => x * B[i][j])) : q === '@' ? A.map((r) => [0, 1].map((j) => r[0] * B[0][j] + r[1] * B[1][j])) : u.map((a) => v.map((b) => a * b))
  const i = Math.min(s[0], C.length - 1)
  const j = Math.min(s[1], C[0].length - 1)
  const spiega = q === '*' ? `${A[i % 2][j]} \\cdot ${B[i % 2][j]} = ${C[i][j]}` : q === '@' ? `${A[i % 2][0]} \\cdot ${B[0][j]} + ${A[i % 2][1]} \\cdot ${B[1][j]} = ${C[i][j]}` : `u_${i + 1} v_${j + 1} = ${u[i]} \\cdot ${v[j]} = ${C[i][j]}`
  return (
    <Fig title="Tre prodotti da non confondere" hint="Tocca una casella del risultato e guarda quali numeri usa." say={q === '*' ? 'L’asterisco moltiplica casella per casella.' : q === '@' ? 'La chiocciola è il prodotto vero fra matrici, riga per colonna.' : 'Il prodotto esterno fa una tabella con tutte le coppie. Le righe sono tutte multiple di $v^T$, quindi il rango è 1.'}>
      <Pick label="Prodotto" value={q} onChange={setQ} options={[{ id: '*', label: 'A * B' }, { id: '@', label: 'A @ B' }, { id: 'outer', label: 'np.outer(u, v)' }]} />
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
        {q === 'outer' ? (
          <>
            <Tabella A={u.map((x) => [x])} acceso={(a) => a === i} />
            <Tabella A={[v]} acceso={(_, b) => b === j} />
          </>
        ) : (
          <>
            <Tabella A={A} acceso={(a, b) => a === i && (q === '@' || b === j)} />
            <Tabella A={B} acceso={(a, b) => b === j && (q === '@' || a === i)} />
          </>
        )}
        <span className="font-display text-[26px] font-semibold">=</span>
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${C[0].length}, minmax(48px, auto))` }}>
          {C.flatMap((r, a) => r.map((x, b) => (
            <button key={`${a}${b}`} type="button" onClick={() => setS([a, b])} aria-pressed={a === i && b === j} className={`h-12 rounded-md border-[1.5px] px-2 text-[17px] font-semibold tabular-nums ${a === i && b === j ? 'border-ink bg-yellow' : 'border-line bg-white'}`}>
              {x}
            </button>
          )))}
        </div>
      </div>
      <p className="mt-4 text-[18px]"><M>{spiega}</M></p>
    </Fig>
  )
}

/* ------------------------------------------------- if in una riga */
export function InUnaRiga() {
  const [x, setX] = useState(2)
  const caso = x > 0 ? 0 : x < 0 ? 1 : 2
  const parti = ['1 if x > 0', 'else -1 if x < 0', 'else 0']
  return (
    <Fig title="Una funzione in una riga" hint="Si legge da sinistra. La prima condizione vera decide il risultato." say={`Con $x = ${x}$ esce $${[1, -1, 0][caso]}$. ${['La prima condizione è vera e il resto non viene nemmeno guardato.', 'La prima condizione è falsa, la seconda è vera.', 'Le due condizioni sono false, quindi resta l’ultimo caso.'][caso]}`}>
      <code className="flex flex-wrap items-center gap-1.5 font-code text-[16px] sm:text-[18px]">
        <span><Colorato testo="segno = lambda x:" /></span>
        {parti.map((p, i) => (
          <motion.span key={p} animate={{ backgroundColor: i === caso ? '#f4c54a' : '#ffffff' }} className={`rounded-md border-[1.5px] px-2 py-1 ${i === caso ? 'border-ink [&_*]:!text-ink' : i > caso ? 'border-dashed border-lead' : 'border-line'}`}>
            <Colorato testo={p} />
          </motion.span>
        ))}
      </code>
      <div className="mt-4 max-w-sm">
        <Slide label="$x$" value={x} min={-5} max={5} onChange={setX} />
      </div>
    </Fig>
  )
}
