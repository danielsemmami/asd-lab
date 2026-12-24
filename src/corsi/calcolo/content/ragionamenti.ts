/*
  Dimostrazioni e svolgimenti a pezzi. I passi sono in ordine; `free` elenca i
  gruppi di passi vicini che si possono scambiare; `fakes` i passi falsi, con il
  motivo per cui lo sono.
*/
import type { Proof } from '../../tipi'

const r = String.raw
type Riga = [id: string, ch: number, title: string, t: string, steps: string[], fakes: [string, string][], free?: number[][]]
const RIGHE: Riga[] = [
  ['taglio', 1, 'Quanto sbaglia il troncamento', r`Se $x$ è rappresentabile con troncamento in $F(\beta, t, L, U)$, allora $$\frac{|\mathrm{fl}(x) - x|}{|x|} < \beta^{1-t}.$$`, [
    r`Si scrive $x = m \cdot \beta^p$ con $\beta^{-1} \le |m| < 1$.`,
    r`Il troncamento cancella le cifre dopo la $t$-esima, che insieme valgono meno di $\beta^{-t}$. Quindi $|\mathrm{fl}(x) - x| < \beta^{-t}\,\beta^p$.`,
    r`Per dividere serve sapere quanto è grande $|x|$. Siccome $|m| \ge \beta^{-1}$, si ha $|x| \ge \beta^{p-1}$.`,
    r`Si fa il rapporto e $\beta^p$ si semplifica. Resta $\beta^{-t} \cdot \beta = \beta^{1-t}$.`,
  ], [
    [r`Siccome $|m| < 1$, si ha $|x| \ge \beta^p$.`, r`Da $|m| < 1$ segue $|x| < \beta^p$, che è un limite dall’alto. Per dividere serve un limite dal basso.`],
    [r`Il troncamento sbaglia al massimo di $\tfrac12\beta^{-t}$ sulla mantissa.`, r`Quello è l’arrotondamento, che sceglie il numero più vicino. Il troncamento può sbagliare di quasi un’unità intera.`],
  ]],
  ['conto', 1, 'Un conto con tre cifre', r`In $F(10, 3, -5, 5)$ con troncamento, $12.47 + 0.03869$ dà $12.4$.`, [
    r`Si normalizzano i dati, $0.1247 \cdot 10^2$ e $0.3869 \cdot 10^{-1}$.`,
    r`Si tengono tre cifre di mantissa. Restano $12.4$ e $0.0386$.`,
    r`Si fa la somma esatta dei due valori tagliati, $12.4386$.`,
    r`Si normalizza anche il risultato, $0.124386 \cdot 10^2$.`,
    r`Si tengono di nuovo tre cifre e viene $0.124 \cdot 10^2 = 12.4$.`,
  ], [
    [r`Si sommano i dati di partenza, $12.47 + 0.03869 = 12.50869$.`, r`I dati entrano in macchina già tagliati. Con quelli interi il risultato finale sarebbe $12.5$, che è sbagliato.`],
    [r`Si tengono tre cifre dopo la virgola. Restano $12.470$ e $0.038$.`, r`Contano le cifre della mantissa normalizzata, non i decimali.`],
  ]],
  ['reshape', 2, 'Seguire tre righe di NumPy', r`Con ~A = np.arange(6).reshape((2, 3))~ e ~x = np.ones(3)~ il prodotto ~A @ x~ vale ~[ 3. 12.]~.`, [
    r`~np.arange(6)~ dà i numeri da 0 a 5.`,
    r`~reshape~ li mette in tabella riempiendo una riga alla volta, quindi le righe sono $(0, 1, 2)$ e $(3, 4, 5)$.`,
    r`~A~ ha 3 colonne e ~x~ ha 3 elementi, quindi il prodotto si può fare e dà un vettore lungo 2.`,
    r`Ogni riga moltiplicata per un vettore di uno dà la somma della riga.`,
    r`Le somme sono 3 e 12. Hanno il punto perché ~np.ones~ crea numeri decimali.`,
  ], [
    [r`~reshape~ riempie una colonna alla volta, quindi le righe sono $(0, 2, 4)$ e $(1, 3, 5)$.`, r`NumPy riempie per righe. Per colonne va detto apposta, con ~order='F'~.`],
    [r`Il risultato ha shape ~(2, 1)~.`, r`~x~ ha una dimensione sola, quindi anche il risultato, che ha shape ~(2,)~.`],
  ]],
  ['modello', 3, 'Costruire un modello', r`Dai dati a un modello di cui ci si può fidare.`, [
    r`Si mescolano gli esempi e se ne mette da parte una fetta per il test.`,
    r`Si sceglie una famiglia di funzioni con dei parametri, per esempio le rette.`,
    r`Si decide come misurare l’errore, cioè la perdita.`,
    r`Si cercano i parametri che rendono minima la perdita sui dati di addestramento.`,
    r`Si misura l’errore sugli esempi messi da parte all’inizio.`,
  ], [
    [r`Si cercano i parametri che rendono minima la perdita su tutti gli esempi, compresi quelli di test.`, r`Se il modello vede anche i dati di test, il loro errore non dice più come andrà con quelli nuovi.`],
    [r`Si aumentano i parametri finché l’errore sui dati di addestramento è zero.`, r`Così il modello impara a memoria anche il rumore. È overfitting.`],
  ], [[1, 2]]],
  ['ortogonali', 4, 'Le ortogonali conservano le lunghezze', r`Se $Q$ è ortogonale allora $\|Qx\|_2 = \|x\|_2$ per ogni $x$.`, [
    r`Conviene lavorare con il quadrato, $\|Qx\|_2^2 = (Qx)^T(Qx)$.`,
    r`Trasponendo un prodotto l’ordine si scambia, quindi si ottiene $x^TQ^TQ\,x$.`,
    r`In mezzo è comparso $Q^TQ$, che per una matrice ortogonale è l’identità.`,
    r`Resta $x^Tx = \|x\|_2^2$.`,
    r`Due numeri non negativi con lo stesso quadrato sono uguali.`,
  ], [
    [r`Trasponendo un prodotto si ottiene $Q^Tx^TQ\,x$.`, r`$(Qx)^T = x^TQ^T$. L’ordine si rovescia.`],
    [r`$Q$ ha determinante 1, quindi si può togliere.`, r`Avere determinante 1 non basta, e può essere anche $-1$. Quello che serve è $Q^TQ = I$.`],
  ]],
  ['positivi', 4, 'Perché gli autovalori sono positivi', r`Se $A$ è simmetrica e definita positiva, ogni suo autovalore è positivo.`, [
    r`Si prende un autovettore $v \ne 0$, con $Av = \lambda v$.`,
    r`Si moltiplica a sinistra per $v^T$ e si ottiene $v^TAv = \lambda\,v^Tv$.`,
    r`Il numero $v^TAv$ è positivo, perché $A$ è definita positiva.`,
    r`Il numero $v^Tv = \|v\|_2^2$ è positivo, perché $v$ non è nullo.`,
    r`Allora $\lambda$ è il rapporto fra due numeri positivi.`,
  ], [
    [r`Si divide per $v$ e resta $A = \lambda$.`, r`Per un vettore non si può dividere. Per questo si moltiplica a sinistra per $v^T$, e tutto diventa un numero.`],
    [r`Siccome gli elementi di $A$ sono positivi, anche $\lambda$ lo è.`, r`Una matrice definita positiva può avere elementi negativi fuori dalla diagonale, e tanti elementi positivi non bastano a renderla definita positiva.`],
  ], [[2, 3]]],
  ['lu3', 5, 'LU di una 3 per 3', r`Senza scambi, $$\begin{pmatrix} 2 & 1 & 1 \\ 4 & 3 & 3 \\ 8 & 7 & 9 \end{pmatrix} = \begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 4 & 3 & 1 \end{pmatrix}\begin{pmatrix} 2 & 1 & 1 \\ 0 & 1 & 1 \\ 0 & 0 & 2 \end{pmatrix}$$`, [
    r`Il primo pivot è 2 e i moltiplicatori della prima colonna sono $\frac42 = 2$ e $\frac82 = 4$.`,
    r`Si toglie la prima riga 2 volte dalla seconda e 4 volte dalla terza. Restano $(0, 1, 1)$ e $(0, 3, 5)$.`,
    r`Il secondo pivot è 1 e il moltiplicatore è $\frac31 = 3$.`,
    r`Si toglie la seconda riga 3 volte dalla terza e resta $(0, 0, 2)$.`,
    r`Le righe rimaste formano $U$. I moltiplicatori 2, 4 e 3, con il loro segno, vanno sotto la diagonale di $L$.`,
  ], [
    [r`Il secondo pivot è 3, l’elemento al centro della matrice di partenza.`, r`Al secondo passo si lavora sulla matrice già modificata, e lì al centro c’è 1.`],
    [r`Sotto la diagonale di $L$ vanno $-2$, $-4$ e $-3$, perché le righe sono state sottratte.`, r`In $L$ ci vanno i moltiplicatori con il segno che hanno. Basta controllare la seconda riga, $2 \cdot (2, 1, 1) + (0, 1, 1) = (4, 3, 3)$.`],
  ]],
  ['palu', 5, 'Un sistema con la LU', r`Conoscendo $PA = LU$ si risolve $Ax = b$ con due sistemi triangolari.`, [
    r`Si scambiano le righe di tutte e due le parti, $PAx = Pb$.`,
    r`Al posto di $PA$ si scrive $LU$, quindi $LUx = Pb$.`,
    r`Si chiama $y$ il vettore $Ux$ e si risolve $Ly = Pb$ con la sostituzione in avanti.`,
    r`Trovato $y$, si risolve $Ux = y$ con la sostituzione all’indietro.`,
    r`Se arriva un altro termine noto si rifanno solo i due sistemi triangolari.`,
  ], [
    [r`Si risolve $Ly = b$ con la sostituzione in avanti.`, r`Le righe sono state scambiate, quindi vanno scambiate anche in $b$.`],
    [r`Si calcola $y = U^{-1}Pb$ e poi $x = L^{-1}y$.`, r`L’ordine è rovesciato. $L$ sta a sinistra, quindi si toglie per prima.`],
  ]],
  ['chol2', 5, 'Cholesky di una 2 per 2', r`$$\begin{pmatrix} 4 & 2 \\ 2 & 10 \end{pmatrix} = LL^T \quad\text{con}\quad L = \begin{pmatrix} 2 & 0 \\ 1 & 3 \end{pmatrix}$$`, [
    r`Si scrive $L$ con tre incognite e si moltiplica, $LL^T = \begin{pmatrix} \ell_{11}^2 & \ell_{11}\ell_{21} \\ \ell_{11}\ell_{21} & \ell_{21}^2 + \ell_{22}^2 \end{pmatrix}$.`,
    r`Dal primo posto $\ell_{11}^2 = 4$, e si prende la radice positiva, $\ell_{11} = 2$.`,
    r`Dal posto accanto $2\,\ell_{21} = 2$, quindi $\ell_{21} = 1$.`,
    r`Dall’ultimo posto $1 + \ell_{22}^2 = 10$, quindi $\ell_{22} = 3$.`,
    r`Sotto le radici ci sono sempre stati numeri positivi, quindi la matrice è definita positiva.`,
  ], [
    [r`Dall’ultimo posto $\ell_{22}^2 = 10$, quindi $\ell_{22} = \sqrt{10}$.`, r`Manca $\ell_{21}^2$. Nell’ultimo posto finisce tutta la seconda riga di $L$ moltiplicata per sé stessa.`],
    [r`Sulla diagonale si mette 1, quindi $\ell_{11} = \ell_{22} = 1$.`, r`È la regola della LU. In Cholesky la diagonale si calcola con le radici.`],
  ]],
  ['svd2', 6, 'Valori singolari a mano', r`I valori singolari di $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$ sono $3\sqrt5$ e $\sqrt5$.`, [
    r`Si calcola $A^TA = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$.`,
    r`Si scrive il polinomio caratteristico, $(25 - \lambda)^2 - 400$.`,
    r`Si annulla quando $25 - \lambda = \pm 20$, cioè per $\lambda = 45$ e $\lambda = 5$.`,
    r`Si fanno le radici, $\sigma_1 = \sqrt{45} = 3\sqrt5$ e $\sigma_2 = \sqrt5$.`,
    r`Controllo veloce, il loro prodotto è $15$, che è il valore assoluto di $\det A$.`,
  ], [
    [r`$A$ è triangolare, quindi i valori singolari sono 5 e 3.`, r`Quelli sono gli autovalori. Per una matrice non simmetrica i valori singolari sono altri numeri.`],
    [r`I valori singolari sono 45 e 5.`, r`Quelli sono gli autovalori di $A^TA$. Manca la radice.`],
  ]],
  ['rangok', 6, 'L’errore di una SVD troncata', r`Tenendo i primi $k$ termini, $\|A - A_k\|_2 = \sigma_{k+1}$.`, [
    r`La SVD scrive $A$ come somma di diadi, $\sigma_1u_1v_1^T + \dots + \sigma_ru_rv_r^T$.`,
    r`$A_k$ tiene le prime $k$, quindi nella differenza restano quelle da $k + 1$ in poi.`,
    r`La differenza è già scritta come una SVD, con valori singolari $\sigma_{k+1}, \dots, \sigma_r$.`,
    r`La norma 2 di una matrice è il suo valore singolare più grande.`,
    r`I valori sono in ordine decrescente, quindi il più grande rimasto è $\sigma_{k+1}$.`,
  ], [
    [r`La norma 2 è la somma dei valori singolari rimasti.`, r`È il più grande. Se si sommano i quadrati e si fa la radice si ottiene la norma di Frobenius.`],
    [r`$A_k$ tiene le prime $k$ righe di $A$.`, r`Tiene le prime $k$ diadi, e ognuna è grande come tutta la matrice.`],
  ]],
  ['kappa', 7, 'Da dove esce il condizionamento', r`Se $Ax = b$ e $A(x + \delta x) = b + \delta b$, allora $$\frac{\|\delta x\|}{\|x\|} \le \|A\|\,\|A^{-1}\|\,\frac{\|\delta b\|}{\|b\|}.$$`, [
    r`Si sottraggono le due equazioni e resta $A\,\delta x = \delta b$.`,
    r`Da qui $\delta x = A^{-1}\delta b$, e passando alle norme $\|\delta x\| \le \|A^{-1}\|\,\|\delta b\|$.`,
    r`Adesso serve un limite per $\|x\|$. Da $b = Ax$ segue $\|b\| \le \|A\|\,\|x\|$.`,
    r`Si riscrive come $\frac{1}{\|x\|} \le \frac{\|A\|}{\|b\|}$.`,
    r`Si moltiplicano le due disuguaglianze.`,
  ], [
    [r`Da qui $\|\delta x\| = \|A^{-1}\|\,\|\delta b\|$, con l’uguale.`, r`La norma di un prodotto è minore o uguale al prodotto delle norme. L’uguale vale solo in casi particolari.`],
    [r`Da $b = Ax$ segue $\|x\| \le \|A\|\,\|b\|$.`, r`$\|A\|$ dice quanto cresce $Ax$ rispetto a $x$. Il limite riguarda $\|b\|$.`],
  ]],
  ['equazioni', 8, 'Da dove vengono le equazioni normali', r`Chi rende minimo $\|Ax - b\|_2^2$ risolve $A^TAx = A^Tb$.`, [
    r`Si sviluppa il quadrato, $x^TA^TAx - 2\,b^TAx + b^Tb$.`,
    r`Si calcola il gradiente rispetto a $x$, che è $2A^TAx - 2A^Tb$.`,
    r`In un minimo il gradiente è zero. Si semplifica il 2 e restano le equazioni normali.`,
    r`Si guarda l’Hessiana, che è $2A^TA$.`,
    r`$A^TA$ è semidefinita positiva, perché $z^TA^TAz = \|Az\|^2 \ge 0$. La funzione è convessa e il punto trovato è davvero un minimo.`,
  ], [
    [r`Si semplifica $A^T$ da tutte e due le parti e resta $Ax = b$.`, r`$A^T$ non è quadrata e non si può invertire. Se si potesse togliere, il sistema avrebbe sempre una soluzione esatta.`],
    [r`Si calcola il gradiente rispetto a $x$, che è $2AA^Tx - 2Ab$.`, r`Le dimensioni non tornano. $x$ ha $n$ componenti e $AA^T$ è $m \times m$.`],
  ]],
  ['retta3', 9, 'Una retta per tre punti', r`La retta dei minimi quadrati per $(0, 1)$, $(1, 2)$, $(2, 4)$ è $\frac56 + \frac32x$.`, [
    r`Si scrive $X$ con una colonna di uno e una con le ascisse. Le righe sono $(1, 0)$, $(1, 1)$, $(1, 2)$.`,
    r`Si calcola $X^TX = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix}$.`,
    r`Si calcola $X^Ty = (7, 10)^T$.`,
    r`Si toglie la prima equazione dalla seconda, $2\theta_1 = 3$, quindi $\theta_1 = \frac32$.`,
    r`Dalla prima $3\theta_0 = 7 - \frac92$, quindi $\theta_0 = \frac56$.`,
  ], [
    [r`Si scrive $X$ mettendo in ogni riga un punto, cioè $(0, 1)$, $(1, 2)$, $(2, 4)$.`, r`Le ordinate stanno nel vettore $y$. In $X$ vanno le potenze delle ascisse, a cominciare da $x^0 = 1$.`],
    [r`Tre punti non sono allineati, quindi la retta non esiste.`, r`Non esiste una retta che passa per tutti e tre. Quella che sbaglia di meno c’è sempre.`],
  ], [[1, 2]]],
  ['ridge', 9, 'Perché la penalità aiuta', r`Per $\lambda > 0$ il sistema $(X^TX + \lambda I)\theta = X^Ty$ ha sempre una sola soluzione.`, [
    r`$X^TX$ è simmetrica e semidefinita positiva, quindi i suoi autovalori $\mu_i$ sono maggiori o uguali a zero.`,
    r`Se $X^TXv = \mu v$, allora $(X^TX + \lambda I)v = (\mu + \lambda)v$.`,
    r`Quindi gli autovalori nuovi sono $\mu_i + \lambda$, tutti almeno uguali a $\lambda$.`,
    r`Siccome $\lambda > 0$, sono tutti positivi e la matrice è definita positiva.`,
    r`Una matrice definita positiva è invertibile, quindi la soluzione è una sola.`,
  ], [
    [r`Quindi gli autovalori nuovi sono $\lambda\mu_i$.`, r`Se si moltiplicassero, uno zero resterebbe zero. Si sommano.`],
    [r`$\lambda I$ aggiunge $\lambda$ a tutti gli elementi della matrice.`, r`Solo a quelli sulla diagonale. Gli altri restano uguali.`],
  ]],
  ['passi', 10, 'Quanti passi fa la bisezione', r`Partendo da $[a, b]$ servono $k \ge \log_2\frac{b - a}{\varepsilon}$ passi perché l’intervallo sia lungo al più $\varepsilon$.`, [
    r`Ogni passo dimezza l’intervallo.`,
    r`Dopo $k$ passi è lungo $\frac{b - a}{2^k}$.`,
    r`Si chiede $\frac{b - a}{2^k} \le \varepsilon$.`,
    r`Si gira la disuguaglianza, $2^k \ge \frac{b - a}{\varepsilon}$.`,
    r`Si fa il logaritmo in base 2, che è crescente e non cambia il verso.`,
    r`$k$ deve essere intero, quindi si arrotonda per eccesso.`,
  ], [
    [r`Dopo $k$ passi è lungo $\frac{b - a}{2k}$.`, r`Dimezzare $k$ volte vuol dire dividere per $2^k$.`],
    [r`$k$ deve essere intero, quindi si arrotonda per difetto.`, r`Con un passo in meno l’intervallo sarebbe ancora troppo lungo.`],
  ]],
  ['contrazione', 10, 'Perché il punto fisso converge', r`Se $|g(x) - g(y)| \le L|x - y|$ con $L < 1$, le iterazioni $x_{k+1} = g(x_k)$ arrivano al punto fisso $x^*$.`, [
    r`Il punto fisso soddisfa $x^* = g(x^*)$.`,
    r`Quindi $|x_{k+1} - x^*| = |g(x_k) - g(x^*)|$.`,
    r`Si usa l’ipotesi e si ottiene $|x_{k+1} - x^*| \le L\,|x_k - x^*|$.`,
    r`Ripetendo per tutti i passi, $|x_k - x^*| \le L^k\,|x_0 - x^*|$.`,
    r`Siccome $L < 1$, la potenza $L^k$ va a zero e l’errore con lei.`,
  ], [
    [r`Siccome $L < 1$, i valori $x_k$ vanno a zero.`, r`A zero va l’errore. I valori vanno verso $x^*$, che può essere qualunque numero.`],
    [r`Ripetendo per tutti i passi, $|x_k - x^*| \le kL\,|x_0 - x^*|$.`, r`A ogni passo si moltiplica per $L$, quindi compare una potenza.`],
  ]],
  ['formula-newton', 10, 'La formula di Newton', r`$$x_{k+1} = x_k - \frac{f(x_k)}{f'(x_k)}$$`, [
    r`Vicino a $x_k$ si sostituisce la curva con la sua tangente, $y = f(x_k) + f'(x_k)(x - x_k)$.`,
    r`Si cerca il punto in cui la tangente taglia l’asse, cioè $y = 0$.`,
    r`Si ottiene $f'(x_k)(x - x_k) = -f(x_k)$.`,
    r`Se $f'(x_k) \ne 0$ si può dividere, e $x - x_k = -\frac{f(x_k)}{f'(x_k)}$.`,
    r`Quel punto è il nuovo valore $x_{k+1}$.`,
  ], [
    [r`Si cerca il punto in cui la tangente è orizzontale.`, r`Una retta tangente ha la stessa pendenza ovunque. Interessa dove incontra l’asse.`],
    [r`Se $f(x_k) \ne 0$ si può dividere, e $x - x_k = -\frac{f'(x_k)}{f(x_k)}$.`, r`Si divide per quello che moltiplica l’incognita, cioè per la derivata.`],
  ]],
  ['ripida', 11, 'La discesa più ripida', r`Fra tutte le direzioni lunghe 1, quella in cui $f$ scende più in fretta è opposta al gradiente.`, [
    r`La derivata di $f$ nella direzione $p$ è il prodotto scalare $p^T\nabla f(x)$.`,
    r`Un prodotto scalare si scrive anche $\|p\|\,\|\nabla f(x)\|\cos\vartheta$, con $\vartheta$ l’angolo fra i due vettori.`,
    r`$\|p\| = 1$ e il gradiente nel punto è fissato, quindi conta solo $\cos\vartheta$.`,
    r`Il valore più piccolo è $\cos\vartheta = -1$, che si ha per $\vartheta = 180°$.`,
    r`Quindi $p$ punta dalla parte opposta al gradiente.`,
  ], [
    [r`Il valore più piccolo è $\cos\vartheta = 0$, che si ha per $\vartheta = 90°$.`, r`Con il coseno zero la derivata è zero. Si cammina lungo una curva di livello, senza scendere.`],
    [r`La derivata di $f$ nella direzione $p$ è la somma $p + \nabla f(x)$.`, r`Quella è un vettore. Una derivata in una direzione è un numero.`],
  ]],
  ['passo-lungo', 11, 'Fino a che passo si converge', r`Su $f(x) = \frac\lambda2x^2$ con $\lambda > 0$ il metodo del gradiente converge se $0 < \alpha < \frac2\lambda$.`, [
    r`La derivata è $\lambda x$, quindi un passo dà $x_{k+1} = x_k - \alpha\lambda x_k$.`,
    r`Si raccoglie, $x_{k+1} = (1 - \alpha\lambda)\,x_k$.`,
    r`Il minimo è in zero, e ci si arriva se quel fattore è più piccolo di 1 in valore assoluto.`,
    r`$|1 - \alpha\lambda| < 1$ vuol dire $-1 < 1 - \alpha\lambda < 1$.`,
    r`Da destra $\alpha > 0$, da sinistra $\alpha < \frac2\lambda$.`,
  ], [
    [r`Il minimo è in zero, e ci si arriva se quel fattore è negativo.`, r`Il segno dice solo se si salta da una parte all’altra. Conta il valore assoluto.`],
    [r`La derivata è $\lambda x$, quindi un passo dà $x_{k+1} = x_k + \alpha\lambda x_k$.`, r`Si va contro la derivata, quindi con il meno. Così ci si allontanerebbe sempre.`],
  ]],
  ['un-passo', 11, 'Un passo del gradiente', r`Per $f(x) = x_1^2 + 3x_2^2$, da $(2, 1)$ con $\alpha = 0.1$ si arriva in $(1.6,\ 0.4)$.`, [
    r`Le derivate parziali sono $2x_1$ e $6x_2$.`,
    r`Nel punto $(2, 1)$ il gradiente vale $(4, 6)$.`,
    r`Si moltiplica per il passo e si ottiene $(0.4,\ 0.6)$.`,
    r`Si toglie dal punto di partenza, $(2 - 0.4,\ 1 - 0.6) = (1.6,\ 0.4)$.`,
    r`Si controlla che la funzione sia scesa. Prima valeva 7, adesso $3.04$.`,
  ], [
    [r`Si somma al punto di partenza, $(2 + 0.4,\ 1 + 0.6) = (2.4,\ 1.6)$.`, r`Il gradiente punta in salita. Lì la funzione vale $13.44$, quasi il doppio di prima.`],
    [r`Nel punto $(2, 1)$ il gradiente vale $(4, 3)$.`, r`La derivata di $3x_2^2$ è $6x_2$, quindi il secondo numero è 6. Il valore 3 è quello della funzione.`],
  ]],
  ['formula-eulero', 12, 'Da dove viene Eulero', r`$$y_{n+1} = y_n + h\,f(t_n, y_n)$$`, [
    r`L’equazione dice che in $t_n$ la pendenza della soluzione è $f(t_n, y_n)$.`,
    r`Si approssima la derivata con un rapporto incrementale, $\frac{y_{n+1} - y_n}{h}$.`,
    r`Si uguagliano i due e si moltiplica per $h$.`,
    r`Si porta $y_n$ a destra. Il valore nuovo si calcola con quelli che si conoscono già.`,
    r`Si avanza il tempo, $t_{n+1} = t_n + h$, e si ricomincia.`,
  ], [
    [r`L’equazione dice che in $t_n$ la pendenza della soluzione è $f(t_{n+1}, y_{n+1})$.`, r`Quella è la pendenza alla fine del passo. Usandola si ottiene Eulero implicito.`],
    [r`Si uguagliano i due e si divide per $h$.`, r`$h$ è al denominatore del rapporto incrementale, quindi per toglierlo si moltiplica.`],
  ]],
  ['stabile', 12, 'Quando Eulero è stabile', r`Su $y' = -\lambda y$ con $\lambda > 0$ Eulero esplicito tende a zero se e solo se $h < \frac2\lambda$.`, [
    r`Un passo dà $y_{n+1} = y_n - h\lambda y_n = (1 - h\lambda)\,y_n$.`,
    r`Dopo $n$ passi $y_n = (1 - h\lambda)^n\,y_0$.`,
    r`Una potenza tende a zero solo se la base è più piccola di 1 in valore assoluto.`,
    r`Siccome $h\lambda > 0$, la base è sempre minore di 1. L’unica cosa da chiedere è $1 - h\lambda > -1$.`,
    r`Cioè $h\lambda < 2$, quindi $h < \frac2\lambda$.`,
  ], [
    [r`Dopo $n$ passi $y_n = y_0 - n h\lambda$.`, r`Così si toglierebbe ogni volta la stessa quantità. Qui si moltiplica ogni volta per lo stesso numero.`],
    [r`La base deve essere positiva, quindi $h < \frac1\lambda$.`, r`Con $h < \frac1\lambda$ non ci sono oscillazioni, ma la convergenza c’è anche con la base negativa, finché resta sopra $-1$.`],
  ]],
  ['a-mano', 13, 'Una convoluzione a mano', r`Come si calcola un pixel della convoluzione con un nucleo $3 \times 3$.`, [
    r`Si gira il nucleo di 180 gradi.`,
    r`Si appoggia il centro del nucleo sul pixel da calcolare.`,
    r`Si moltiplicano le nove coppie di numeri che si sovrappongono.`,
    r`Si sommano i nove prodotti.`,
    r`Si scrive il risultato in una matrice nuova e si passa al pixel accanto.`,
  ], [
    [r`Si traspone il nucleo.`, r`Trasporre è un riflesso rispetto alla diagonale. La convoluzione vuole un giro di 180 gradi, che rovescia righe e colonne.`],
    [r`Si scrive il risultato al posto del pixel vecchio e si continua.`, r`I pixel vicini leggerebbero un valore già cambiato. L’immagine di partenza deve restare com’era.`],
  ]],
  ['rumore', 13, 'Perché invertire non funziona', r`Se $y^\delta = Kx + \delta$, risolvere direttamente $Kz = y^\delta$ dà un’immagine piena di rumore.`, [
    r`Si applica $K^{-1}$ e si ottiene $z = x + K^{-1}\delta$.`,
    r`Il primo pezzo è l’immagine giusta, quindi il problema è il secondo.`,
    r`Con la SVD il secondo pezzo è la somma dei termini $\frac{u_i^T\delta}{\sigma_i}\,v_i$.`,
    r`Una sfocatura ha tanti valori singolari quasi nulli, e dividere per loro ingrandisce tantissimo.`,
    r`Tikhonov mette $\frac{\sigma_i}{\sigma_i^2 + \lambda}$ al posto di $\frac1{\sigma_i}$, che per $\sigma_i$ piccolo si spegne.`,
  ], [
    [r`Il rumore è piccolo, quindi anche il secondo pezzo è piccolo.`, r`Sarebbe vero con un buon condizionamento. Qui $\|K^{-1}\|$ è enorme.`],
    [r`Con la SVD il secondo pezzo è la somma dei termini $\sigma_i\,(u_i^T\delta)\,v_i$.`, r`Quella è $K$ applicata al rumore. Per l’inversa si divide per $\sigma_i$.`],
  ]],
]
export const RAGIONAMENTI: Proof[] = RIGHE.map(([id, ch, title, t, steps, fakes, free]) => ({ id, ch, title, t, steps, fakes, free: free ?? [] }))
