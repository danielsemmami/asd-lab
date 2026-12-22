import { useMemo } from 'react'
import { INK, CHAPTER_INKS } from '../lib/palette'
import { makeRng } from '../lib/rng'

/*
  Copertine generative dei capitoli: un motivo per argomento, stampato in due
  inchiostri sovrapposti (multiply) con un leggero fuori registro.
*/
type Draw = (r: ReturnType<typeof makeRng>, W: number, H: number) => { a: JSX.Element[]; b: JSX.Element[] }

const sw = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }

const motifs: Record<number, Draw> = {
  // 1. curve di crescita
  1: (r, W, H) => {
    const fs = [(x: number) => Math.log2(1 + x * 15) / 4, (x: number) => x, (x: number) => x * x, (x: number) => Math.pow(2, x * 6) / 64]
    const path = (f: (x: number) => number) => Array.from({ length: 30 }, (_, i) => `${i ? 'L' : 'M'}${8 + (i / 29) * (W - 16)},${H - 8 - Math.min(1.1, f(i / 29)) * (H - 20)}`).join(' ')
    return {
      a: fs.slice(0, 2).map((f, i) => <path key={i} d={path(f)} strokeWidth={5 - i} stroke="currentColor" {...sw} />),
      b: fs.slice(2).map((f, i) => <path key={i} d={path(f)} strokeWidth={5 - i} stroke="currentColor" {...sw} />).concat(<circle key="c" cx={W - 20} cy={18 + r.int(0, 8)} r={9} />),
    }
  },
  // 2. albero di ricorsione
  2: (r, W) => {
    const a: JSX.Element[] = []
    const b: JSX.Element[] = []
    const k = r.int(2, 3)
    const rec = (x: number, y: number, w: number, d: number) => {
      ;(d % 2 ? b : a).push(<rect key={`${x}-${y}`} x={x - w / 2} y={y} width={w} height={9} rx={4.5} />)
      if (d >= 3) return
      for (let i = 0; i < k; i++) {
        const nx = x - w / 2 + (w / k) * (i + 0.5)
        ;(d % 2 ? a : b).push(<line key={`l${x}-${y}-${i}`} x1={x} y1={y + 9} x2={nx} y2={y + 24} strokeWidth={2} stroke="currentColor" />)
        rec(nx, y + 24, (w / k) * 0.85, d + 1)
      }
    }
    rec(W / 2, 6, W * 0.8, 0)
    return { a, b }
  },
  // 3. barre da ordinare
  3: (r, W, H) => {
    const n = 11
    const v = r.shuffle(Array.from({ length: n }, (_, i) => i + 1))
    const bw = (W - 20) / n
    return {
      a: v.map((x, i) => (i % 2 ? <rect key={i} x={10 + i * bw} y={H - 8 - (x / n) * (H - 18)} width={bw - 3} height={(x / n) * (H - 18)} rx={3} /> : <g key={i} />)),
      b: v.map((x, i) => (i % 2 ? <g key={i} /> : <rect key={i} x={10 + i * bw} y={H - 8 - (x / n) * (H - 18)} width={bw - 3} height={(x / n) * (H - 18)} rx={3} />)),
    }
  },
  // 4. pila e coda
  4: (r, _W, H) => {
    const a = Array.from({ length: 5 }, (_, i) => <rect key={i} x={14} y={H - 16 - i * 15} width={44} height={12} rx={4} />)
    const b = Array.from({ length: 6 }, (_, i) => <rect key={i} x={74 + i * 13} y={H / 2 - 12 + (r.next() - 0.5) * 3} width={11} height={24} rx={3} />)
    b.push(<path key="ar" d={`M${74} ${H / 2 + 26} h${78} l-7 -5 m7 5 l-7 5`} strokeWidth={3} {...sw} stroke="currentColor" />)
    return { a, b }
  },
  // 5. albero binario
  5: (r, W) => {
    const a: JSX.Element[] = []
    const b: JSX.Element[] = []
    const rec = (x: number, y: number, dx: number, d: number) => {
      for (const s of [-1, 1]) {
        if (d === 3 || (d > 0 && r.next() < 0.3)) continue
        b.push(<line key={`${x}${y}${s}`} x1={x} y1={y} x2={x + s * dx} y2={y + 24} strokeWidth={3} stroke="currentColor" />)
        rec(x + s * dx, y + 24, dx / 2, d + 1)
      }
      a.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={8 - d} />)
    }
    rec(W / 2, 12, W / 4.4, 0)
    return { a, b }
  },
  // 6. AVL: albero bilanciato con freccia di rotazione
  6: (r, W) => {
    const pts = [
      [W / 2, 30],
      [W / 2 - 34, 54],
      [W / 2 + 34, 54],
      [W / 2 - 52, 80],
      [W / 2 - 16, 80],
      [W / 2 + 16, 80],
      [W / 2 + 52, 80],
    ]
    const ed = [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [2, 6],
    ]
    const rot = r.next() < 0.5 ? 1 : -1
    return {
      a: pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} />),
      b: ed.map(([u, v], i) => <line key={i} x1={pts[u][0]} y1={pts[u][1]} x2={pts[v][0]} y2={pts[v][1]} strokeWidth={3} stroke="currentColor" />).concat(<path key="rot" d={`M${W / 2 - 30 * rot} 24 A 30 22 0 0 ${rot > 0 ? 1 : 0} ${W / 2 + 30 * rot} 24`} strokeWidth={4} {...sw} stroke="currentColor" />),
    }
  },
  // 7. tabella hash con liste
  7: (r, W, H) => {
    const m = 8
    const cw = (W - 20) / m
    const a = Array.from({ length: m }, (_, i) => <rect key={i} x={10 + i * cw} y={10} width={cw - 4} height={16} rx={4} />)
    const b: JSX.Element[] = []
    for (let i = 0; i < m; i++) {
      const len = r.int(0, 3)
      for (let j = 0; j < len; j++) b.push(<rect key={`${i}-${j}`} x={10 + i * cw + 2} y={32 + j * 18} width={cw - 8} height={13} rx={4} />)
    }
    return { a, b: b.concat(<line key="h" x1={10} y1={H - 8} x2={W - 10} y2={H - 8} strokeWidth={2} stroke="currentColor" strokeDasharray="4 5" />) }
  },
  // 8. heap a piramide
  8: (r, W) => {
    const a: JSX.Element[] = []
    const b: JSX.Element[] = []
    for (let d = 0; d < 4; d++) {
      const n = 2 ** d
      for (let i = 0; i < n; i++) {
        const x = (W / (n + 1)) * (i + 1)
        const y = 14 + d * 21
        const rr = 9 - d * 1.5
        ;((i + d) % 2 ? a : b).push(<circle key={`${d}-${i}`} cx={x} cy={y} r={rr + r.next()} />)
      }
    }
    return { a, b }
  },
  // 9. foresta Union-Find
  9: (r, W, H) => {
    const a: JSX.Element[] = []
    const b: JSX.Element[] = []
    const roots = [W * 0.2, W * 0.5, W * 0.8]
    roots.forEach((x, k) => {
      a.push(<circle key={`r${k}`} cx={x} cy={18} r={9} />)
      const kids = r.int(2, 3)
      for (let i = 0; i < kids; i++) {
        const cx = x + (i - (kids - 1) / 2) * 18
        b.push(<line key={`${k}-${i}`} x1={cx} y1={H - 22} x2={x} y2={26} strokeWidth={2.5} stroke="currentColor" />)
        b.push(<circle key={`c${k}-${i}`} cx={cx} cy={H - 18} r={6} />)
      }
    })
    return { a, b }
  },
  // 10. Hanoi
  10: (r, W, H) => {
    const a = [0, 1, 2].map((i) => <rect key={i} x={W * (0.2 + i * 0.3) - 2.5} y={14} width={5} height={H - 22} rx={2.5} />)
    const n = 5
    const peg = r.int(0, 2)
    const b = Array.from({ length: n }, (_, i) => {
      const w = 54 - i * 9
      return <rect key={i} x={W * (0.2 + peg * 0.3) - w / 2} y={H - 18 - i * 11} width={w} height={9} rx={4.5} />
    })
    return { a, b }
  },
  // 11. grafo
  11: (r, W, H) => {
    const pts = Array.from({ length: 8 }, (_, i) => [16 + ((i % 4) + r.next() * 0.6) * ((W - 32) / 3.6), 14 + (Math.floor(i / 4) + r.next() * 0.4) * ((H - 28) / 1.4)] as [number, number])
    const a: JSX.Element[] = []
    pts.forEach((p, i) => {
      const j = (i + 1 + r.int(0, 3)) % pts.length
      a.push(<line key={`${i}-${j}`} x1={p[0]} y1={p[1]} x2={pts[j][0]} y2={pts[j][1]} strokeWidth={2.5} stroke="currentColor" />)
    })
    return { a, b: pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={7} />) }
  },
  // 12. visita: anelli BFS
  12: (r, W, H) => {
    const cx = W * (0.35 + r.next() * 0.3)
    const cy = H / 2
    return {
      a: [11, 21, 31, 41].map((rr, i) => <circle key={i} cx={cx} cy={cy} r={rr} strokeWidth={i % 2 ? 2 : 5} fill="none" stroke="currentColor" />),
      b: Array.from({ length: 9 }, (_, i) => {
        const ang = (i / 9) * Math.PI * 2 + r.next()
        const rr = 11 + 10 * (i % 4)
        return <circle key={i} cx={cx + Math.cos(ang) * rr} cy={cy + Math.sin(ang) * rr} r={5} />
      }),
    }
  },
  // 13. MST
  13: (r, W, H) => {
    const pts = Array.from({ length: 9 }, () => [14 + r.next() * (W - 28), 12 + r.next() * (H - 24)] as [number, number])
    const inT = [0]
    const a: JSX.Element[] = []
    while (inT.length < pts.length) {
      let best: [number, number, number] = [1e9, 0, 0]
      for (const i of inT)
        for (let j = 0; j < pts.length; j++)
          if (!inT.includes(j)) {
            const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
            if (d < best[0]) best = [d, i, j]
          }
      inT.push(best[2])
      a.push(<line key={a.length} x1={pts[best[1]][0]} y1={pts[best[1]][1]} x2={pts[best[2]][0]} y2={pts[best[2]][1]} strokeWidth={4} stroke="currentColor" strokeLinecap="round" />)
    }
    return { a, b: pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={6} />) }
  },
  // 14. raggi di cammini minimi
  14: (r, W, H) => {
    const sx = 18
    const sy = H / 2
    const a: JSX.Element[] = []
    const b: JSX.Element[] = []
    for (let i = 0; i < 6; i++) {
      const ty = 10 + (i / 5) * (H - 20)
      const mx = W * (0.35 + r.next() * 0.25)
      const my = (sy + ty) / 2 + (r.next() - 0.5) * 18
      ;(i % 2 ? a : b).push(<path key={i} d={`M${sx} ${sy} L${mx} ${my} L${W - 16} ${ty}`} strokeWidth={3} {...sw} stroke="currentColor" />)
      ;(i % 2 ? b : a).push(<circle key={`c${i}`} cx={W - 16} cy={ty} r={5} />)
    }
    a.push(<circle key="s" cx={sx} cy={sy} r={10} />)
    return { a, b }
  },
}

export function ChapterCover({ n, className = '', seed = 0 }: { n: number; className?: string; seed?: number }) {
  const W = 180
  const H = 96
  const [i1, i2] = CHAPTER_INKS[n] ?? ['pink', 'blue']
  const { a, b } = useMemo(() => (motifs[n] ?? motifs[11])(makeRng(n * 977 + seed), W, H), [n, seed])
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden preserveAspectRatio="xMidYMid meet">
      <g style={{ mixBlendMode: 'multiply' }} fill={INK[i2]} color={INK[i2]} transform="translate(3 2.5)" opacity={0.95}>
        {b}
      </g>
      <g style={{ mixBlendMode: 'multiply' }} fill={INK[i1]} color={INK[i1]}>
        {a}
      </g>
    </svg>
  )
}
