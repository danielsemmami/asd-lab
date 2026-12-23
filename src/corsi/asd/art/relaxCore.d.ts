import type p5 from 'p5'

export interface RelaxParams {
  seed: number
  points: number
  neighbors: number
  viscosity: number
  noiseScale: number
  reach: number
  speed: number
  halftone: number
  maxSources: number
  autoSpawn: boolean
  inks: string[]
  paper: string
  ink: string
  width?: number
  height?: number
  parent?: HTMLElement | string
}

export interface RelaxHover {
  d: number
  hops: number
  ink: string
  x: number
  y: number
}

export interface RelaxHooks {
  onSpawn?: (count: number) => void
  onHover?: (info: RelaxHover | null) => void
}

export type RelaxInstance = p5 & {
  regenerate: (params?: Partial<RelaxParams>) => void
  spawnAt: (x: number, y: number) => void
  setParam: <K extends keyof RelaxParams>(key: K, value: RelaxParams[K]) => void
  clearHover: () => void
}

export const RELAX_DEFAULTS: RelaxParams
export function relaxSketch(initial: Partial<RelaxParams>, hooks?: RelaxHooks): (p: p5) => void
