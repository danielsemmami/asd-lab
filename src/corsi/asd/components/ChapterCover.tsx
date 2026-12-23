import { algoById } from '../content/chapters'
import { INK } from '../../../lib/palette'
import { Anteprima } from '../viz/Mini'

/** L'algoritmo che fa da copertina a ogni capitolo. */
const COPERTINA: Record<number, string> = { 3: 'quick-sort', 4: 'dynamic-array', 5: 'bst-insert', 6: 'avl', 7: 'hash', 8: 'heapify', 9: 'union-find', 10: 'knapsack', 11: 'cc', 12: 'bfs', 13: 'kruskal', 14: 'dijkstra' }

/** Le curve di crescita, dalla costante all'esponenziale. */
const Curve = () => (
  <svg viewBox="0 0 240 132" className="block w-full" aria-hidden fill="none" strokeLinecap="round" strokeWidth="4">
    <path d="M14 12 V118 H230" stroke={INK.ink} strokeWidth="2.6" />
    <path d="M16 106 H226" stroke={INK.teal} />
    <path d="M16 112 Q44 88 226 78" stroke={INK.blue} />
    <path d="M16 116 L222 48" stroke={INK.green} />
    <path d="M16 116 Q124 104 186 14" stroke={INK.orange} />
    <path d="M16 116 Q92 112 116 14" stroke={INK.red} />
  </svg>
)

/** Un problema che si divide a metà a ogni livello. */
const Ricorsione = () => (
  <svg viewBox="0 0 240 132" className="block w-full" aria-hidden>
    {[1, 2, 4, 8].map((n, l) =>
      Array.from({ length: n }, (_, i) => {
        const w = 212 / n - 5
        return <rect key={`${l}${i}`} x={14 + (i * 212) / n + 2.5} y={10 + l * 29} width={w} height="23" rx="5" fill={[INK.blue, INK.teal, INK.yellow, INK.orange][l]} />
      }),
    )}
  </svg>
)

export function ChapterCover({ n, className = '', basso }: { n: number; className?: string; basso?: boolean }) {
  const a = algoById[COPERTINA[n]]
  return (
    <div className={`pointer-events-none flex justify-center ${basso ? 'items-center lg:justify-end lg:pr-8' : 'items-center'} ${className}`} aria-hidden>
      <div className="aspect-[260/150] h-full max-h-[250px] max-w-full rounded-xl bg-white/75 p-2.5">{a ? <Anteprima algo={a} /> : n === 1 ? <Curve /> : <Ricorsione />}</div>
    </div>
  )
}
