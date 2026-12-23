import type { ComponentType } from 'react'
import { Cancellazione, ContoMacchina, Interruttori, Raddoppi, RettaMacchina, Taglio } from './c01'
import { Assi, Fette, Forme, InUnaRiga, Prodotti, Punti } from './c02'
import { Centroidi, Outlier, SommaResidui, TabellaDati } from './c03'
import { Autovettori, Definita, NormeMatrice, Palle, Stiramento } from './c04'
import { CholeskyMano, PassiLU, PivotPiccolo } from './c05'
import { FormeSvd, Pca, RangoK, SvdCerchio } from './c06'
import { CasoPeggiore, CifrePerse, RetteParallele, Sostituzioni } from './c07'
import { EquazioniNormali, NormaMinima, Proiezione, QuadratiResidui } from './c08'
import { ErreQuadro, Grado, Ridge } from './c09'
import { Bisezione, Convergenza, Newton, PuntoFisso } from './c10'
import { Armijo, Corda, Direzioni, DiscesaMappa, PassoGradiente, Stazionari, Stocastico } from './c11'
import { EuleroPassi, Molla, OrdineUno, Stabilita } from './c12'
import { Filtri, FiltroPixel, ModelloImmagine, PixelNumeri, Ricostruzione } from './c13'

/** Le figure delle lezioni, con il nome che usano i testi. */
export const FIGURE: Record<string, ComponentType> = {
  interruttori: Interruttori,
  raddoppi: Raddoppi,
  'retta-macchina': RettaMacchina,
  taglio: Taglio,
  'conto-macchina': ContoMacchina,
  cancellazione: Cancellazione,
  fette: Fette,
  punti: Punti,
  assi: Assi,
  forme: Forme,
  prodotti: Prodotti,
  'una-riga': InUnaRiga,
  'tabella-dati': TabellaDati,
  centroidi: Centroidi,
  'somma-residui': SommaResidui,
  outlier: Outlier,
  palle: Palle,
  autovettori: Autovettori,
  stiramento: Stiramento,
  'norme-matrice': NormeMatrice,
  definita: Definita,
  'passi-lu': PassiLU,
  'pivot-piccolo': PivotPiccolo,
  'cholesky-mano': CholeskyMano,
  'svd-cerchio': SvdCerchio,
  'rango-k': RangoK,
  pca: Pca,
  'forme-svd': FormeSvd,
  'rette-parallele': RetteParallele,
  sostituzioni: Sostituzioni,
  'caso-peggiore': CasoPeggiore,
  'cifre-perse': CifrePerse,
  'quadrati-residui': QuadratiResidui,
  proiezione: Proiezione,
  'equazioni-normali': EquazioniNormali,
  'norma-minima': NormaMinima,
  grado: Grado,
  ridge: Ridge,
  'erre-quadro': ErreQuadro,
  bisezione: Bisezione,
  'punto-fisso': PuntoFisso,
  newton: Newton,
  convergenza: Convergenza,
  'discesa-mappa': DiscesaMappa,
  passo: PassoGradiente,
  corda: Corda,
  stazionari: Stazionari,
  direzioni: Direzioni,
  armijo: Armijo,
  stocastico: Stocastico,
  'eulero-passi': EuleroPassi,
  stabilita: Stabilita,
  'ordine-uno': OrdineUno,
  molla: Molla,
  pixel: PixelNumeri,
  'filtro-pixel': FiltroPixel,
  filtri: Filtri,
  'modello-immagine': ModelloImmagine,
  ricostruzione: Ricostruzione,
}
