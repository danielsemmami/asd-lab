import type { Fact } from '../../tipi'

/* Vero o falso. Ogni frase deve reggersi da sola, senza trucchi di parole. */
const r = String.raw
export const FATTI: Fact[] = [
  // errori e numeri macchina
  [1, r`In $F(10, 3, -2, 2)$ si può scrivere il numero 100.`, false, r`$100 = 0.100 \cdot 10^3$ e l’esponente 3 è troppo grande. Il massimo è $0.999 \cdot 10^2 = 99.9$.`],
  [1, r`Scritto in base 2, il numero $0.1$ ha infinite cifre.`, true, r`È $0.0001100110011\dots$, periodico. Hanno una scrittura finita solo le frazioni con una potenza di 2 al denominatore.`],
  [1, r`Il numero $0.375$ si scrive in base 2 con poche cifre.`, true, r`$0.375 = \tfrac38 = \tfrac14 + \tfrac18$, cioè $(0.011)_2$.`],
  [1, r`In macchina $(a + b) + c$ e $a + (b + c)$ danno sempre lo stesso risultato.`, false, r`Il taglio dopo ogni somma cade in punti diversi. In $F(10, 3)$ con troncamento $(100 + 0.6) + 0.6 = 100$, mentre $100 + (0.6 + 0.6) = 101$.`],
  [1, r`I numeri macchina sono sparsi alla stessa distanza uno dall’altro.`, false, r`Vicino allo zero sono fitti e lontano sono radi. A ogni potenza della base la distanza si moltiplica per $\beta$.`],
  [1, r`Con l’arrotondamento l’errore relativo massimo è la metà di quello con il troncamento.`, true, r`$\tfrac12\beta^{1-t}$ contro $\beta^{1-t}$.`],
  [1, r`Sottrarre due numeri quasi uguali può far sparire quasi tutte le cifre giuste.`, true, r`Le cifre uguali si cancellano e restano quelle in fondo, che sono le più sporche. Si chiama cancellazione.`],
  [1, r`Un algoritmo stabile rende ben condizionato anche un problema mal condizionato.`, false, r`Il condizionamento è del problema e resta quello con qualunque algoritmo. Un algoritmo stabile evita di peggiorare le cose.`],
  [1, r`In Python ~0.1 + 0.2 == 0.3~ vale ~True~.`, false, r`Nessuno dei tre è un numero macchina. La somma viene $0.30000000000000004$.`],
  [1, r`Allargando l’intervallo degli esponenti l’errore relativo di rappresentazione diventa più piccolo.`, false, r`L’errore relativo dipende solo da $\beta$ e $t$. Gli esponenti decidono quanto grande e quanto piccolo può essere un numero.`],
  [1, r`La precisione di macchina è il più piccolo numero positivo che si può scrivere.`, false, r`Il più piccolo positivo è $\beta^{L-1}$. La precisione di macchina misura l’errore relativo, e in doppia precisione è circa $10^{-16}$.`],
  [1, r`Quando $x$ è molto più piccolo di $1$ in macchina può succedere che $1 + x = 1$.`, true, r`Se $x$ è sotto la precisione di macchina, sommandolo a 1 non cambia nessuna delle $t$ cifre.`],

  // Python e NumPy
  [2, r`~A[:, 0]~ su una matrice restituisce un vettore a una dimensione.`, true, r`Un indice singolo fa sparire la sua dimensione, quindi la shape è ~(m,)~.`],
  [2, r`~A[:, 0:1]~ e ~A[:, 0]~ hanno la stessa shape.`, false, r`La prima è ~(m, 1)~, la seconda ~(m,)~. La fetta tiene la dimensione.`],
  [2, r`~np.arange(0, 1, 0.25)~ contiene il numero 1.`, false, r`L’estremo finale non viene mai preso. Escono ~0, 0.25, 0.5, 0.75~.`],
  [2, r`~np.linspace(0, 1, 5)~ contiene il numero 1.`, true, r`~linspace~ prende tutti e due gli estremi e il terzo numero dice quanti punti fare.`],
  [2, r`Fra due array ~A * B~ è il prodotto righe per colonne.`, false, r`L’asterisco moltiplica posto per posto. Il prodotto fra matrici è ~A @ B~.`],
  [2, r`Se cambio una fetta di un array NumPy cambia anche l’array di partenza.`, true, r`La fetta guarda la stessa memoria. Per avere una copia si scrive ~.copy()~.`],
  [2, r`~range(5)~ arriva fino a 5 compreso.`, false, r`Dà ~0, 1, 2, 3, 4~. Sono cinque numeri e l’ultimo è 4.`],
  [2, r`Se ~x~ è un array, ~y = x~ ne crea una copia.`, false, r`~y~ è un secondo nome per lo stesso array. Modificando ~y~ cambia anche ~x~.`],
  [2, r`Se ~x~ ha shape ~(3,)~ anche ~x.T~ ha shape ~(3,)~.`, true, r`Trasporre scambia le dimensioni, e con una sola dimensione non c’è niente da scambiare.`],
  [2, r`In Python ~7 // 2~ vale ~3.5~.`, false, r`~//~ è la divisione intera e dà ~3~. ~7 / 2~ dà ~3.5~.`],
  [2, r`~A.sum(axis=0)~ dà una somma per ogni colonna.`, true, r`Si percorre l’asse delle righe, quindi si scende lungo ogni colonna.`],
  [2, r`~np.zeros(3, 4)~ crea una matrice $3 \times 4$.`, false, r`La shape va passata come una tupla sola, ~np.zeros((3, 4))~. Così il 4 viene letto come tipo dei dati e Python si ferma con un errore.`],

  // dati e modelli
  [3, r`Prevedere il prezzo di una casa è un problema di classificazione.`, false, r`La risposta è un numero su una scala continua, quindi è regressione.`],
  [3, r`Un errore quasi zero sui dati di addestramento garantisce un buon modello.`, false, r`Potrebbe averli imparati a memoria. Conta l’errore sui dati che non ha mai visto.`],
  [3, r`I dati di test si usano per scegliere i parametri del modello.`, false, r`Si guardano alla fine, una volta sola. Se servissero a scegliere, il loro errore non direbbe più niente sui dati nuovi.`],
  [3, r`Un valore molto anomalo sposta la media più della mediana.`, true, r`La media usa tutti i valori, la mediana guarda solo chi sta in mezzo.`],
  [3, r`Dividere ogni colonna per la sua deviazione standard rende confrontabili unità di misura diverse.`, true, r`Dopo la divisione tutte le colonne hanno la stessa ampiezza tipica e nessuna comanda sulle distanze.`],
  [3, r`Per trovare il centroide più vicino basta confrontare i quadrati delle distanze.`, true, r`La radice è crescente, quindi l’ordine non cambia.`],
  [3, r`La somma dei valori assoluti punisce gli errori grandi più della somma dei quadrati.`, false, r`È il contrario. Un errore di 10 pesa 10 con i valori assoluti e 100 con i quadrati.`],
  [3, r`Quando c’è underfitting l’errore è alto anche sui dati di addestramento.`, true, r`Il modello è troppo semplice per seguire i dati, compresi quelli che ha visto.`],
  [3, r`Nell’apprendimento supervisionato ogni esempio ha già la sua risposta.`, true, r`Le etichette ci sono e servono a misurare quanto sbaglia il modello.`],

  // norme e matrici
  [4, r`Per ogni vettore $\|x\|_\infty \le \|x\|_2 \le \|x\|_1$.`, true, r`Con $x = (3, 4)$ vengono 4, 5 e 7.`],
  [4, r`Una matrice con raggio spettrale zero è la matrice nulla.`, false, r`$\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ ha solo l’autovalore zero e non è nulla. Per questo il raggio spettrale non è una norma.`],
  [4, r`Per la norma 1 di una matrice si guardano le colonne.`, true, r`Si sommano i valori assoluti di ogni colonna e si prende la somma più grande. Per la norma infinito si fa lo stesso con le righe.`],
  [4, r`Moltiplicare per una matrice ortogonale non cambia la lunghezza di un vettore.`, true, r`$\|Qx\|_2^2 = x^TQ^TQx = x^Tx$.`],
  [4, r`Una matrice con determinante 1 è ortogonale.`, false, r`$\begin{pmatrix} 2 & 0 \\ 0 & \frac12 \end{pmatrix}$ ha determinante 1 e allunga il primo asse. Vale solo il viceversa, con $\pm 1$.`],
  [4, r`Gli autovalori di una matrice triangolare sono i numeri sulla diagonale.`, true, r`Il determinante di $A - \lambda I$ è il prodotto dei termini $a_{ii} - \lambda$.`],
  [4, r`Una matrice reale simmetrica può avere autovalori complessi non reali.`, false, r`Per il teorema spettrale sono tutti reali.`],
  [4, r`Una matrice simmetrica con tutti gli elementi positivi è definita positiva.`, false, r`$\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$ ha autovalori 3 e $-1$.`],
  [4, r`La somma degli autovalori è uguale alla somma degli elementi sulla diagonale.`, true, r`È la traccia. Il prodotto degli autovalori invece è il determinante.`],
  [4, r`Se $A$ è simmetrica allora $\|A\|_2 = \rho(A)$.`, true, r`In quel caso $A^TA = A^2$ e i suoi autovalori sono $\lambda_i^2$.`],
  [4, r`Una matrice $3 \times 5$ può avere rango 4.`, false, r`Il rango non supera mai il più piccolo fra righe e colonne.`],
  [4, r`$\rho(A) \le \|A\|$ per ogni norma indotta.`, true, r`Se $Av = \lambda v$ allora $|\lambda|\,\|v\| = \|Av\| \le \|A\|\,\|v\|$.`],

  // LU e Cholesky
  [5, r`Ogni matrice invertibile si può scrivere come $A = LU$ senza scambi di righe.`, false, r`$\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ è invertibile e il primo pivot è zero.`],
  [5, r`Con gli scambi di righe la fattorizzazione $PA = LU$ esiste per qualunque matrice quadrata.`, true, r`Anche per una singolare. In quel caso uno zero finisce sulla diagonale di $U$.`],
  [5, r`Con il pivoting parziale i moltiplicatori non superano mai 1 in valore assoluto.`, true, r`Si divide sempre per l’elemento più grande della colonna.`],
  [5, r`Cholesky costa circa la metà della LU.`, true, r`$\frac{n^3}6$ contro $\frac{n^3}3$, perché sfrutta la simmetria.`],
  [5, r`Il fattore $L$ di Cholesky ha tutti 1 sulla diagonale.`, false, r`Quello è il fattore $L$ della LU. In Cholesky sulla diagonale ci sono delle radici quadrate, tutte positive.`],
  [5, r`Se durante Cholesky serve la radice di un numero negativo, la matrice non era definita positiva.`, true, r`È anche il modo più rapido per controllarlo.`],
  [5, r`Una matrice di permutazione è ortogonale.`, true, r`Le sue colonne sono quelle dell’identità in un altro ordine, quindi $P^{-1} = P^T$.`],
  [5, r`Se $A = LU$, il determinante di $A$ è il prodotto dei pivot.`, true, r`$\det L = 1$ e $\det U$ è il prodotto della diagonale. Con gli scambi di righe può cambiare il segno.`],
  [5, r`Il pivoting serve solo quando un pivot è esattamente zero.`, false, r`Anche un pivot minuscolo fa danni. I moltiplicatori diventano enormi e gli errori con loro.`],
  [5, r`Se $n$ raddoppia, il tempo della LU circa raddoppia.`, false, r`Il costo va come $n^3$, quindi diventa circa 8 volte tanto.`],

  // SVD
  [6, r`Ogni matrice ha una SVD, anche se è rettangolare o singolare.`, true, r`È il motivo per cui la si usa così tanto. Autovalori e LU chiedono matrici quadrate.`],
  [6, r`Un valore singolare può essere negativo.`, false, r`$\sigma_i = \sqrt{\lambda_i(A^TA)}$, e una radice non è mai negativa.`],
  [6, r`Il rango è il numero di valori singolari diversi da zero.`, true, r`Al computer si contano quelli più grandi di una soglia, perché gli zeri esatti non capitano quasi mai.`],
  [6, r`I valori singolari di una matrice quadrata coincidono sempre con i suoi autovalori.`, false, r`Succede quando la matrice è simmetrica e semidefinita positiva. $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ ha autovalori 0 e 0, valori singolari 1 e 0.`],
  [6, r`$\|A\|_2$ è il valore singolare più grande.`, true, r`È quanto $A$ può allungare al massimo un vettore lungo 1.`],
  [6, r`La migliore approssimazione di rango $k$ sbaglia di $\sigma_k$ in norma 2.`, false, r`Sbaglia di $\sigma_{k+1}$, il primo valore lasciato fuori.`],
  [6, r`~np.linalg.svd(A)~ restituisce $U$, i valori singolari e $V$.`, false, r`Il terzo è già $V^T$. Trasporlo ancora è l’errore più comune.`],
  [6, r`Se $u$ e $v$ non sono nulli, la matrice $uv^T$ ha rango 1.`, true, r`Ogni sua colonna è un multiplo di $u$.`],
  [6, r`Per l’analisi delle componenti principali prima si toglie la media da ogni colonna.`, true, r`Altrimenti la prima direzione indica la posizione della nuvola invece di come è allungata.`],
  [6, r`Con $k$ abbastanza grande la SVD troncata occupa più memoria della matrice intera.`, true, r`Servono $k(m + n + 1)$ numeri. Conviene finché è meno di $mn$.`],

  // sistemi lineari
  [7, r`Se il residuo è piccolo, la soluzione calcolata è vicina a quella vera.`, false, r`Con un condizionamento grande il residuo può essere minuscolo e la soluzione molto lontana.`],
  [7, r`Il condizionamento di una matrice non è mai più piccolo di 1.`, true, r`$1 = \|I\| = \|AA^{-1}\| \le \|A\|\,\|A^{-1}\|$.`],
  [7, r`Una matrice ortogonale ha $K_2 = 1$.`, true, r`Tutti i valori singolari valgono 1. È il caso migliore possibile.`],
  [7, r`Un determinante vicino a zero vuol dire che la matrice è mal condizionata.`, false, r`$0.01 \cdot I$ di dimensione 10 ha determinante $10^{-20}$ e condizionamento 1.`],
  [7, r`Per risolvere $Ax = b$ il modo migliore è calcolare $A^{-1}$ e moltiplicare.`, false, r`Costa di più ed è meno preciso. Si fattorizza e si risolvono due sistemi triangolari.`],
  [7, r`Se cambia solo $b$ si può riusare la stessa fattorizzazione.`, true, r`La parte cara è fattorizzare. Per un nuovo $b$ bastano circa $n^2$ operazioni.`],
  [7, r`Moltiplicare $A$ per 1000 peggiora il suo condizionamento.`, false, r`$\|A\|$ si moltiplica per 1000 e $\|A^{-1}\|$ si divide per 1000.`],
  [7, r`Il condizionamento dice esattamente di quanto cresce l’errore.`, false, r`Dà il caso peggiore. Nella pratica può andare molto meglio.`],
  [7, r`La matrice di Hilbert $12 \times 12$ ha condizionamento intorno a $10^{16}$.`, true, r`In doppia precisione vuol dire che della soluzione non resta nessuna cifra sicura.`],

  // minimi quadrati
  [8, r`Un problema ai minimi quadrati ha sempre almeno una soluzione.`, true, r`C’è sempre un punto dell’immagine di $A$ più vicino a $b$.`],
  [8, r`Un problema ai minimi quadrati ha sempre una soluzione sola.`, false, r`È unica solo se le colonne di $A$ sono indipendenti.`],
  [8, r`Il residuo della soluzione è perpendicolare a tutte le colonne di $A$.`, true, r`È quello che dicono le equazioni normali, $A^T(b - Ax) = 0$.`],
  [8, r`$K_2(A^TA)$ è il quadrato di $K_2(A)$.`, true, r`È il difetto delle equazioni normali. Con $K_2(A) = 10^8$ non resta più niente.`],
  [8, r`Le equazioni normali sono $AA^Tx = Ab$.`, false, r`Sono $A^TAx = A^Tb$. Con $A$ alta e stretta le dimensioni dell’altra scrittura non tornano nemmeno.`],
  [8, r`Se $Ax = b$ ha una soluzione esatta, i minimi quadrati trovano quella.`, true, r`Lì il residuo è zero, e più piccolo di così non può essere.`],
  [8, r`Aggiungere un’equazione al sistema può far diminuire il residuo minimo.`, false, r`Si aggiunge un quadrato, che non è mai negativo. Il minimo resta uguale o cresce.`],
  [8, r`Con la SVD il problema si risolve anche se le colonne di $A$ sono dipendenti.`, true, r`Si divide solo per i valori singolari diversi da zero e si ottiene la soluzione di norma minima.`],

  // regressione
  [9, r`Una parabola $\theta_0 + \theta_1x + \theta_2x^2$ è un modello lineare.`, true, r`Lineare vuol dire rispetto ai parametri. Le $x$ possono comparire come si vuole.`],
  [9, r`Per 10 punti con ascisse diverse passa sempre un polinomio di grado 9.`, true, r`Dieci coefficienti e dieci condizioni. Passa per tutti, e fra un punto e l’altro può oscillare moltissimo.`],
  [9, r`$R^2$ può essere negativo.`, true, r`Succede quando il modello sbaglia più di quanto farebbe la media, per esempio su dati nuovi.`],
  [9, r`Aumentando il grado l’errore sui dati di test diminuisce sempre.`, false, r`Diminuisce quello sui dati di addestramento. Sui dati nuovi a un certo punto ricomincia a salire.`],
  [9, r`Nella regressione ridge un $\lambda$ più grande dà coefficienti più piccoli.`, true, r`La penalità $\lambda\|\theta\|^2$ pesa di più e tira i coefficienti verso lo zero.`],
  [9, r`$\lambda$ si sceglie guardando l’errore sui dati di addestramento.`, false, r`Lì vincerebbe sempre $\lambda = 0$. Si guarda un insieme di validazione.`],
  [9, r`RMSE ha la stessa unità di misura di $y$.`, true, r`È la radice di una media di quadrati. MSE invece è in unità al quadrato.`],
  [9, r`La retta dei minimi quadrati passa per il punto medio dei dati.`, true, r`Lo dice la prima equazione normale, $\bar y = \theta_0 + \theta_1\bar x$.`],
  [9, r`La matrice di Vandermonde resta ben condizionata anche con un grado alto.`, false, r`Le colonne $x^{k}$ e $x^{k+1}$ si somigliano sempre di più e il condizionamento esplode.`],

  // zeri di funzione
  [10, r`La bisezione può partire da $[-1, 2]$ per $f(x) = x^2$.`, false, r`$f$ è positiva in tutti e due gli estremi. Lo zero c’è, ma la funzione lo tocca senza cambiare segno.`],
  [10, r`Se $f(a)$ e $f(b)$ hanno lo stesso segno, in $[a, b]$ non ci sono zeri.`, false, r`Potrebbero essercene due, o uno in cui la funzione tocca l’asse. Il teorema non dice niente.`],
  [10, r`Per guadagnare una cifra decimale la bisezione fa poco più di tre passi.`, true, r`Serve dividere per 10, e $\log_2 10 \approx 3.32$.`],
  [10, r`Newton converge da qualunque punto di partenza.`, false, r`Bisogna partire abbastanza vicino. Da lontano può scappare o girare in tondo.`],
  [10, r`Su uno zero doppio Newton diventa lineare.`, true, r`Lì $f'$ si annulla insieme a $f$ e l’errore si dimezza circa a ogni passo.`],
  [10, r`Se $|g'(x^*)| < 1$ il punto fisso converge partendo abbastanza vicino.`, true, r`A ogni passo l’errore si moltiplica circa per $|g'(x^*)|$.`],
  [10, r`Con $g'(x^*) = -0.5$ i valori si avvicinano saltando da una parte all’altra.`, true, r`L’errore si dimezza e cambia segno ogni volta.`],
  [10, r`Newton è un caso particolare di punto fisso.`, true, r`Basta prendere $g(x) = x - \frac{f(x)}{f'(x)}$.`],
  [10, r`Ordine 2 vuol dire che a ogni passo l’errore si dimezza.`, false, r`Dimezzarsi è ordine 1. Con ordine 2 l’errore diventa circa il suo quadrato e le cifre giuste raddoppiano.`],

  // ottimizzazione
  [11, r`Se $\nabla f(x) = 0$ allora $x$ è un minimo.`, false, r`Può essere anche un massimo o una sella. Decide l’Hessiana.`],
  [11, r`Il gradiente è perpendicolare alla curva di livello.`, true, r`Lungo la curva di livello $f$ non cambia, quindi la derivata in quella direzione è zero.`],
  [11, r`La direzione $-\nabla f(x)$ punta sempre verso il minimo.`, false, r`È la discesa più ripida lì dove si è. In una valle stretta può puntare quasi di lato.`],
  [11, r`In una funzione convessa ogni minimo locale è anche globale.`, true, r`È quello che rende comode le funzioni convesse.`],
  [11, r`Se il passo è troppo lungo il metodo del gradiente può allontanarsi dal minimo.`, true, r`Per una quadratica succede appena $\alpha > \frac{2}{\lambda_{\max}}$.`],
  [11, r`Se $p^T\nabla f(x) > 0$ allora $p$ è una direzione di discesa.`, false, r`Il segno deve essere negativo. Con quello positivo si sale.`],
  [11, r`Il gradiente stocastico a ogni passo usa tutti i dati.`, false, r`Ne usa uno, o un gruppetto. Ogni passo costa poco e la strada è più irregolare.`],
  [11, r`Una funzione strettamente convessa ha sempre un minimo.`, false, r`$e^x$ è strettamente convessa e continua a scendere senza mai arrivare. Se il minimo c’è, è uno solo.`],
  [11, r`Armijo accetta qualunque passo che faccia scendere la funzione.`, false, r`Chiede una discesa abbastanza grande rispetto alla lunghezza del passo.`],
  [11, r`Una funzione quadratica ha la stessa Hessiana in ogni punto.`, true, r`Le derivate seconde di un polinomio di grado 2 sono costanti.`],

  // equazioni differenziali
  [12, r`Dimezzando il passo l’errore di Eulero circa si dimezza.`, true, r`Il metodo ha ordine 1, quindi l’errore è proporzionale a $h$.`],
  [12, r`Eulero implicito su $y' = -50y$ è stabile con qualunque passo.`, true, r`A ogni passo si divide per $1 + 50h$, che è sempre più grande di 1.`],
  [12, r`Su $y' = -100y$ Eulero esplicito con $h = 0.05$ tende a zero.`, false, r`A ogni passo si moltiplica per $1 - 5 = -4$, quindi i valori esplodono. Serve $h < 0.02$.`],
  [12, r`Eulero esplicito deve risolvere un’equazione a ogni passo.`, false, r`Quello è l’implicito. L’esplicito usa solo valori che conosce già.`],
  [12, r`Per $y' = y$ con $y(0) = 1$ Eulero esplicito resta sotto la soluzione vera.`, true, r`La curva piega verso l’alto e la tangente le sta sotto. In formule $(1 + h)^n < e^{nh}$.`],
  [12, r`Con un passo sempre più piccolo l’errore va a zero anche al computer.`, false, r`Da un certo punto in poi si sommano troppi arrotondamenti e l’errore ricomincia a crescere.`],
  [12, r`Un’equazione con la derivata seconda si può riscrivere come due equazioni con la derivata prima.`, true, r`Si chiama $v = y'$ e si scrive un’equazione per $y$ e una per $v$.`],
  [12, r`L’equazione $y' = f(t, y)$ da sola ha una soluzione sola.`, false, r`Ne ha infinite. Per sceglierne una serve il valore iniziale.`],

  // immagini
  [13, r`Un nucleo con i pesi che sommano 1 lascia com’è un’immagine tutta uguale.`, true, r`Ogni pixel diventa una media di numeri uguali.`],
  [13, r`Un nucleo con i pesi che sommano 0 rende l’immagine più chiara.`, false, r`Dove l’immagine è uniforme dà zero, cioè nero. Si accende solo dove qualcosa cambia.`],
  [13, r`Se il nucleo è simmetrico rispetto al centro, convoluzione e correlazione coincidono.`, true, r`Girarlo di 180 gradi non lo cambia.`],
  [13, r`Se si conosce la sfocatura basta invertire la matrice per riavere l’immagine nitida.`, false, r`Il rumore viene diviso per valori singolari piccolissimi e copre tutto. Serve la regolarizzazione.`],
  [13, r`Un’immagine a colori alta 100 e larga 200 ha shape ~(100, 200, 3)~.`, true, r`Prima le righe, poi le colonne, poi i tre canali rosso, verde e blu.`],
  [13, r`Con un $\lambda$ troppo grande la ricostruzione torna sfocata.`, true, r`Si spengono anche i dettagli buoni insieme al rumore.`],
  [13, r`Il filtro di Sobel serve a sfocare.`, false, r`È una derivata, e trova i bordi. Per sfocare si usa una media o una gaussiana.`],
  [13, r`Con ~mode='same'~ il risultato è grande come l’immagine.`, true, r`Con ~'valid'~ sarebbe più piccolo e con ~'full'~ più grande.`],
  [13, r`Un PSNR più alto vuol dire che le due immagini sono più diverse.`, false, r`È il contrario. Al denominatore c’è l’errore quadratico, quindi cresce quando si somigliano.`],
]
