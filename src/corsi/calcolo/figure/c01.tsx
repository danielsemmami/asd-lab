import { motion } from 'framer-motion'
import { Dices, Repeat, RotateCcw, StepForward } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, Pick, Slide } from '../../../lesson/kit'
import { celebrate } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { Curva, Maniglia, Nota, Piano, Punto, num, numTex, useLargo } from '../../../viz/Piano'
import { cardinalita, moltiplicazioni, positivi } from '../num/binario'
import { conto, type Op } from '../num/conto'
import { cifre, dec, esp, fl, normaTex, numero, testo, type Modo } from '../num/decimale'

/* ------------------------------------------------ interruttori in base 2 */
const PESI = [128, 64, 32, 16, 8, 4, 2, 1, 0.5, 0.25, 0.125, 0.0625]
export function Interruttori() {
  const [on, setOn] = useState<boolean[]>(() => PESI.map((p) => [8, 2, 1, 0.25].includes(p)))
  const [meta, setMeta] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const v = PESI.reduce((s, p, i) => s + (on[i] ? p : 0), 0)
  const usati = PESI.filter((_, i) => on[i])
  const fatto = meta !== null && v === meta
  const tocca = (i: number) => {
    if (fatto) return
    const n = on.map((x, j) => (i === j ? !x : x))
    setOn(n)
    if (meta !== null && PESI.reduce((s, p, k) => s + (n[k] ? p : 0), 0) === meta) celebrate(box.current, 0.5)
  }
  const nuova = () => {
    const r = makeRng()
    setOn(PESI.map(() => false))
    setMeta(r.int(9, 200) + (r.next() < 0.6 ? r.pick([0.5, 0.25, 0.75, 0.625, 0.375, 0.125]) : 0))
  }
  const cifra = (i: number) => (
    <button key={PESI[i]} type="button" aria-pressed={on[i]} onClick={() => tocca(i)} className="group flex min-w-0 flex-1 flex-col items-stretch gap-1">
      <span className="relative grid h-14 place-items-center overflow-hidden rounded-md border-[1.5px] border-edge bg-white font-display text-[24px] font-semibold sm:h-16 sm:text-[30px]">
        <motion.span className="absolute inset-0 bg-yellow" initial={false} animate={{ y: on[i] ? '0%' : '101%' }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
        <span className="relative">{on[i] ? 1 : 0}</span>
      </span>
      <span className="sr-only"> cifra che vale </span>
      <span className={`text-center tabular-nums ${String(PESI[i]).length > 4 ? 'text-[12px]' : 'text-[13px] sm:text-[14.5px]'} ${on[i] ? 'font-bold' : 'text-lead'}`}>{PESI[i]}</span>
    </button>
  )
  return (
    <Fig title="Accendi le cifre" hint="Ogni cifra vale il doppio di quella alla sua destra. Accendine qualcuna e guarda che numero viene, oppure fatti dare un numero da comporre." say={fatto ? `Fatto, $${numTex(meta!, 4)} = (${bin(on)})_2$.` : meta !== null ? `Devi arrivare a $${numTex(meta, 4)}$. ${v === 0 ? 'Comincia dalla potenza di 2 più grande che ci sta.' : v < meta ? `Mancano ancora $${numTex(meta - v, 4)}$.` : `Hai superato di $${numTex(v - meta, 4)}$, spegni qualcosa.`}` : `$(${bin(on)})_2 = ${usati.length ? usati.join(' + ') + (usati.length > 1 ? ` = ${v}` : '') : '0'}$`}>
      <div ref={box} className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-2">
        <div className="flex flex-[8] gap-1.5">{PESI.slice(0, 8).map((_, i) => cifra(i))}</div>
        <div className="flex flex-[4.4] items-start gap-1.5">
          <span className="w-3 pt-6 text-center font-display text-[30px] font-bold leading-none sm:pt-8" aria-label="virgola">.</span>
          {PESI.slice(8).map((_, i) => cifra(i + 8))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" onClick={nuova} className="btn btn-sm btn-yellow">
          <Dices size={17} /> {meta === null ? 'Dammi un numero' : 'Un altro numero'}
        </button>
        <button type="button" onClick={() => { setOn(PESI.map(() => false)); setMeta(null) }} className="btn btn-sm">
          <RotateCcw size={15} /> Spegni tutto
        </button>
      </div>
    </Fig>
  )
}
const bin = (on: boolean[]) => {
  const i = on.slice(0, 8).map(Number).join('').replace(/^0+(?=\d)/, '')
  const f = on.slice(8).map(Number).join('').replace(/0+$/, '')
  return f ? `${i}.${f}` : i
}

/* ------------------------------------------------- raddoppi e periodo */
export function Raddoppi() {
  const [x, setX] = useState('0.35')
  const [n, setN] = useState(1)
  const [mio, setMio] = useState('')
  const { passi, periodo, finita } = useMemo(() => moltiplicazioni(x, 26), [x])
  const fine = n >= passi.length
  const cambia = (v: string) => {
    setX(v)
    setN(1)
  }
  const c = passi.slice(0, n).map((p) => p.cifra).join('')
  const scritto = fine ? (periodo !== null ? `0.${c.slice(0, periodo)}\\overline{${c.slice(periodo)}}` : `0.${c}${finita ? '' : '\\ldots'}`) : `0.${c}\\ldots`
  const say = !fine ? `Finora $${x} = (${scritto})_2$. Raddoppia quello che resta e leggi la prossima cifra.` : periodo !== null ? `Il resto $${passi[periodo].x}$ era già comparso, quindi da lì le cifre si ripetono per sempre. $${x} = (${scritto})_2$` : finita ? `Il resto è zero e le cifre sono finite. $${x} = (${scritto})_2$` : `Dopo ${passi.length} cifre il periodo non è ancora comparso. Con altri numeri arriva prima.`
  return (
    <Fig title="Raddoppia e leggi la cifra" hint="La parte intera del doppio è la cifra successiva. Quello che resta dopo la virgola si raddoppia di nuovo." say={say}>
      <div className="flex flex-wrap items-end gap-3">
        <Pick label="Numero" value={x} onChange={cambia} options={['0.35', '0.3', '0.625', '0.1', '0.8125'].map((id) => ({ id, label: `$${id}$` }))} />
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); const v = mio.replace(',', '.'); if (/^0?\.\d{1,5}$/.test(v) && Number(v) > 0) cambia(v[0] === '.' ? `0${v}` : v) }}>
          <label className="text-[14px] font-semibold">
            Un numero tuo
            <input value={mio} onChange={(e) => setMio(e.target.value)} inputMode="text" placeholder="0.45" className="field mt-1 block w-28 !text-[17px]" />
          </label>
          <button className="btn btn-sm">Prova</button>
        </form>
      </div>
      <ol className="mt-4 flex flex-col gap-1">
        {passi.slice(0, n).map((p, i) => {
          const nelPeriodo = fine && periodo !== null && i >= periodo
          return (
            <motion.li key={`${x}${i}`} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} className={`grid grid-cols-[minmax(0,1fr)_40px_minmax(0,0.8fr)] items-center gap-3 rounded-md px-3 py-1.5 text-[17px] ${nelPeriodo ? 'bg-(--t-rosa)' : 'bg-paper'}`}>
              <M>{`${p.x} \\cdot 2 = ${p.doppio}`}</M>
              <span className="grid h-9 w-9 place-items-center rounded-md bg-yellow font-display text-[20px] font-semibold">{p.cifra}</span>
              <span className="text-[15.5px]">{i === passi.length - 1 && fine && finita ? 'resta 0, fine' : <>resta <M>{p.resto}</M></>}</span>
            </motion.li>
          )
        })}
      </ol>
      {fine && periodo !== null && (
        <p className="mt-2 flex items-center gap-2 text-[15.5px] font-semibold text-pink-deep">
          <Repeat size={17} /> Le righe rosa sono il periodo, lungo {passi.length - periodo} {passi.length - periodo === 1 ? 'cifra' : 'cifre'}.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" onClick={() => setN(n + 1)} disabled={fine} className="btn btn-ink">
          <StepForward size={17} /> Raddoppia
        </button>
        <button type="button" onClick={() => setN(fine ? 1 : passi.length)} className="btn">
          {fine ? 'Da capo' : 'Fino in fondo'}
        </button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- retta dei numeri macchina */
const COL_ESP = ['var(--serie-1)', 'var(--serie-2)', 'var(--serie-3)', 'var(--serie-4)', 'var(--serie-5)']
export function RettaMacchina() {
  const [b, setB] = useState(2)
  const [t, setT] = useState(3)
  const [L, setL] = useState(-1)
  const [U, setU] = useState(2)
  const [x, setX] = useState(2.8)
  const [ref, largo] = useLargo<HTMLDivElement>()
  const pos = useMemo(() => positivi(b, t, L, U), [b, t, L, U])
  const max = pos[pos.length - 1].v
  const min = pos[0].v
  const H = 210
  const m = 16
  const X = (v: number) => m + ((v + max) / (2 * max)) * (largo - 2 * m)
  const tutti = [0, ...pos.map((p) => p.v), ...pos.map((p) => -p.v)]
  const xx = Math.max(-max, Math.min(max, x))
  const vicino = tutti.reduce((a, v) => (Math.abs(v - xx) < Math.abs(a - xx) ? v : a), 0)
  const err = xx === 0 ? 0 : Math.abs(vicino - xx) / Math.abs(xx)
  const y0 = 132
  const trascina = (e: React.PointerEvent) => {
    if (!e.buttons) return
    const r = e.currentTarget.getBoundingClientRect()
    setX(((e.clientX - r.left - m) / (r.width - 2 * m)) * 2 * max - max)
  }
  const buco = Math.abs(xx) < min && xx !== 0
  return (
    <Fig title="I numeri che il computer conosce" hint="Ogni lineetta è un numero di $F(\beta, t, L, U)$, con un colore per esponente. Trascina la punta gialla e guarda dove finisce $\mathrm{fl}(x)$." say={`$F(${b}, ${t}, ${L}, ${U})$ contiene $2 \\cdot ${b - 1} \\cdot ${b}^{${t - 1}} \\cdot ${U - L + 1} + 1 = ${cardinalita(b, t, L, U)}$ numeri. ${buco ? 'Sei nel buco vicino allo zero, dove non c’è nessun numero macchina.' : `Qui $x = ${numTex(xx, 3)}$ diventa $${numTex(vicino, 4)}$, con un errore relativo del $${numTex(err * 100, 1)}\\%$.`}`}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
        <Slide label="$\beta$" value={b} min={2} max={4} onChange={setB} />
        <Slide label="$t$" value={t} min={1} max={b === 2 ? 5 : 3} onChange={setT} />
        <Slide label="$L$" value={L} min={-3} max={0} onChange={setL} />
        <Slide label="$U$" value={U} min={0} max={3} onChange={setU} />
      </div>
      <div ref={ref} className="mt-3 touch-pan-y select-none">
        <svg width={largo} height={H} role="slider" tabIndex={0} aria-label="Numero x da rappresentare" aria-valuenow={xx} aria-valuemin={-max} aria-valuemax={max} className="block cursor-ew-resize outline-offset-4" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); trascina(e) }} onPointerMove={trascina} onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); setX(Math.max(-max, Math.min(max, xx + (d * max) / 60))) } }}>
          <line x1={m} x2={largo - m} y1={y0} y2={y0} stroke="var(--color-ink)" strokeWidth="2" />
          <rect x={X(-min)} y={y0 - 5} width={X(min) - X(-min)} height="10" fill="var(--color-pink-soft)" />
          {pos.flatMap((p) => [p.v, -p.v].map((v) => { const k = p.p - L; const h = 16 + k * 10; return <line key={v} x1={X(v)} x2={X(v)} y1={y0 - h} y2={y0 + 4} stroke={COL_ESP[k % 5]} strokeWidth={pos.length > 60 ? 1.3 : 2.2} /> }))}
          <line x1={X(0)} x2={X(0)} y1={y0 - 10} y2={y0 + 8} stroke="var(--color-ink)" strokeWidth="2.5" />
          {[-max, 0, max].map((v) => <text key={v} x={Math.max(m + 8, Math.min(largo - m - 8, X(v)))} y={y0 + 24} textAnchor={v < 0 ? 'start' : v > 0 ? 'end' : 'middle'} fontSize="14" fill="var(--color-lead)">{num(v)}</text>)}
          <path d={`M${X(xx)} ${y0 + 8}l-9 17h18z`} fill="var(--color-yellow)" stroke="var(--color-ink)" strokeWidth="1.5" />
          <path d={`M${X(xx)} ${y0 + 27}Q${(X(xx) + X(vicino)) / 2} ${y0 + 58} ${X(vicino)} ${y0 + 12}`} fill="none" stroke="var(--color-ink)" strokeWidth="1.6" strokeDasharray="3 4" />
          <circle cx={X(vicino)} cy={y0} r="6" fill="var(--color-ink)" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[14.5px]">
        {Array.from({ length: U - L + 1 }, (_, k) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className="h-4 w-[3px]" style={{ background: COL_ESP[k % 5] }} /> <M>{`p = ${L + k}`}</M>
          </li>
        ))}
      </ul>
    </Fig>
  )
}

