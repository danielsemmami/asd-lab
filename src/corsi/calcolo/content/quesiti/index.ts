import type { Quesito } from '../../../tipi'
import { CAPITOLI } from './capitoli'
import { FOGLI } from './fogli'
import { SIMULAZIONI } from './simulazioni'

export { PROVE } from './fogli'
export { PROVE_APPUNTI } from './simulazioni'

export const QUESITI: Quesito[] = [...CAPITOLI, ...SIMULAZIONI, ...FOGLI]
export const quesitoDi = Object.fromEntries(QUESITI.map((q) => [q.id, q])) as Record<string, Quesito>
