/**
  Il voto di una prova. Le prove scritte valgono 32 punti, uno per trentesimo, e da
  31 in su c'è la lode. Le altre si riportano in trentesimi.
*/
export const PUNTI_SCRITTO = 32
export function votoProva({ score, total }: { score: number; total: number }): { v: number; lode: boolean; nome: string } {
  const scritta = total === PUNTI_SCRITTO
  const v = total > 0 ? Math.min(30, Math.round(scritta ? score : (score / total) * 30)) : 0
  const lode = scritta && score >= 31
  return { v, lode, nome: lode ? '30 e lode' : String(v) }
}