/* ------------------------------------------------- tagliare a t cifre */
const ESEMPI = [['3.14159265', 'π'], ['2.71828183', 'e'], ['0.66666667', '2/3'], ['12.426', '12.426'], ['0.00394', '0.00394'], ['9.996', '9.996'], ['1.32766486', '1.32766486']]
export function Taglio() {
  const [x, setX] = useState('12.426')
  const [t, setT] = useState(4)
  const [modo, setModo] = useState<Modo>('tronca')
  const d = dec(x)
  const s = cifre(d)
  const r = fl(d, t, modo)
  const err = Math.abs(numero(r) - numero(d)) / Math.abs(numero(d))
  const tetto = (modo === 'tronca' ? 1 : 0.5) * 10 ** (1 - t)
  const riporto = modo === 'arrotonda' && s.length > t && s[t] >= '5'
  return (
    <Fig title="Dove cade la barra" hint="Le cifre significative partono dalla prima diversa da zero. Sposta la barra e scegli come tagliare." say={`$\\mathrm{fl}(${x}) = ${normaTex(r, t)}$. ${s.length <= t ? 'Il numero ha già poche cifre, quindi resta uguale.' : `L’errore relativo è $${numTex(err, 5)}$ e non può superare $${modo === 'tronca' ? '' : '\\tfrac12 \\cdot '}10^{${1 - t}} = ${numTex(tetto, 5)}$.`}`}>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Pick label="Numero" value={x} onChange={setX} options={ESEMPI.map(([id, n]) => ({ id, label: n === 'π' ? '$\\pi$' : `$${n}$` }))} />
        <Pick label="Come tagliare" value={modo} onChange={setModo} options={[{ id: 'tronca', label: 'Troncamento' }, { id: 'arrotonda', label: 'Arrotondamento' }]} />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-1.5">
        <span className="font-display text-[26px] font-semibold text-lead">0.</span>
        {[...s].map((c, i) => (
          <span key={i} className="contents">
            {i === t && <motion.span layoutId="barra-taglio" className="mx-0.5 h-16 w-1.5 rounded-full bg-segno" />}
            <button type="button" onClick={() => setT(Math.max(1, i + 1))} className={`grid h-14 w-10 place-items-center rounded-md font-display text-[26px] font-semibold transition sm:w-12 ${i < t ? (i === t - 1 && riporto ? 'bg-yellow' : 'bg-(--t-teal)') : i === t && modo === 'arrotonda' ? 'bg-(--t-rosa)' : 'bg-paper-deep text-lead line-through decoration-2'}`}>
              <span className="sr-only">Tieni {i + 1} {i ? 'cifre' : 'cifra'}, fino a </span>
              {c}
            </button>
          </span>
        ))}
        <span className="pl-2 text-[20px]"><M>{`\\cdot 10^{${esp(d)}}`}</M></span>
      </div>
      <div className="mt-5 max-w-sm">
        <Slide label="Cifre tenute, $t$" value={t} min={1} max={8} onChange={setT} />
      </div>
      {riporto && <p className="mt-2 text-[15.5px]">Subito dopo la barra c’è un <b>{s[t]}</b>, quindi l’ultima cifra tenuta aumenta di 1{s.slice(0, t).split('').every((c) => c === '9') ? ' e il riporto arriva fino in cima. Il numero va rinormalizzato.' : '.'}</p>}
    </Fig>
  )
}

