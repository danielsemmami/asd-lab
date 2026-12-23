import type { Algorithm } from '../../../lib/types'
import { armijoAlgo, bisezione, euleroAlgo, euleroImplicitoAlgo, gradienteAlgo, newtonAlgo, puntoFisso } from './iterativi'
import { autovalori, avantiAlgo, choleskyAlgo, indietroAlgo, lu, normali, norme, prodotto, svdMano } from './matrici'
import { centroide, convoluzione, regressione } from './modelli'
import { binario, sommaMacchina } from './numeri'

export const algorithms: Algorithm[] = [
  binario,
  sommaMacchina,
  prodotto,
  centroide,
  norme,
  autovalori,
  lu,
  choleskyAlgo,
  svdMano,
  avantiAlgo,
  indietroAlgo,
  normali,
  regressione,
  bisezione,
  puntoFisso,
  newtonAlgo,
  gradienteAlgo,
  armijoAlgo,
  euleroAlgo,
  euleroImplicitoAlgo,
  convoluzione,
]
