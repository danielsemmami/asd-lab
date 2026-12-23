import { algo, def, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l05: Lesson = {
  n: 5,
  intro: r`Moltiplicare due matrici è facile. Fare il contrario, cioè spezzare una matrice in due pezzi semplici, è molto più utile. Una volta spezzata, risolvere un sistema diventa una faccenda di pochi conti. L’algoritmo lo conosci già, è l’eliminazione di Gauss con un quaderno accanto su cui segnare quello che si fa.`,
  sections: [
    {
      title: 'Perché fattorizzare',
      blocks: [
        p(r`Fattorizzare vuol dire scrivere $A$ come prodotto di matrici più comode. Una buona fattorizzazione dà tre vantaggi. Le operazioni successive costano poco, gli arrotondamenti restano sotto controllo e si vedono proprietà che prima erano nascoste.

Le famiglie sono due. Quelle **triangolari**, LU e Cholesky, servono per i sistemi lineari. Quelle **ortogonali**, come la SVD del prossimo capitolo, servono per i minimi quadrati e per l’analisi dei dati.`),
        f(r`\ink{a}{A} = \ink{b}{L}\,\ink{c}{U}`, [
          ['a', 'A', r`La matrice di partenza, quadrata.`],
          ['b', 'L', r`Triangolare inferiore con tutti **1 sulla diagonale**. Contiene i moltiplicatori.`],
          ['c', 'U', r`Triangolare superiore, quello che resta alla fine dell’eliminazione.`],
        ]),
        trap(r`Nei quiz più vecchi si scrive $A = LR$. La $R$ è la stessa matrice che qui si chiama $U$, triangolare superiore. Un’alternativa che dice *$L$ con tutti 0 sulla diagonale* oppure *$R$ triangolare inferiore* è sbagliata.`),
      ],
    },
    {
      title: 'Calcolare L e U a mano',
      blocks: [
        p(r`Al passo $k$ si annullano i numeri sotto l’elemento diagonale, che si chiama **pivot**. A ogni riga sotto si sottrae un multiplo della riga del pivot.

1. Il moltiplicatore è $\ell_{ik} = \dfrac{\text{numero da annullare}}{\text{pivot}}$.
2. La riga $i$ diventa riga $i$ meno $\ell_{ik}$ volte la riga $k$.
3. Il moltiplicatore si scrive in $L$, nella stessa posizione del numero annullato.`),
        w('passi-lu'),
        p(r`Perché funziona? Ogni passo è una moltiplicazione a sinistra per una matrice che sottrae righe. Per tornare indietro basta risommare gli stessi multipli, e la matrice che lo fa ha gli stessi numeri con il segno cambiato. Mettendo in fila le inverse i moltiplicatori si affiancano senza mescolarsi, e il risultato è proprio $L$.`),
        ex('Un esempio completo', r`$A = \begin{pmatrix} 2 & 1 & 1 \\ 4 & -6 & 0 \\ -2 & 7 & 2 \end{pmatrix}$`, [
          [r`\ell_{21} = \tfrac42 = 2, \quad R_2 - 2R_1 = (0, -8, -2)`],
          [r`\ell_{31} = \tfrac{-2}{2} = -1, \quad R_3 + R_1 = (0, 8, 3)`, r`Togliere $-1$ volte una riga vuol dire sommarla.`],
          [r`\ell_{32} = \tfrac{8}{-8} = -1, \quad R_3 + R_2 = (0, 0, 1)`, r`Qui il pivot è $-8$, quello della matrice **aggiornata**, non il $-6$ di partenza.`],
          [r`L = \begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ -1 & -1 & 1 \end{pmatrix} \qquad U = \begin{pmatrix} 2 & 1 & 1 \\ 0 & -8 & -2 \\ 0 & 0 & 1 \end{pmatrix}`, r`Controllo sulla terza riga, $-1\cdot(2,1,1) - 1\cdot(0,-8,-2) + (0,0,1) = (-2, 7, 2)$.`],
        ]),
        trap(r`Il segno dei moltiplicatori fa sbagliare molti. In $L$ va scritto *quante volte ho **sottratto** la riga del pivot*. Se hai sommato la riga una volta, in $L$ ci va $-1$.`),
        algo('lu'),
      ],
    },
    {
      title: 'Quanto costa',
      blocks: [
        p(r`Al passo $k$ si aggiornano $(n-k)^2$ numeri. Sommando su tutti i passi si ottiene circa

$$\sum_{k=1}^{n-1}(n-k)^2 \approx \frac{n^3}{3}$$

moltiplicazioni, e altrettante addizioni. È un costo $O(n^3)$, quindi raddoppiando $n$ il tempo diventa circa **otto volte** tanto.`),
        q(r`La fattorizzazione LU di una matrice $1000 \times 1000$ richiede un secondo. Quanto ci vuole circa per una $2000 \times 2000$?`, ['2 secondi', '4 secondi', '8 secondi'], 2, r`Il costo cresce come $n^3$ e $2^3 = 8$.`),
      ],
    },
    {
      title: 'Quando il pivot è zero',
      blocks: [
        p(r`Se un pivot è zero non si può dividere e l’eliminazione si blocca, anche quando la matrice è perfettamente invertibile. Succede con $\begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}$, che ha determinante $-1$.`),
        thm('Quando esiste $A = LU$ senza scambi', r`$A$ ammette fattorizzazione $A = LU$, con $L$ a diagonale unitaria e $U$ non singolare, **se e solo se** tutti i minori principali di testa sono diversi da zero. In quel caso è unica.`),
        p(r`I pivot hanno anche una formula, $u_{kk} = \dfrac{\det A_k}{\det A_{k-1}}$, dove $A_k$ è il quadrato $k \times k$ in alto a sinistra e $\det A_0 = 1$. Per l’esempio di prima vengono $2$, $-16/2 = -8$ e $-16/(-16) = 1$.`),
        trap(r`Guardare la diagonale di $A$ non basta, perché i pivot cambiano a ogni passo. La matrice $\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 5 \\ 1 & 3 & 4 \end{pmatrix}$ ha diagonale $1, 4, 4$ e si blocca al secondo passo. Al contrario $\begin{pmatrix} 1 & 2 \\ 3 & 0 \end{pmatrix}$ ha uno zero in diagonale e funziona benissimo. L’unico pivot che si legge direttamente in $A$ è il primo.`),
        q(r`$A = \begin{pmatrix} 1 & 2 & 0 \\ 2 & 4 & 1 \\ 1 & 1 & 3 \end{pmatrix}$. La fattorizzazione $A = LU$ senza scambi…`, ['esiste, perché la diagonale non ha zeri', 'non esiste, perché al secondo passo il pivot è nullo', r`esiste solo se $A$ è simmetrica`], 1, r`$R_2 - 2R_1 = (0, 0, 1)$, quindi il secondo pivot è zero. In accordo col teorema, $\det A_2 = 1\cdot4 - 2\cdot2 = 0$.`),
      ],
    },
    {
      title: 'Il pivoting parziale',
      blocks: [
        p(r`In teoria basta un pivot diverso da zero. Con un numero finito di cifre serve di più, perché un pivot minuscolo produce moltiplicatori enormi, che ingigantiscono gli arrotondamenti e cancellano gli altri numeri.`),
        w('pivot-piccolo'),
        def('Pivoting parziale', r`Al passo $k$ si cerca nella colonna $k$, dalla riga $k$ in giù, l’elemento di **modulo massimo**. Si scambia la sua riga con la riga $k$ e poi si elimina. Così tutti i moltiplicatori hanno $|\ell_{ik}| \le 1$.`),
        thm('Con gli scambi esiste sempre', r`Per ogni matrice quadrata $A$ esiste una matrice di permutazione $P$ tale che

$$PA = LU$$

con $L$ triangolare inferiore a diagonale unitaria e $U$ triangolare superiore. Se $A$ è non singolare si arriva in fondo in $n - 1$ passi e $U$ è non singolare.`),
        p(r`La $P$ si ottiene applicando all’identità gli stessi scambi fatti su $A$. Se si scambiano due righe quando in $L$ c’è già qualcosa, si scambiano anche i moltiplicatori già scritti. Il costo resta $n^3/3$ e nella pratica il metodo è **stabile**, mentre senza pivoting in generale non lo è.`),
        ex('Pivoting a mano', r`$A = \begin{pmatrix} 0 & 2 & 1 \\ 1 & -2 & -3 \\ 2 & 3 & 1 \end{pmatrix}$. Nella prima colonna il più grande è il 2 in basso.`, [
          [r`PA = \begin{pmatrix} 2 & 3 & 1 \\ 1 & -2 & -3 \\ 0 & 2 & 1 \end{pmatrix}`, r`Si scambiano la prima e la terza riga.`],
          [r`\ell_{21} = \tfrac12, \quad R_2 \to \left(0, -\tfrac72, -\tfrac72\right)`],
          [r`\left|-\tfrac72\right| > |2|`, r`Nessuno scambio al secondo passo.`],
          [r`\ell_{32} = \frac{2}{-7/2} = -\tfrac47, \quad R_3 \to (0, 0, -1)`],
        ]),
        py(`
A = np.array([[0, 2, 1], [1, -2, -3], [2, 3, 1]])
P, L, U = scipy.linalg.lu(A)
print(np.allclose(A, P @ L @ U))
print(np.allclose(P.T @ A, L @ U))`, `
True
True`),
      ],
    },
    {
      title: 'La fattorizzazione di Cholesky',
      blocks: [
        thm('Cholesky', r`Se $A$ è **simmetrica e definita positiva**, esiste un’unica matrice $L$ triangolare **inferiore** con diagonale positiva tale che

$$A = LL^T$$

Il costo è circa $n^3/6$, la metà della LU.`),
        p(r`Le formule fanno paura solo a vederle scritte in generale. A mano si scrive $LL^T$ con delle incognite e si confronta con $A$, un elemento alla volta.`),
        w('cholesky-mano'),
        ex('Una 3 per 3', r`$A = \begin{pmatrix} 4 & 2 & 2 \\ 2 & 5 & 1 \\ 2 & 1 & 5 \end{pmatrix}$, colonna per colonna.`, [
          [r`\ell_{11} = \sqrt4 = 2, \quad \ell_{21} = \tfrac22 = 1, \quad \ell_{31} = \tfrac22 = 1`],
          [r`\ell_{22} = \sqrt{5 - 1^2} = 2, \quad \ell_{32} = \frac{1 - 1\cdot1}{2} = 0`],
          [r`\ell_{33} = \sqrt{5 - 1^2 - 0^2} = 2`, r`Sotto radice c’è sempre l’elemento diagonale meno i quadrati già trovati sulla stessa riga.`],
        ]),
        p(r`Se sotto una radice compare un numero negativo o zero, la matrice non era definita positiva. Quindi Cholesky è anche un **test**, il più economico che ci sia per controllare la definitezza.`),
        algo('cholesky'),
        trap(r`Essere simmetrica non basta. $\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$ è simmetrica ma ha determinante $-3$, quindi Cholesky non esiste. E la $L$ è triangolare **inferiore**, un’alternativa con $L$ superiore è sbagliata.`),
        q(r`Quale di queste matrici ammette la fattorizzazione di Cholesky?`, [r`$\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$`, r`$\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$`, r`$\begin{pmatrix} 0 & 1 \\ 1 & 2 \end{pmatrix}$`], 1, r`Minori $2 > 0$ e $4 - 1 = 3 > 0$. La prima ha determinante $-3$, la terza ha uno zero sulla diagonale.`),
      ],
    },
  ],
  cards: [
    [r`Com’è fatta $L$ nella fattorizzazione LU?`, r`Triangolare inferiore con 1 sulla diagonale. Sotto ci sono i moltiplicatori $\ell_{ik}$.`],
    [r`Moltiplicatore al passo $k$`, r`$\ell_{ik} = a_{ik}^{(k)}/a_{kk}^{(k)}$, calcolato sulla matrice aggiornata.`],
    [r`Quando esiste $A = LU$ senza scambi, con $U$ non singolare?`, r`Se e solo se tutti i minori principali di testa sono diversi da zero.`],
    [r`$A$ invertibile garantisce la LU senza scambi?`, r`No. Controesempio $\begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}$.`],
    [r`Pivoting parziale`, r`Si porta al posto del pivot l’elemento di modulo massimo della colonna. Così $|\ell_{ik}| \le 1$ e il metodo è stabile.`],
    [r`Che cosa dice $PA = LU$?`, r`Con una permutazione $P$ delle righe la fattorizzazione esiste per ogni matrice quadrata.`],
    [r`Costo di LU e di Cholesky`, r`Circa $n^3/3$ e circa $n^3/6$.`],
    [r`Ipotesi di Cholesky`, r`$A$ simmetrica **e** definita positiva. Allora $A = LL^T$ con $L$ triangolare inferiore a diagonale positiva.`],
    [r`Che cosa succede se applichi Cholesky a una matrice non definita positiva?`, r`Sotto una radice compare un numero $\le 0$ e l’algoritmo si ferma. È anche un test di definitezza.`],
    [r`~scipy.linalg.lu~ che cosa restituisce?`, r`$P, L, U$ con $A = PLU$. La sua $P$ è la trasposta di quella in $PA = LU$.`],
  ],
}
