import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Pick, Slide } from '../../../lesson/kit'
import { leggiNumero } from '../../../lib/numero'
import { Curva, Maniglia, num, numTex, Piano, Punto, useLargo } from '../../../viz/Piano'
import { cardinalita, positivi } from '../num/binario'
import { Banco, CampoFunzione, useFunzione, Valori, Voce } from './pezzi'

const meno = (v: number) => (v < 0 ? `-${-v}` : `${v}`)

/** Le prime n cifre in base b di 0.d₁d₂… · bᵖ, con i conti fatti su numeri interi. */
function mantissa(a: number, b: number, n: number) {
  let p = Math.floor(Math.log(a) / Math.log(b)) + 1
  while (a >= b ** p * (1 - 1e-12)) p++
  while (a < b ** (p - 1) * (1 - 1e-12)) p--
  const uno = 10n ** 15n
  let r = BigInt(Math.round((a / b ** p) * 1e15))
  const cifre: number[] = []
  while (cifre.length < n) {
    r *= BigInt(b)
    cifre.push(Number(r / uno))
    r %= uno
  }
  return { p, cifre, finita: r === 0n }
}
function Cifre({ nome, cifre, tieni, b, p, resta }: { nome: string; cifre: number[]; tieni: number; b: number; p: number; resta?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="w-16 text-[15.5px] text-ink-soft">{nome}</span>
      <span className="flex items-center gap-1 text-[17px] font-semibold tabular-nums">
        <span className="pr-0.5">0.</span>
        {cifre.map((c, i) => (
          <span key={i} className={`grid h-8 w-6 place-items-center rounded-[5px] sm:w-7 ${i < tieni ? 'text-ink' : 'text-lead line-through decoration-pink-deep decoration-2'}`} style={{ background: i < tieni ? 'var(--accent-soft)' : '#eef3f1' }}>{c}</span>
        ))}
        {resta && <span className="text-lead">…</span>}
      </span>
      <span className="text-[17px]"><M>{`\\cdot\\, ${b}^{${p}}`}</M></span>
    </div>
  )
}

