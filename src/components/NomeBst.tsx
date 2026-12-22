import { AnimatePresence, motion } from 'framer-motion'
import { useMemo } from 'react'

interface Nodo {
  c: string
  n: number // quante volte compare
  sx: string | null
  dx: string | null
  su: string | null
  y: number
}

/** Inserimenti in un BST nell'ordine in cui si scrivono le lettere; i doppioni si contano. */
export function alberoDi(testo: string) {
  const nodi: Record<string, Nodo> = {}
  let radice = ''
  for (const c of testo) {
    if (nodi[c]) {
      nodi[c].n++
      continue
    }
    const nuovo: Nodo = { c, n: 1, sx: null, dx: null, su: null, y: 0 }
    if (!radice) radice = c
    for (let q = nodi[radice]; q; ) {
      const lato = c < q.c ? 'sx' : 'dx'
      nuovo.y = q.y + 1
      nuovo.su = q.c
      const giu = q[lato]
      if (!giu) {
        q[lato] = c
        break
      }
      q = nodi[giu]
    }
    nodi[c] = nuovo
  }
  const ordine = Object.keys(nodi).sort()
  return { nodi, ordine, altezza: Math.max(0, ...Object.values(nodi).map((x) => x.y)) }
}

const PASSO = 58
const PIANO = 62
const R = 21

export function NomeBst({ nome, className = '' }: { nome: string; className?: string }) {
  const vuoto = !nome
  const testo = nome || 'algoritmi'
  const { nodi, ordine, altezza } = useMemo(() => alberoDi(testo), [testo])
  const ultimo = testo[testo.length - 1]
  const w = Math.max(6, ordine.length) * PASSO
  const h = Math.max(3, altezza) * PIANO + 2 * R + 20
  const x = (c: string) => (ordine.indexOf(c) + 0.5) * PASSO + (w - ordine.length * PASSO) / 2
  const y = (c: string) => nodi[c].y * PIANO + R + 8
  const molla = { type: 'spring', stiffness: 260, damping: 24 } as const
  return (
    <figure className={className}>
      <motion.svg initial={false} animate={{ viewBox: `0 0 ${w} ${h}` }} transition={molla} viewBox={`0 0 ${w} ${h}`} className={`block w-full transition-opacity duration-300 ${vuoto ? 'opacity-90' : ''}`} style={{ height: '100%' }} role="img" aria-label={`Albero binario di ricerca con le lettere di ${testo}`}>
        <AnimatePresence>
          {ordine.map((c) => {
            const su = nodi[c].su
            return su && <motion.line key={`l${c}`} initial={{ x1: x(su), y1: y(su), x2: x(su), y2: y(su) }} animate={{ x1: x(su), y1: y(su), x2: x(c), y2: y(c) }} exit={{ opacity: 0 }} transition={molla} stroke="#996641" strokeWidth="4" strokeLinecap="round" />
          })}
        </AnimatePresence>
        <AnimatePresence>
          {ordine.map((c) => {
            const su = nodi[c].su ?? c
            return (
              <motion.g key={c} initial={{ x: x(su), y: y(su), scale: 0 }} animate={{ x: x(c), y: y(c), scale: 1 }} exit={{ scale: 0 }} transition={molla}>
                <circle r={R} fill={c === ultimo && !vuoto ? '#ffcb3d' : '#86cf66'} />
                <text textAnchor="middle" dy="0.34em" fontSize="22" fontWeight="600" fill="#17362d" style={{ fontFamily: 'Atkinson Hyperlegible Next Variable' }}>
                  {c}
                </text>
                {nodi[c].n > 1 && (
                  <g transform={`translate(${R - 3} ${-R + 3})`}>
                    <circle r="11" fill="#17362d" />
                    <text textAnchor="middle" dy="0.36em" fontSize="13" fontWeight="600" fill="#fff" style={{ fontFamily: 'Atkinson Hyperlegible Next Variable' }}>
                      {nodi[c].n}
                    </text>
                  </g>
                )}
              </motion.g>
            )
          })}
        </AnimatePresence>
      </motion.svg>
    </figure>
  )
}
