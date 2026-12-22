import type { CSSProperties } from 'react'

// Inchiostri risograph condivisi da interfaccia, visualizzazioni e arte generativa.
export const INK = {
  ink: '#1d1b4b',
  paper: '#f3f1fb',
  pink: '#ff3d9a',
  blue: '#0a6fd6',
  yellow: '#ffd60a',
  green: '#00a35c',
  orange: '#ff6a2b',
  violet: '#7445e8',
  teal: '#009aa1',
  red: '#dc2434',
} as const

export type InkName = Exclude<keyof typeof INK, 'ink' | 'paper'>

export const SOFT: Record<InkName, string> = {
  pink: '#ffd6ea',
  blue: '#cfe3fb',
  yellow: '#fff3b0',
  green: '#c8f1dc',
  orange: '#ffdcc9',
  violet: '#e2d7ff',
  teal: '#c6eff0',
  red: '#ffd3d6',
}

// Ogni capitolo: inchiostro principale + secondo passaggio per le sovrastampe.
export const CHAPTER_INKS: Record<number, [InkName, InkName]> = {
  1: ['pink', 'yellow'],
  2: ['blue', 'pink'],
  3: ['orange', 'blue'],
  4: ['green', 'violet'],
  5: ['violet', 'yellow'],
  6: ['teal', 'pink'],
  7: ['yellow', 'blue'],
  8: ['red', 'teal'],
  9: ['blue', 'yellow'],
  10: ['pink', 'green'],
  11: ['green', 'orange'],
  12: ['orange', 'violet'],
  13: ['violet', 'green'],
  14: ['teal', 'orange'],
}

export const chInk = (n: number) => INK[CHAPTER_INKS[n]?.[0] ?? 'pink']
export const chInk2 = (n: number) => INK[CHAPTER_INKS[n]?.[1] ?? 'blue']
export const chSoft = (n: number) => SOFT[CHAPTER_INKS[n]?.[0] ?? 'pink']
// testo leggibile sopra l'inchiostro pieno del capitolo
// (contrasto misurato: bianco solo su blu, viola e rosso)
export const onInk = (name: InkName) => (name === 'blue' || name === 'violet' || name === 'red' ? '#ffffff' : INK.ink)
/** Testo leggibile sopra un inchiostro dato come esadecimale. */
export const onHex = (hex: string) => ([INK.blue, INK.violet, INK.red, INK.ink] as string[]).includes(hex) ? '#ffffff' : INK.ink
export const chOnInk = (n: number) => onInk(CHAPTER_INKS[n]?.[0] ?? 'pink')

/** Variabili CSS per colorare una pagina o una scheda con l'inchiostro del capitolo. */
export function chVars(n: number): CSSProperties {
  return {
    ['--accent' as string]: chInk(n),
    ['--accent-2' as string]: chInk2(n),
    ['--accent-soft' as string]: chSoft(n),
    ['--on-accent' as string]: chOnInk(n),
    ['--shadow' as string]: chInk(n),
    ['--chip' as string]: chInk(n),
  }
}
