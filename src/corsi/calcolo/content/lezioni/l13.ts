import { algo, def, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l13: Lesson = {
  n: 13,
  intro: r`Ogni foto che scatti è una matrice, e ogni filtro che le applichi è un’operazione su quella matrice. Nell’ultimo capitolo si rimette insieme quasi tutto il corso. I pixel sono il capitolo 2, la sfocatura è un prodotto con una matrice, e per rimettere a fuoco servono i minimi quadrati, i valori singolari e la regolarizzazione.`,
  sections: [
    {
      title: 'Un’immagine è una griglia di numeri',
      blocks: [
        w('pixel'),
        p(r`Un’immagine in scala di grigi alta $M$ pixel e larga $N$ è una matrice $M \times N$. Il pixel si legge ~img[i, j]~, **prima la riga**, e ~[0, 0]~ è in alto a sinistra. A colori ci sono tre valori per pixel, rosso, verde e blu, quindi un array $M \times N \times 3$.`),
        trap(r`Lo ~shape~ comincia con l’**altezza**. Una foto larga 640 e alta 427 ha ~shape~ uguale a ~(427, 640, 3)~, anche se a voce si dice 640 per 427.`),
        p(r`I valori interi vanno da 0, il nero, a 255, il bianco. Prima di fare conti di solito si portano fra 0 e 1 con $(x - \min)/(\max - \min)$. Le funzioni applicate pixel per pixel cambiano il contrasto. $x^2$ scurisce i toni medi, $\sqrt x$ li schiarisce, $1 - x$ fa il negativo.`),
        q(r`Un’immagine RGB larga 640 pixel e alta 427 ha ~shape~…`, ['~(640, 427, 3)~', '~(427, 640, 3)~', '~(3, 640, 427)~'], 1, r`Righe, cioè altezza, poi colonne, cioè larghezza, poi i tre colori.`),
      ],
    },
    {
      title: 'I bordi',
      blocks: [
        p(r`Un bordo è un punto in cui il valore cambia di colpo. Lo si trova con le differenze fra pixel vicini, che sono la versione discreta della derivata.

$$(D_xx)_{i,j} = x_{i,j+1} - x_{i,j} \qquad (D_yx)_{i,j} = x_{i+1,j} - x_{i,j}$$

$$|Dx|_{i,j} = \sqrt{(D_xx)_{i,j}^2 + (D_yx)_{i,j}^2}$$

Dove l’immagine è uniforme il modulo del gradiente vale zero, sui bordi è grande.`),
      ],
    },
    {
      title: 'Applicare un nucleo',
      blocks: [
        p(r`Un **filtro** è una matrice piccola di pesi, il **nucleo** $K$, che si fa scorrere sull’immagine. In ogni posizione si moltiplicano le caselle che si sovrappongono e si sommano i prodotti. Il risultato è il nuovo valore del pixel al centro.`),
        w('filtro-pixel'),
        f(r`(K \star A)_{ij} = \sum_{a,b=-1}^{1} \ink{a}{K_{a,b}}\,A_{\ink{b}{i+a},\,j+b} \qquad (K * A)_{ij} = \sum_{a,b=-1}^{1} K_{a,b}\,A_{\ink{c}{i-a},\,j-b}`, [
          ['a', 'K_{a,b}', r`I pesi del nucleo, con il centro in $(0, 0)$.`],
          ['b', 'i + a', r`Con il più si ha la **correlazione**, cioè il nucleo si appoggia così com’è.`],
          ['c', 'i - a', r`Con il meno si ha la **convoluzione**, che equivale a girare il nucleo di 180°.`],
        ]),
        ex('Il conto del quiz', r`$B = \begin{pmatrix} 1 & 0 & 1 & 2 \\ -3 & 1 & -\frac12 & 4 \\ 0 & 2 & -2 & 0 \\ 1 & -1 & 0 & -2 \end{pmatrix}$ e $K = \begin{pmatrix} 0 & \frac12 & 0 \\ \frac12 & 1 & \frac12 \\ 0 & \frac12 & 0 \end{pmatrix}$ applicato all’elemento $(2, 3)$.`, [
          [r`\text{centro } -\tfrac12, \quad \text{vicini } 1,\ -2,\ 1,\ 4`, r`Sopra, sotto, a sinistra, a destra.`],
          [r`1\cdot\left(-\tfrac12\right) + \tfrac12(1 - 2 + 1 + 4) = -\tfrac12 + 2 = \tfrac32`],
          [r`\text{La nuova matrice ha } \tfrac32 \text{ in } (2, 3)`, r`Tutto il resto resta uguale.`],
        ]),
        trap(r`Cambia **solo** l’elemento a cui si applica il nucleo. Fra le alternative c’è spesso una matrice con il numero giusto al posto giusto e un altro elemento ritoccato di nascosto. In quel caso la risposta è *nessuna delle altre*.`),
        trap(r`Con nuclei simmetrici correlazione e convoluzione coincidono. Con **Sobel** cambia il segno, e le chiavi dei quiz non sono coerenti. Sulla stessa matrice e con lo stesso nucleo un appello voleva $-3$ e un altro $3$. Calcola con il nucleo com’è. Se il risultato non c’è ma c’è il suo opposto, scegli l’opposto.`),
        algo('convoluzione'),
        q(r`$A = \begin{pmatrix} 2 & 0 & 1 \\ 1 & 3 & -1 \\ 0 & 2 & 4 \end{pmatrix}$. Applicando $\frac19\begin{pmatrix} 1&1&1\\1&1&1\\1&1&1 \end{pmatrix}$ all’elemento centrale si ottiene…`, [r`$A$ con $\frac{12}{9}$ al centro e gli altri elementi invariati`, r`$A$ con $\frac43$ al centro e tutti gli altri divisi per 9`, r`$A$ con $3$ al centro`], 0, r`La somma dei nove numeri è 12, diviso 9 fa $\frac43$. Gli altri elementi non si toccano.`),
      ],
    },
    {
      title: 'I filtri più usati',
      blocks: [
        w('filtri'),
        def('La somma dei pesi', r`Se i pesi sommano a **1** una zona uniforme resta com’è, e il filtro sfoca o aumenta la nitidezza. Se sommano a **0** una zona uniforme diventa zero, e il filtro cerca i bordi.`),
        p(r`- **Box blur**, nucleo $n \times n$ con tutti i pesi uguali a $1/n^2$.
- **Gaussiano**, pesi proporzionali a $e^{-(a^2+b^2)/(2\sigma^2)}$. Con $\sigma$ più grande sfoca di più.
- **Motion blur**, nucleo $1 \times n$ con pesi $1/n$. Imita una foto mossa in orizzontale.
- **Sobel**, una differenza in una direzione e una media nell’altra.`),
        def('Che cosa succede ai lati', r`Sui pixel del bordo il nucleo esce dall’immagine. Si può fingere che fuori ci siano zeri, che l’immagine si rifletta, che si ripeta l’ultimo valore o che ricominci dal lato opposto. Con un nucleo $k \times k$ serve un’immagine estesa a $(M + k - 1) \times (N + k - 1)$.`),
        q(r`Quale nucleo lascia invariata un’immagine costante?`, [r`$\begin{pmatrix} 0&1&0\\1&-4&1\\0&1&0 \end{pmatrix}$`, r`$\frac18\begin{pmatrix} -1&0&1\\-2&0&2\\-1&0&1 \end{pmatrix}$`, r`$\frac1{16}\begin{pmatrix} 1&2&1\\2&4&2\\1&2&1 \end{pmatrix}$`], 2, r`I suoi pesi sommano a 1. Gli altri due sommano a 0 e di un’immagine costante fanno tutta zeri.`),
      ],
    },
    {
      title: 'Come si forma un’immagine rovinata',
      blocks: [
        w('modello-immagine'),
        f(r`y^\delta = \ink{a}{K}\,\ink{b}{x_{true}} + \ink{c}{\delta}`, [
          ['a', 'K', r`La sfocatura dello strumento, descritta dalla *Point Spread Function*, cioè dalla macchia che lascia un punto luminoso.`],
          ['b', 'x_{true}', r`L’immagine vera, che non conosciamo.`],
          ['c', r`\delta`, r`Il rumore del sensore.`],
        ]),
        trap(r`Il rumore si somma **dopo** la sfocatura, perché nasce quando il sensore registra. Le alternative $K(x_{true} + \delta)$ e $Kx_{true} + K\delta$ sfocherebbero anche il rumore. È una domanda che torna in quasi tutti gli appelli recenti.`),
      ],
    },
    {
      title: 'Il problema inverso',
      blocks: [
        p(r`Conosciamo $y^\delta$ e $K$ e vogliamo $x$. Sembra un sistema lineare qualunque, ma la sfocatura cancella i dettagli fini, quindi $K$ ha valori singolari minuscoli ed è **molto mal condizionata**. Invertendola il rumore viene diviso per quei numeri minuscoli ed esplode.`),
        thm('Tikhonov per le immagini', r`Si risolve il problema regolarizzato

$$\min_x\ \tfrac12\|Kx - y^\delta\|_2^2 + \tfrac\lambda2\|x\|_2^2 \quad\Longrightarrow\quad (K^TK + \lambda I)\,x = K^Ty^\delta$$

Con la SVD la ricostruzione diventa $\displaystyle x = \sum_i\frac{\sigma_i}{\sigma_i^2 + \lambda}\,(u_i^Ty^\delta)\,v_i$. Dove $\sigma_i$ è grande non cambia quasi niente, dove è minuscolo il fattore si spegne invece di esplodere.`),
        w('ricostruzione'),
        p(r`Con $\lambda$ troppo piccolo torna il rumore, con $\lambda$ troppo grande l’immagine si appiattisce. Con più rumore serve un $\lambda$ più grande.

Al posto di $\|x\|_2^2$ si può penalizzare il gradiente. $\|\nabla x\|_2^2$ liscia l’immagine, mentre la **variazione totale** $\|\nabla x\|_1$ toglie il rumore e conserva i bordi netti.

Quando l’immagine è grande la matrice $K$ non si costruisce mai, perché avrebbe miliardi di miliardi di elementi. Si applica la sfocatura come funzione e il minimo si cerca con il metodo del gradiente del capitolo 11.`),
        py(`
A = np.array([[4,-1,-3,-2], [-3,5,-4,6], [2,-5,1,-3], [-1,2,-2,4]])
S = np.array([[-1,-2,-1], [0,0,0], [1,2,1]])
zona = A[0:3, 1:4]                      # il 3x3 attorno all'elemento (2, 3)
print(np.sum(zona * S))                 # nucleo com'è
print(np.sum(zona * S[::-1, ::-1]))     # nucleo girato di 180 gradi`, `
3
-3`),
        q(r`Perché non basta risolvere $Kx = y^\delta$?`, [r`Perché $K$ è mal condizionata e il rumore verrebbe amplificato`, r`Perché $K$ non è mai quadrata`, r`Perché il rumore è negativo`], 0, r`La sfocatura ha valori singolari quasi nulli. Dividere il rumore per numeri così piccoli lo fa esplodere.`),
      ],
    },
  ],
  cards: [
    [r`~shape~ di un’immagine RGB alta $M$ e larga $N$`, r`~(M, N, 3)~, prima l’altezza.`],
    [r`Dov’è il pixel ~[0, 0]~?`, r`In alto a sinistra.`],
    [r`Come si applica un nucleo a un elemento?`, r`Si prende l’intorno, si moltiplica casella per casella, si somma. Cambia solo quell’elemento.`],
    [r`Correlazione e convoluzione`, r`La convoluzione usa il nucleo girato di 180°. Con nuclei simmetrici coincidono, con Sobel cambia il segno.`],
    [r`Pesi che sommano a 1 e pesi che sommano a 0`, r`I primi lasciano uguali le zone uniformi, i secondi le portano a zero e trovano i bordi.`],
    [r`Il modello di formazione dell’immagine`, r`$y^\delta = Kx_{true} + \delta$, con il rumore dopo la sfocatura.`],
    [r`Che cos’è la PSF?`, r`La macchia che lo strumento produce al posto di un punto luminoso.`],
    [r`Perché la sfocatura è difficile da invertire?`, r`Ha valori singolari piccolissimi, quindi è mal condizionata e amplifica il rumore.`],
    [r`Ricostruzione con Tikhonov`, r`$(K^TK + \lambda I)x = K^Ty^\delta$`],
    [r`Variazione totale`, r`Penalizza $\|\nabla x\|_1$ e conserva i bordi netti.`],
  ],
}