/** L'insieme F(β, t, L, U) disegnato sulla retta, con un numero da rappresentare. */
export function Retta() {
  const [b, setB] = useState(2)
  const [t, setT] = useState(3)
  const [L, setL] = useState(-1)
  const [U, setU] = useState(2)
  const [x, setX] = useState('1.6')
  const [modo, setModo] = useState<'t' | 'a'>('t')
  const [zoom, setZoom] = useState(1)
  const [ref, largo] = useLargo<HTMLDivElement>(800)
  const v = useMemo(() => positivi(b, t, L, U), [b, t, L, U])
  const [min, max] = [v[0].v, v[v.length - 1].v]
  const val = leggiNumero(x)
  const a = Math.abs(val)
  // il più vicino dal basso (troncamento) oppure in assoluto
  const giu = [...v].reverse().find((q) => q.v <= a * (1 + 1e-12))?.v ?? 0
  const su = v.find((q) => q.v >= a * (1 - 1e-12))?.v ?? Infinity
  const f = modo === 't' ? giu : su - a <= a - giu ? su : giu
  const fuori = a > max ? 'grande' : a > 0 && a < min ? 'piccolo' : ''
  const top = max / zoom
  const X = (q: number) => 16 + (q / top) * (largo - 32)
  const colori = ['var(--serie-1)', 'var(--serie-2)', 'var(--serie-3)', 'var(--serie-4)', 'var(--serie-5)']
  const err = a && !fuori ? Math.abs(f - a) / a : 0
  const eps = (modo === 't' ? 1 : 0.5) * b ** (1 - t)
  const dice = !Number.isFinite(val) ? 'Scrivi un numero, anche una frazione come 1/3.' : fuori === 'grande' ? `$${numTex(a)}$ supera il numero più grande che la macchina conosce, $${numTex(max)}$. È un overflow.` : fuori === 'piccolo' ? `$${numTex(a)}$ sta fra zero e il primo numero macchina, $${numTex(min)}$. È un underflow.` : err < 1e-12 ? `$${numTex(val)}$ è un numero macchina, quindi si salva senza errori.` : `$${numTex(val, 6)}$ diventa $${numTex(Math.sign(val) * f, 6)}$. L’errore relativo è $${numTex(err, 4)}$, sotto la precisione di macchina $${numTex(eps, 4)}$.`
  return (
    <Banco
      dice={dice}
      disegno={
        <div ref={ref}>
          <svg width={largo} height={250} viewBox={`0 0 ${largo} 250`} role="img" aria-label={`I ${v.length} numeri positivi di F(${b}, ${t}, ${L}, ${U}) sulla retta, da ${num(min)} a ${num(max)}`} className="block max-w-full">
            {v.filter((q) => q.v <= top * 1.02).map((q) => {
              const h = 26 + ((q.p - L) / Math.max(1, U - L)) * 92
              return <line key={q.v} x1={X(q.v)} x2={X(q.v)} y1={170} y2={170 - h} stroke={colori[(q.p - L) % 5]} strokeWidth={Math.max(1.6, Math.min(4, (largo / v.length) * 0.45))} strokeLinecap="round" />
            })}
            <line x1={8} x2={largo - 8} y1={170} y2={170} stroke="var(--color-ink)" strokeWidth="2" />
            {Array.from({ length: 5 }, (_, i) => (top * i) / 4).map((q) => (
              <g key={q}>
                <line x1={X(q)} x2={X(q)} y1={170} y2={177} stroke="var(--color-ink)" strokeWidth="1.6" />
                <text x={X(q)} y={196} fontSize="14" fill="var(--color-lead)" textAnchor={q === 0 ? 'start' : q === top ? 'end' : 'middle'}>{num(q)}</text>
              </g>
            ))}
            {Number.isFinite(a) && a <= top && (
              <g>
                {!fuori && err > 1e-12 && <line x1={X(a)} x2={X(f)} y1={222} y2={222} stroke="var(--color-pink-deep)" strokeWidth="4" strokeLinecap="round" />}
                <path d={`M${X(a)} 176 l-8 15 h16 Z`} fill="var(--color-pink-deep)" transform={`translate(0 24)`} />
                {!fuori && <circle cx={X(f)} cy={170} r={6.5} fill="var(--color-pink-deep)" stroke="#fff" strokeWidth="2" />}
                <text x={Math.max(30, Math.min(largo - 30, X(a)))} y={244} fontSize="15" fontWeight="600" textAnchor="middle" fill="var(--color-ink)">{num(a, 4)}</text>
              </g>
            )}
          </svg>
          <p className="mt-1 text-[15px] text-ink-soft">Ogni asticella è un numero positivo della macchina, alta quanto il suo esponente. Vicino a zero sono fitte, poi si diradano.</p>
          {Number.isFinite(a) && a > 0 && (() => {
            const intera = mantissa(a, b, t + 6)
            // gli zeri in coda non aggiungono niente
            const fine = intera.finita ? Math.max(t, intera.cifre.reduce((m, c, i) => (c ? i + 1 : m), 0)) : t + 6
            const salvato = fuori ? undefined : v.find((q) => q.v === f)
            return (
              <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
                <Cifre nome="esatto" cifre={intera.cifre.slice(0, fine)} tieni={t} b={b} p={intera.p} resta={!intera.finita} />
                {salvato ? (
                  <Cifre nome="salvato" cifre={[...salvato.m].map(Number)} tieni={t} b={b} p={salvato.p} />
                ) : (
                  <p className="min-h-8 text-[16px] font-medium">
                    {fuori === 'grande' ? 'Non c’è un numero così grande da salvare.' : 'Non c’è un numero così piccolo da salvare, tranne lo zero.'}
                  </p>
                )}
              </div>
            )
          })()}
          {v.length > 40 && <div className="mt-3 max-w-sm"><Slide label="Ingrandimento vicino a zero" value={zoom} min={1} max={16} onChange={setZoom} show={`${zoom}×`} /></div>}
        </div>
      }
      comandi={
        <>
          <Pick label="Base" value={b} onChange={setB} options={[{ id: 2, label: 'Base 2' }, { id: 3, label: 'Base 3' }, { id: 10, label: 'Base 10' }]} />
          <div className="flex flex-wrap gap-x-5 gap-y-3">
            <Slide label="cifre $t$" value={t} min={1} max={b === 10 ? 2 : 5} onChange={setT} />
            <Slide label="$L$" value={L} min={-4} max={0} onChange={setL} show={meno(L)} />
            <Slide label="$U$" value={U} min={1} max={4} onChange={setU} />
          </div>
          <Valori
            righe={[
              ['Quanti sono in tutto', String(cardinalita(b, t, L, U)), 'positivi, negativi e lo zero'],
              ['Il più piccolo positivo', `$${numTex(min, 5)}$`],
              ['Il più grande', `$${numTex(max, 5)}$`],
              ['Precisione di macchina', `$${numTex(eps, 5)}$`],
            ]}
          />
          <div>
            <label className="text-[16px] font-semibold" htmlFor="numero-macchina">Numero da rappresentare</label>
            <input id="numero-macchina" value={x} onChange={(e) => setX(e.target.value)} inputMode="text" maxLength={24} className="field mt-1 w-full text-[17px]" />
          </div>
          <Pick label="Come si taglia" value={modo} onChange={setModo} options={[{ id: 't', label: 'Troncamento' }, { id: 'a', label: 'Arrotondamento' }]} />
        </>
      }
    />
  )
}

