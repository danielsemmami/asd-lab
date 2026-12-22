import { createContext, useContext } from 'react'

export interface PickState {
  enabled: boolean
  target?: 'cell' | 'node' | 'slot' | 'matrix'
  onPick: (id: string) => void
  wrong?: string | null
  right?: string | null
}

export const PickCtx = createContext<PickState>({ enabled: false, onPick: () => {} })
export const usePick = () => useContext(PickCtx)
