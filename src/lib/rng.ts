import type { Rng } from './types'

// Generatore pseudo-casuale con seme (mulberry32): esercizi riproducibili dato il seme.
export function makeRng(seed = Date.now() ^ (Math.random() * 1e9)): Rng {
  let s = seed >>> 0
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1))
  const pick = <T,>(arr: T[]) => arr[Math.floor(next() * arr.length)]
  const shuffle = <T,>(arr: T[]) => {
    const a = arr.slice()
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const sample = <T,>(arr: T[], k: number) => shuffle(arr).slice(0, k)
  return { next, int, pick, shuffle, sample }
}

export function distinctInts(rnd: Rng, n: number, lo: number, hi: number): number[] {
  const set = new Set<number>()
  while (set.size < n) set.add(rnd.int(lo, hi))
  return [...set]
}

export function ints(rnd: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rnd.int(lo, hi))
}
