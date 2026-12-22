import type { CSSProperties } from 'react'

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
export const medio = (hex: string) => MEDIO[hex] ?? hex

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

// Ogni capitolo ha un colore principale e uno d'accompagnamento.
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
    ['--chip' as string]: chInk(n),
  }
}
