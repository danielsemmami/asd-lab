import type { Quesito } from '../../../tipi'

export const r = String.raw

/** [id, capitolo, domanda, tre risposte, quale è giusta, perché, nota]. L'id non si cambia più, è lo stesso nel database delle sfide. */
export type Riga = [id: string, ch: number, q: string, o: [string, string, string], ok: 0 | 1 | 2, why: string, nota?: string]

export const quesiti = (da: string, righe: Riga[]): Quesito[] => righe.map(([id, ch, q, o, ok, why, nota]) => ({ id, ch, q, o, ok, why, da, ...(nota ? { nota } : {}) }))
