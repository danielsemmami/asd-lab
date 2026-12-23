import type { Tone } from '../lib/types'

// Classi per celle HTML (colore + forma del bordo: mai solo il colore)
export const toneCls: Record<Tone, string> = {
  idle: 'bg-white border-edge text-ink',
  active: 'bg-yellow border-[#c98a00] text-ink',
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
  idle: ['var(--cella)', 'var(--cella-bordo)', 'var(--color-ink)'],
  active: ['var(--color-yellow)', '#c98a00', 'var(--color-ink)'],
  compare: ['var(--color-blue-soft)', 'var(--color-blue)', 'var(--color-ink)'],
  swap: ['var(--color-pink-soft)', 'var(--color-pink)', 'var(--color-ink)'],
  pivot: ['var(--color-violet)', 'var(--color-violet)', '#ffffff'],
  done: ['var(--color-green-soft)', 'var(--color-green)', 'var(--color-ink)'],
  muted: ['var(--color-paper)', 'var(--color-rule)', 'var(--color-lead)'],
  bad: ['var(--color-red)', 'var(--color-red)', '#ffffff'],
  path: ['var(--color-blue)', 'var(--color-blue)', '#ffffff'],
  frontier: ['var(--color-orange-soft)', 'var(--color-orange)', 'var(--color-ink)'],
}

export const edgeColor: Record<Tone, string> = {
  idle: 'var(--cella-bordo)',
  active: '#c98a00',
  compare: 'var(--color-blue)',
  swap: 'var(--color-pink)',
  pivot: 'var(--color-violet)',
  done: 'var(--color-green)',
  muted: 'var(--color-rule)',
  bad: 'var(--color-red)',
  path: 'var(--color-blue)',
  frontier: 'var(--color-orange)',
}

// Barre degli ordinamenti
export const barCls: Record<Tone, string> = {
  idle: 'bg-(--cella-barra)',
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
