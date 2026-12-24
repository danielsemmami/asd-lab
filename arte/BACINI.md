# Bacini

*La tavola generativa di Calcolo numerico in Mathsterclass.*

Si prende un foglio e lo si considera un pezzo di piano complesso. Sopra ci sono alcuni punti, che sono gli zeri di un polinomio. Ogni altro punto del foglio è una partenza, e da ciascuna si applica il metodo di Newton finché non si arriva vicino a uno zero. Il colore dice quale. Nessuna forma viene disegnata, si sceglie soltanto dove mettere gli zeri e il resto è una conseguenza.

Vicino a uno zero la scelta è ovvia e il colore resta tranquillo. Ai confini la risposta cambia di continuo, perché una partenza spostata di pochissimo può finire dall'altra parte del foglio. In ogni punto di confine si toccano i bacini di tutti gli zeri, e per questo le linee si arricciano senza finire mai. Qui il disegno ha più dettaglio, a qualunque ingrandimento.

Il numero di passi viene reso continuo e usato come una quota. Dove si arriva subito il fondo è chiaro, dove servono molti passi è scuro, e una linea di inchiostro segna ogni passo intero come le isobate di una carta nautica. Le linee si assottigliano dove sono fitte, così il disegno resta leggibile anche sui bordi.

Il metodo ha una versione rilassata, che moltiplica ogni correzione per un numero. Con 1 si ha Newton classico. Con un numero più piccolo i bacini si gonfiano e diventano morbidi, con uno più grande si sfrangiano. Se quel numero è complesso ogni passo ruota un poco, e i confini si avvolgono in spirali.

Il seme decide quanti zeri ci sono, dove stanno e quali inchiostri si usano. Lo stesso seme dà sempre la stessa tavola. Gli zeri poi si possono spostare con le dita, e toccando il foglio si vede la strada che Newton percorre da quel punto.

## Parametri

| parametro | che cosa controlla |
|---|---|
| seme | numero, posizione e inchiostro degli zeri |
| passo | quanto pesa ogni correzione, 1 è Newton classico |
| torsione | parte immaginaria del passo, avvolge i confini |
| linee | spessore delle linee che segnano i passi interi |
| profondità | quanto si scurisce dove servono molti passi |
| ingrandimento | quanta parte del piano entra nel foglio |

Il codice è in `src/corsi/calcolo/arte/bacini.ts`. Gira sulla scheda grafica, e se manca WebGL 2 passa a una versione più lenta calcolata dal processore.
