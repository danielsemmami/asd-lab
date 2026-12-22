import type { CSSProperties } from 'react'

// Colori condivisi da interfaccia, visualizzazioni e disegni.
export const INK = {
  ink: '#21372f',
  paper: '#f2f6f3',
  pink: '#e79cae',
  blue: '#3a7396',
  yellow: '#f0cb69',
  green: '#93bd83',
  orange: '#eaa673',
  violet: '#75649f',
  teal: '#86bfb6',
  red: '#b34d3c',
} as const

/** Versione chiara e piena dei colori, per i fondi delle illustrazioni. Il testo sopra è sempre scuro. */
const MEDIO: Record<string, string> = {
  [INK.pink]: '#f0bcc8',
  [INK.blue]: '#a9cddb',
  [INK.yellow]: '#f6dd97',
  [INK.green]: '#bcd8ae',
  [INK.orange]: '#f3c9a6',
  [INK.violet]: '#c3b8db',
  [INK.teal]: '#b3d8d1',
  [INK.red]: '#e6b0a3',
  [INK.ink]: '#cfe2e6',
}
export const medio = (hex: string) => MEDIO[hex] ?? hex

export type InkName = Exclude<keyof typeof INK, 'ink' | 'paper'>

export const SOFT: Record<InkName, string> = {
  pink: '#f8e0e5',
  blue: '#d5e5ee',
  yellow: '#fbf0cd',
  green: '#dcebd5',
  orange: '#f9e5d5',
  violet: '#e4def0',
  teal: '#d7eae6',
  red: '#f4dad3',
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