const COPPIE = [
  { nome: 'Radici vicine', a: 'sqrt(x + 1) - sqrt(x)', b: '1/(sqrt(x + 1) + sqrt(x))', x: [1, 1e6] },
  { nome: 'Quadrato di un binomio', a: '(x + 1)^2 - x^2', b: '2x + 1', x: [1, 1e6] },
  { nome: 'Coseno vicino a 1', a: '(1 - cos(x))/x^2', b: '2 sin(x/2)^2/x^2', x: [1e-4, 1] },
  { nome: 'Frazioni quasi uguali', a: '1/x - 1/(x + 1)', b: '1/(x(x + 1))', x: [1, 1e5] },
] as { nome: string; a: string; b: string; x: [number, number] }[]

/** Due formule uguali sulla carta, calcolate da una macchina con poche cifre. */
export function Formule() {
  const [k, setK] = useState(0)
  const [t, setT] = useState(4)
  const [log, setLog] = useState(2.5)
  const c = COPPIE[k]
  const [A, B] = [useFunzione(c.a), useFunzione(c.b)]
  const [l0, l1] = [Math.log10(c.x[0]), Math.log10(c.x[1])]
  const x0 = Number((10 ** Math.max(l0, Math.min(l1, log))).toPrecision(3))
  const linee = useMemo(() => {
    const xs = Array.from({ length: 220 }, (_, i) => Number((10 ** (l0 + ((l1 - l0) * i) / 219)).toPrecision(4)))
    const pav = 10 ** -(t + 2)
    return [A.f, B.f].map((f) => xs.map((x): [number, number] => {
      const [vero, m] = [B.f.f(x), f.conT(t)(x)]
      const e = Math.abs(m - vero) / Math.abs(vero)
      return [x, Number.isFinite(e) ? Math.max(pav, Math.min(9, e)) : 9]
    }))
  }, [A.f, B.f, t, l0, l1])
  const vero = B.f.f(x0)
  const [ma, mb] = [A.f.conT(t)(x0), B.f.conT(t)(x0)]
  const err = (m: number) => Math.abs(m - vero) / Math.abs(vero)
  const scegli = (i: number) => {
    setK(i)
    A.setTesto(COPPIE[i].a)
    B.setTesto(COPPIE[i].b)
    setLog((Math.log10(COPPIE[i].x[0]) + Math.log10(COPPIE[i].x[1])) / 2)
  }
  const [ea, eb] = [err(ma), err(mb)]
  return (
    <Banco
      dice={`Con $x = ${numTex(x0)}$ la prima formula dà $${numTex(ma, 6)}$ e la seconda $${numTex(mb, 6)}$. Il valore vero è $${numTex(vero, 6)}$. ${ea > 20 * eb ? 'La prima sottrae due numeri quasi uguali, e restano solo le cifre sbagliate.' : eb > 20 * ea ? 'Qui è la seconda ad andare peggio.' : 'Qui si comportano più o meno allo stesso modo.'}`}
      disegno={
        <>
          <Piano x={c.x} y={[10 ** -(t + 2), 10]} logX logY forma={0.62} max={440} etX="x" etY="\text{errore relativo}" nome="Errore relativo delle due formule al variare di x, in scala logaritmica">
            <Curva pts={linee[0]} colore="var(--serie-2)" spesso={2} />
            <Curva pts={linee[1]} colore="var(--serie-1)" spesso={2} />
            <Curva pts={[[x0, 10 ** -(t + 2)], [x0, 10]]} colore="var(--color-ink)" spesso={1.6} tratti="4 5" />
            <Punto x={x0} y={Math.max(10 ** -(t + 2), Math.min(9, ea))} colore="var(--serie-2)" r={6} />
            <Punto x={x0} y={Math.max(10 ** -(t + 2), Math.min(9, eb))} colore="var(--serie-1)" r={6} />
            <Maniglia x={x0} y={10 ** -(t + 1.4)} asse="x" nome="Valore di x" su={(v) => setLog(Math.log10(Math.max(c.x[0], v)))} passo={x0 / 10} colore="var(--color-ink)" />
          </Piano>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[16px]">
            <span className="flex items-center gap-2"><i className="h-1 w-6 rounded-full bg-(--serie-2)" /> prima formula</span>
            <span className="flex items-center gap-2"><i className="h-1 w-6 rounded-full bg-(--serie-1)" /> seconda formula</span>
          </div>
        </>
      }
      comandi={
        <>
          <Voce titolo="Due modi di scrivere la stessa cosa">
            <Pick label="Coppia di formule" value={k} onChange={scegli} options={COPPIE.map((q, i) => ({ id: i, label: q.nome }))} />
          </Voce>
          <CampoFunzione nome="\text{Prima formula}" stato={A} />
          <CampoFunzione nome="\text{Seconda formula, presa come vera}" stato={B} />
          <Slide label="cifre della macchina" value={t} min={2} max={10} onChange={setT} />
          <p className="text-[15px] text-ink-soft">Dopo ogni operazione la macchina tiene {t} cifre e butta via le altre. Il valore vero è calcolato con <M>{'16'}</M> cifre.</p>
        </>
      }
    />
  )
}
