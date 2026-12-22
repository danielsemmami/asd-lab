// Il programma come grafo orientato aciclico: un arco a → b significa
// "per il capitolo b serve il capitolo a". Coordinate in un riquadro 1000 × 640.
export const MAP_POS: Record<number, [number, number]> = {
  1: [70, 300],
  2: [220, 150],
  4: [220, 440],
  3: [395, 175],
  5: [395, 325],
  7: [395, 450],
  11: [395, 570],
  10: [590, 60],
  8: [590, 195],
  6: [590, 325],
  9: [590, 450],
  12: [590, 570],
  13: [765, 480],
  14: [915, 250],
}
export const MAP_EDGES: [number, number][] = [
  [1, 2],
  [1, 4],
  [2, 3],
  [2, 10],
  [4, 5],
  [4, 7],
  [4, 11],
  [3, 8],
  [5, 8],
  [5, 6],
  [5, 9],
  [11, 12],
  [8, 13],
  [9, 13],
  [12, 13],
  [8, 14],
  [10, 14],
  [12, 14],
]

/** Tutti i capitoli che servono prima di `n` (visita all'indietro). */
export function prereqs(n: number): Set<number> {
  const out = new Set<number>()
  const go = (x: number) => MAP_EDGES.forEach(([a, b]) => b === x && !out.has(a) && (out.add(a), go(a)))
  go(n)
  return out
}
export const directPrereqs = (n: number) => MAP_EDGES.filter(([, b]) => b === n).map(([a]) => a)
export const unlocks = (n: number) => MAP_EDGES.filter(([a]) => a === n).map(([, b]) => b)
