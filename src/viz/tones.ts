import type { Tone } from '../lib/types'
import { INK, SOFT } from '../lib/palette'

// Classi per celle HTML (colore + forma del bordo: mai solo il colore)
export const toneCls: Record<Tone, string> = {
  idle: 'bg-white border-edge text-ink',
  active: 'bg-yellow border-[#c79a2b] text-ink',
  compare: 'bg-blue-soft border-blue text-ink',
  swap: 'bg-pink-soft border-pink text-ink',
  pivot: 'bg-violet border-violet text-white',
  done: 'bg-green-soft border-green text-ink',
  muted: 'bg-paper border-rule text-lead/70',
  bad: 'bg-red border-red text-white',
  path: 'bg-blue border-blue text-white',
  frontier: 'bg-orange-soft border-orange border-dashed text-ink',
}

// Simbolo d'angolo: seconda codifica per chi distingue male i colori
export const toneGlyph: Partial<Record<Tone, string>> = {
  compare: '?',
  swap: '⇄',
  pivot: '★',
  done: '✓',
  bad: '!',
  path: '●',
  frontier: '…',
}

// Colori per SVG: [riempimento, bordo, testo]
export const toneSvg: Record<Tone, [string, string, string]> = {
  idle: ['#ffffff', '#83968b', INK.ink],
  active: [INK.yellow, '#c79a2b', INK.ink],
  compare: [SOFT.blue, INK.blue, INK.ink],
  swap: [SOFT.pink, INK.pink, INK.ink],
  pivot: [INK.violet, INK.violet, '#ffffff'],
  done: [SOFT.green, INK.green, INK.ink],
  muted: ['#f2f6f3', '#cfdbd2', '#8a9c92'],
  bad: [INK.red, INK.red, '#ffffff'],
  path: [INK.blue, INK.blue, '#ffffff'],
  frontier: [SOFT.orange, INK.orange, INK.ink],
}

export const edgeColor: Record<Tone, string> = {
  idle: '#a3b3a9',
  active: '#c79a2b',
  compare: INK.blue,
  swap: INK.pink,
  pivot: INK.violet,
  done: INK.green,
  muted: '#dfe7e1',
  bad: INK.red,
  path: INK.blue,
  frontier: INK.orange,
}

// Barre degli ordinamenti
export const barCls: Record<Tone, string> = {
  idle: 'bg-[#c3d3c8]',
  active: 'bg-yellow',
  compare: 'bg-blue',
  swap: 'bg-pink',
  pivot: 'bg-violet',
  done: 'bg-green',
  muted: 'bg-rule/60',
  bad: 'bg-red',
  path: 'bg-blue',
  frontier: 'bg-orange',
}

export const legend: { tone: Tone; label: string }[] = [
  { tone: 'active', label: 'in lavorazione' },
  { tone: 'compare', label: 'confronto' },
  { tone: 'swap', label: 'scambio' },
  { tone: 'done', label: 'sistemato' },
  { tone: 'path', label: 'risultato' },
  { tone: 'frontier', label: 'in coda' },
]
