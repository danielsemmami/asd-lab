import type { PlotView, Tinta1 } from '../lib/types'
import { Curva, Livelli, Nota, Piano, Punto, Tratto, usePiano } from './Piano'
import { useMemo } from 'react'

const COLORI: Record<Tinta1, string> = {
  a: 'var(--serie-1, #1c73b3)',
  b: 'var(--serie-2, #d6336c)',
  c: 'var(--serie-3, #b57a08)',
  ok: 'var(--serie-5, #2f8f63)',
  ink: 'var(--color-ink)',
  grigio: 'var(--color-lead)',
  segno: 'var(--color-segno, #d6336c)',
}
const colore = (t?: Tinta1) => COLORI[t ?? 'a']

/** Gli intervalli stanno in una striscia in basso, uno sopra l'altro. */
function Fasce({ v }: { v: NonNullable<PlotView['fasce']> }) {
  const { X, y, Y } = usePiano()
  const base = Y(y[0])
  return (
    <>
      {v.map((f, i) => {
        const h = base - 8 - (f.livello ?? 0) * 9
        return <line key={i} x1={X(f.da)} x2={X(f.a)} y1={h} y2={h} stroke={colore(f.tinta)} strokeWidth="6" strokeLinecap="round" opacity={f.livello ? 0.4 : 1} />
      })}
    </>
  )
}
/** Quote che si adattano ai valori visibili. */
function Sfondo({ f }: { f: (x: number, y: number) => number }) {
  const { x, y } = usePiano()
  const soglie = useMemo(() => {
    const v: number[] = []
    for (let i = 0; i < 36; i++) for (let j = 0; j < 24; j++) v.push(f(x[0] + ((x[1] - x[0]) * (i + 0.5)) / 36, y[0] + ((y[1] - y[0]) * (j + 0.5)) / 24))
    v.sort((a, b) => a - b)
    return Array.from({ length: 11 }, (_, k) => v[Math.floor(((k + 0.35) / 11) ** 1.35 * (v.length - 1))])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, x[0], x[1], y[0], y[1]])
  return <Livelli f={f} soglie={soglie} />
}

export function PlotRender({ v }: { v: PlotView }) {
  return (
    <Piano x={v.x} y={v.y} nome={v.descr} uguali={v.uguali} logY={v.logY} etX={v.etX} etY={v.etY} forma={v.forma ?? 0.58} max={400} griglia={!v.livelli} assi={v.livelli ? 'no' : v.logY ? 'bordo' : 'zero'} sfondo={v.livelli ? '#e3f0ea' : undefined}>
      {v.livelli && <Sfondo f={v.livelli} />}
      {v.fasce && <Fasce v={v.fasce} />}
      {v.curve?.map((c, i) => <Curva key={`c${i}`} f={c.f} pts={c.pts} colore={colore(c.tinta)} spesso={c.tratti ? 2 : 3} tratti={c.tratti ? '6 6' : undefined} da={c.da} a={c.a} />)}
      {v.seg?.map((s, i) => <Tratto key={`s${i}`} da={s.da} a={s.a} colore={colore(s.tinta)} spesso={s.spesso ?? 2.4} tratti={s.tratti ? '5 5' : undefined} freccia={s.freccia} />)}
      {v.punti?.map((p, i) => <Punto key={`p${i}`} x={p.x} y={p.y} r={p.r ?? 6} colore={colore(p.tinta)} vuoto={p.vuoto} />)}
      {v.punti?.map((p, i) => (p.tex ? <Nota key={`n${i}`} x={p.x} y={p.y} lato={p.lato ?? 'su'}>{p.tex}</Nota> : null))}
    </Piano>
  )
}
