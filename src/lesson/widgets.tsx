import type { WidgetId } from '../content/lessons/types'
import { CircularQueue, FibTrees, GraphRepr, GrowthChart, MasterCalc, MstRules } from '../components/Tools'
import { BoundsLab, DecisionTree, RecursionTree, StableDemo, TimesTable } from './widgetsA'
import { Amortized, HashLoad, HeapIndex, Heights, Rotations, Tour } from './widgetsB'
import { Brackets, Coins, RankTrees, Relax, Waves } from './widgetsC'

/** Le figure interattive che le lezioni possono richiamare per nome. */
export const WIDGETS: Record<WidgetId, () => JSX.Element> = {
  limiti: BoundsLab,
  tempi: TimesTable,
  crescita: GrowthChart,
  ricorsione: RecursionTree,
  master: MasterCalc,
  decisione: DecisionTree,
  stabile: StableDemo,
  ammortizzata: Amortized,
  coda: CircularQueue,
  giro: Tour,
  altezza: Heights,
  rotazione: Rotations,
  fibonacci: FibTrees,
  carico: HashLoad,
  indici: HeapIndex,
  rango: RankTrees,
  resto: Coins,
  rappresentazioni: GraphRepr,
  strati: Waves,
  parentesi: Brackets,
  regole: MstRules,
  rilassa: Relax,
}