/* ------------------------------------------------- un conto, riga per riga */
const CONTI: [string, string, Op, number][] = [['12.66', '0.234', '-', 4], ['0.00394', '1.16', '+', 4], ['3.89167', '0.45678', '-', 4], ['4.567', '2.1', '*', 3], ['3.14159', '2.71828', '*', 2]]
export function ContoMacchina() {
  const [q, setQ] = useState<[string, string, Op, number]>(CONTI[0])
  const [modo, setModo] = useState<Modo>('tronca')
  const [n, setN] = useState(1)
  const { passi, ris } = useMemo(() => conto(q[0], q[1], q[2], q[3], modo), [q, modo])
  const vai = (c: [string, string, Op, number]) => {
    setQ(c)
    setN(1)
  }
  const segno = { '+': '\\oplus', '-': '\\ominus', '*': '\\otimes' }[q[2]]
  const caso = () => {
    const r = makeRng()
    const t = r.int(3, 4)
    const n1 = (r.int(1000, 99999) / 10 ** r.int(2, 4)).toString()
    const n2 = (r.int(200, 9999) / 10 ** r.int(2, 5)).toString()
    vai([n1, n2, r.pick(['+', '-', '*'] as Op[]), t])
  }
  return (
    <Fig title="Un conto con poche cifre" hint={`Il computer calcola $${q[0]} ${segno} ${q[1]}$ in $F(10, ${q[3]}, L, U)$. Prova sul foglio, poi scopri un passo alla volta.`} say={n >= passi.length ? `Il risultato di macchina è $${testo(ris)}$.` : `Passo ${n} di ${passi.length}. ${['Prima i due numeri, poi il conto.', 'Adesso tocca al conto vero.', 'Quasi finito.', 'Manca solo l’ultimo taglio.'][Math.min(3, n - 1)]}`}>
      <div className="flex flex-wrap items-center gap-2.5">
        <Pick label="Conto" value={q.join()} onChange={(v) => vai(CONTI.find((c) => c.join() === v)!)} options={CONTI.map((c) => ({ id: c.join(), label: `$${c[0]} ${c[2] === '*' ? '\\cdot' : c[2]} ${c[1]},\\ t = ${c[3]}$` }))} />
        <button type="button" onClick={caso} className="btn btn-sm btn-yellow">
          <Dices size={17} /> A caso
        </button>
      </div>
      <div className="mt-3">
        <Pick label="Come tagliare" value={modo} onChange={(m) => { setModo(m); setN(1) }} options={[{ id: 'tronca', label: 'Troncamento' }, { id: 'arrotonda', label: 'Arrotondamento' }]} />
      </div>
      <ol className="mt-4 flex flex-col gap-3">
        {passi.slice(0, n).map((p, i) => (
          <motion.li key={q.join() + modo + i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className={`rounded-md px-4 py-3 ${i === passi.length - 1 ? 'bg-yellow-soft' : 'bg-paper'}`}>
            <M block className="!my-0">{p.tex}</M>
            <p className="mt-1.5 text-[15.5px] text-ink-soft">{p.nota.split(/(\$[^$]+\$)/).map((s, k) => (s[0] === '$' ? <M key={k}>{s.slice(1, -1)}</M> : s))}</p>
          </motion.li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" disabled={n >= passi.length} onClick={() => setN(n + 1)} className="btn btn-ink">
          <StepForward size={17} /> Passo successivo
        </button>
        {n >= passi.length && <button type="button" onClick={() => setN(1)} className="btn">Da capo</button>}
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- cancellazione */
export function Cancellazione() {
  const [quale, setQuale] = useState<'radice' | 'derivata'>('radice')
  const [k, setK] = useState(12)
  const rad = quale === 'radice'
  const e = rad ? k : -k
  const v = 10 ** e
  const diretta = (x: number) => Math.sqrt(x + 1) - Math.sqrt(x)
  const buona = (x: number) => 1 / (Math.sqrt(x + 1) + Math.sqrt(x))
  const vera = Math.cos(1)
  const inc = (h: number) => (Math.sin(1 + h) - Math.sin(1)) / h
  const er = (x: number) => Math.max(1e-17, rad ? Math.abs(diretta(x) - buona(x)) / buona(x) : Math.abs(inc(x) - vera) / vera)
  const pts = useMemo(() => Array.from({ length: 121 }, (_, i): [number, number] => { const p = (i / 120) * 16; const x = 10 ** (rad ? p : -p); return [x, er(x)] }), [quale]) // eslint-disable-line react-hooks/exhaustive-deps
  const now = er(v)
  const giuste = Math.max(0, Math.min(16, Math.floor(-Math.log10(now))))
  return (
    <Fig title="Quando le cifre buone spariscono" hint={rad ? 'I due numeri sotto radice si somigliano sempre di più. Sottraendoli restano solo le cifre rovinate.' : 'Con $h$ piccolo il rapporto incrementale dovrebbe migliorare. A un certo punto succede il contrario.'} say={rad ? `Con $x = 10^{${k}}$ la sottrazione ha $${giuste}$ cifre giuste su 16. ${giuste === 0 ? 'Il risultato non vale più niente.' : 'La formula senza sottrazione le ha tutte.'}` : `Con $h = 10^{${-k}}$ l’errore relativo è $${numTex(now, 2)}$. ${k < 7 ? 'Qui comanda l’errore di troncamento, che cala insieme ad $h$.' : k > 9 ? 'Qui comanda la cancellazione, che cresce quando $h$ cala.' : 'Sei vicino al compromesso migliore, circa $\\sqrt{\\mathrm{eps}}$.'}`}>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Pick label="Esempio" value={quale} onChange={setQuale} options={[{ id: 'radice', label: '$\\sqrt{x+1} - \\sqrt{x}$' }, { id: 'derivata', label: '$\\dfrac{\\sin(1+h) - \\sin(1)}{h}$' }]} />
      </div>
      <div className="mt-3">
        <Piano x={rad ? [1, 1e16] : [1e-16, 1]} y={[1e-17, 10]} logX logY etX={rad ? 'x' : 'h'} etY="\text{errore relativo}" nome="Errore relativo della formula diretta, in scala logaritmica" forma={0.5}>
          <Curva pts={pts} colore="var(--serie-2)" />
          {rad && <Curva pts={[[1, 1.2e-16], [1e16, 1.2e-16]]} colore="var(--serie-5)" tratti="7 5" />}
          {rad && <Nota x={1e4} y={1.2e-16} colore="var(--color-green-deep)">{'\\dfrac{1}{\\sqrt{x+1} + \\sqrt{x}}'}</Nota>}
          <Maniglia x={v} y={now} nome={rad ? 'Valore di x' : 'Valore di h'} asse="x" su={(a) => setK(Math.max(0, Math.min(16, Math.round(Math.abs(Math.log10(a))))))} />
          <Punto x={v} y={now} r={3} colore="#fff" />
        </Piano>
      </div>
      <Slide label={rad ? '$x = 10^k$' : '$h = 10^{-k}$'} value={k} min={0} max={16} onChange={setK} show={`k = ${k}`} />
      <dl className="mt-3 grid grid-cols-1 gap-2 text-[16px] tabular-nums sm:grid-cols-2">
        <div className="rounded-md bg-(--t-rosa) px-3 py-2">
          <dt className="text-[14.5px]">Con la sottrazione</dt>
          <dd className="font-semibold">{(rad ? diretta(v) : inc(v)).toPrecision(16)}</dd>
        </div>
        <div className="rounded-md bg-(--t-verde) px-3 py-2">
          <dt className="text-[14.5px]">{rad ? 'Senza sottrazione' : 'Valore vero, cos 1'}</dt>
          <dd className="font-semibold">{(rad ? buona(v) : vera).toPrecision(16)}</dd>
        </div>
      </dl>
    </Fig>
  )
}
