import type { CSSProperties } from 'react'
import { corso } from '../corsi/attivo'
import type { Tinta } from '../corsi/tipi'

// Colori condivisi da interfaccia, visualizzazioni e disegni.
export const INK = {
  ink: '#15213a',
  paper: '#f5f7fa',
  pink: '#ee829c',
  blue: '#1c73b3',
  yellow: '#f7bf3c',
  green: '#6fc27a',
  orange: '#f29c55',
  violet: '#7550cf',
  teal: '#4fc0b5',
  red: '#d03a28',
} as const

export type InkName = Exclude<keyof typeof INK, 'ink' | 'paper'>

export const SOFT: Record<InkName, string> = {
  pink: '#fbe6eb',
  blue: '#d3ecfc',
  yellow: '#fff1c4',
  green: '#d9f5cd',
  orange: '#ffe6d1',
  violet: '#e8dffd',
  teal: '#cdf3ec',
  red: '#ffddd6',
}

/** Versione chiara e piena dei colori, per i fondi delle illustrazioni. Il testo sopra è sempre scuro. */
const MEDIO: Record<string, string> = {
  [INK.pink]: '#f5c9d3',
  [INK.blue]: '#a9d2ec',
  [INK.yellow]: '#f7dd95',
  [INK.green]: '#c2e3bd',
  [INK.orange]: '#f6d1ae',
  [INK.violet]: '#d6cff2',
  [INK.teal]: '#b1e0da',
  [INK.red]: '#f4bfb3',
  [INK.ink]: '#d1e5f4',
}

const canali = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** `hex` mescolato col bianco: k = 0 resta com'è, k = 1 è bianco. */
export const chiaro = (hex: string, k: number) => `#${canali(hex).map((c) => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0')).join('')}`
const luce = (hex: string) => {
  const [r, g, b] = canali(hex).map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrasto = (a: string, b: string) => {
  const [x, y] = [luce(a), luce(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

const TINTA: Record<string, string> = { pink: 'rosa', blue: 'blu', yellow: 'giallo', green: 'verde', orange: 'arancio', violet: 'viola', teal: 'teal', ink: 'notte' }
const variabile = (v: string) => {
  const nome = v.match(/^var\(--color-(\w+)\)$/)?.[1]
  return nome && TINTA[nome] ? `var(--t-${TINTA[nome]})` : `color-mix(in srgb, ${v} 38%, #fff)`
}
export const medio = (hex: string) => hex.startsWith('var(') ? variabile(hex) : MEDIO[hex] ?? (/^#[0-9a-f]{6}$/i.test(hex) ? chiaro(hex, 0.62) : hex)
/** Testo leggibile sopra un inchiostro pieno. */
export const onHex = (hex: string) => (contrasto('#ffffff', hex) >= 4.5 ? '#ffffff' : 'var(--color-ink)')

const NIENTE: Tinta = { ink: INK.blue, ink2: INK.yellow, soft: SOFT.blue }
const tinta = (n: number) => corso.tinte[n] ?? NIENTE
export const chInk = (n: number) => tinta(n).ink
export const chInk2 = (n: number) => tinta(n).ink2
export const chSoft = (n: number) => tinta(n).soft
export const chOnInk = (n: number) => onHex(tinta(n).ink)

/** Variabili CSS per colorare una pagina o una scheda con l'inchiostro del capitolo. */
export function chVars(n: number): CSSProperties {
  return {
    ['--accent' as string]: chInk(n),
    ['--accent-2' as string]: chInk2(n),
    ['--accent-soft' as string]: chSoft(n),
    ['--on-accent' as string]: chOnInk(n),
    ['--chip' as string]: chInk(n),
  }
}
