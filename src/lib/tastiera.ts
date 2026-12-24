import { device } from './pwa'

/**
 * Vero solo al computer, con mouse e tastiera. Su telefono e tablet mettere il cursore in un campo apre la tastiera
 * sopra la pagina, quindi lì il fuoco si sposta soltanto quando qualcuno tocca.
 */
export const COL_MOUSE = typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)

/** Su iPhone e iPad la tastiera dei numeri non ha il meno. */
export const SENZA_MENO = device() === 'ios'
export const cambiaSegno = (v: string) => (/^\s*[-−]/.test(v) ? v.replace(/^\s*[-−]\s*/, '') : `-${v.trimStart()}`)
