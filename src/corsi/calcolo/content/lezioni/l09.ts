import { def, ex, f, p, py, q, r, trap, thm, w, type Lesson } from '../../../../lesson/tipi'

export const l09: Lesson = {
  n: 9,
  intro: r`Con abbastanza parametri si può far passare una curva per qualunque insieme di punti. È una pessima idea quasi sempre. In questo capitolo impari a costruire un modello con i minimi quadrati, a misurare onestamente quanto è buono e a tenerlo a bada quando comincia a inseguire il rumore.`,
  sections: [
    {
      title: 'Dai dati alla matrice',
      blocks: [
        p(r`Si hanno $n$ coppie $(x_i, y_i)$ e si pensa che $y_i = f(x_i) + e_i$, con un po’ di rumore. Come modello si sceglie un polinomio di grado $k$,

$$f(x;\theta) = \theta_0 + \theta_1x + \dots + \theta_kx^k$$

che ha $k + 1$ coefficienti. Scrivendo una riga per ogni dato, tutte le previsioni insieme sono un prodotto $\hat y = \Phi\theta$.`),
        f(r`\Phi = \begin{pmatrix} 1 & x_1 & x_1^2 & \cdots & x_1^k \\ 1 & x_2 & x_2^2 & \cdots & x_2^k \\ \vdots & \vdots & \vdots & & \vdots \\ 1 & x_n & x_n^2 & \cdots & x_n^k \end{pmatrix} \in \R^{\ink{a}{n} \times \ink{b}{(k+1)}}`, [
          ['a', 'n', r`Una riga per ogni **dato**.`],
          ['b', '(k+1)', r`Una colonna per ogni **coefficiente**. La prima è tutta di uni, perché moltiplica $\theta_0$.`],
        ]),
        p(r`Si chiama matrice di **Vandermonde** e i suoi elementi sono $\Phi_{ij} = x_i^{\,j}$, con $j$ che parte da 0. Trovare i coefficienti è il problema dei minimi quadrati del capitolo 8, con equazioni normali $\Phi^T\Phi\,\theta = \Phi^Ty$.`),
        ex('Una retta calcolata a mano', r`Dati $(0, 1)$, $(1, 3)$, $(2, 4)$ e modello $\theta_0 + \theta_1x$.`, [
          [r`\Phi = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{pmatrix} \qquad \Phi^T\Phi = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix} \qquad \Phi^Ty = \begin{pmatrix} 8 \\ 11 \end{pmatrix}`, r`Quanti dati, somma delle $x$, somma delle $x^2$. A destra somma delle $y$ e somma degli $x_iy_i$.`],
          [r`\det = 6 \;\Rightarrow\; \theta = \frac16\begin{pmatrix} 5 & -3 \\ -3 & 3 \end{pmatrix}\begin{pmatrix} 8 \\ 11 \end{pmatrix} = \begin{pmatrix} 7/6 \\ 3/2 \end{pmatrix}`],
          [r`e = \left(-\tfrac16,\ \tfrac13,\ -\tfrac16\right)`, r`I residui hanno somma zero. Succede sempre quando il modello contiene il termine costante.`],
        ]),
        q(r`Per approssimare 8 dati con una parabola ai minimi quadrati, la matrice $X$ è…`, [r`$8 \times 3$ con $X_{ij} = x_i^{\,j}$`, r`$3 \times 8$ con $X_{ij} = x_j^{\,i}$`, r`$8 \times 8$, la matrice completa`], 0, r`Una riga per dato e una colonna per coefficiente. La parabola ne ha tre, $\theta_0, \theta_1, \theta_2$.`),
        trap(r`Leggi bene gli indici. Con 5 dati e una parabola valgono $i = 0, \dots, 4$ e $j = 0, 1, 2$. In un appello erano scambiati in **tutte** le alternative con la formula giusta, e la risposta era *nessuna delle altre*.`),
      ],
    },
    {
      title: 'Misurare l’errore',
      blocks: [
        def('Le misure', r`Con residui $e_i = y_i - \hat y_i$ su $m$ dati,

$$SSE = \sum_i e_i^2 \qquad MSE = \frac{SSE}{m} \qquad RMSE = \sqrt{MSE}$$

$$SST = \sum_i(y_i - \bar y)^2 \qquad R^2 = 1 - \frac{SSE}{SST}$$`),
        p(r`$SSE$ è proprio la quantità che si minimizza, ma cresce con il numero di dati e ha l’unità di $y$ al quadrato. $RMSE$ ha la stessa unità di $y$, quindi si legge meglio. $R^2$ confronta il modello con il più pigro di tutti, quello che prevede sempre la media.`),
        w('erre-quadro'),
        p(r`$R^2 = 1$ vuol dire previsioni perfette, $R^2 = 0$ vuol dire come la media, $R^2 < 0$ peggio della media. Con i minimi quadrati e l’intercetta, sui dati usati per la stima, sta sempre fra 0 e 1. Su dati nuovi può diventare negativo.`),
        ex('Leggere i numeri', r`$SSE = 12$ su $m = 48$ dati, con $SST = 60$.`, [
          [r`MSE = \frac{12}{48} = 0.25 \qquad RMSE = \sqrt{0.25} = 0.5`],
          [r`R^2 = 1 - \frac{12}{60} = 0.8`, r`L’errore quadratico è il 20% di quello che farebbe la media.`],
        ]),
        trap(r`Un $R^2$ alto non è una percentuale di previsioni giuste, non dimostra un rapporto di causa e non garantisce buone previsioni. Aggiungendo parametri l’$R^2$ di training **non scende mai**, anche quando il modello peggiora.`),
      ],
    },
    {
      title: 'Troppo rigido, troppo flessibile',
      blocks: [
        w('grado'),
        p(r`L’errore di **training** non aumenta mai al crescere del grado, perché ogni famiglia di polinomi contiene le precedenti. Se guardi solo quello, il grado più alto sembra sempre il migliore. L’errore di **test** racconta un’altra storia. Scende finché il modello coglie la forma vera e poi risale.

L’underfitting si vede subito, perché il residuo è grande. L’overfitting si nasconde, perché il residuo è piccolo per finta.`),
        def('Come si valuta un modello', r`1. Si separano i dati in training e test.
2. Si stimano i coefficienti usando **solo** il training.
3. Si calcola l’errore sul test.
4. Si sceglie il grado in base all’errore sui dati non usati. A parità di errore vince il modello più semplice.`),
        q(r`Aumentando il grado del polinomio, l’errore di training…`, ['non aumenta mai', 'prima scende e poi risale', 'aumenta sempre'], 0, r`Un polinomio di grado 5 può sempre imitare quello di grado 4 mettendo a zero l’ultimo coefficiente, quindi non può fare peggio sugli stessi dati. È l’errore di test che prima scende e poi risale.`),
      ],
    },
    {
      title: 'La regolarizzazione di Tikhonov',
      blocks: [
        p(r`Quando il grado è troppo alto i coefficienti diventano enormi e si compensano a vicenda. L’idea è farglieli pagare, aggiungendo alla perdita una multa proporzionale alla loro grandezza.`),
        f(r`\min_\theta\ \tfrac12\ink{a}{\|X\theta - y\|_2^2} + \tfrac{\ink{b}{\lambda}}{2}\ink{c}{\|\theta\|_2^2}`, [
          ['a', r`\|X\theta - y\|_2^2`, r`Quanto il modello si allontana dai dati.`],
          ['b', r`\lambda`, r`Quanto pesa la multa. Si sceglie prima, ed è positivo.`],
          ['c', r`\|\theta\|_2^2`, r`Quanto sono grandi i coefficienti.`],
        ]),
        w('ridge'),
        thm('Le equazioni di Tikhonov', r`Annullando il gradiente si ottiene

$$(X^TX + \lambda I)\,\theta = X^Ty$$

Per $\lambda > 0$ la matrice è sempre simmetrica **definita positiva**, quindi la soluzione è unica anche se $X$ non ha rango massimo, e si trova con Cholesky.`, [
          r`Il gradiente del primo termine è $X^T(X\theta - y)$, quello del secondo è $\lambda\theta$. La somma uguale a zero, raccogliendo $\theta$, dà la formula.`,
          r`Se $X^TXv = \mu v$ allora $(X^TX + \lambda I)v = (\mu + \lambda)v$. Ogni autovalore $\mu \ge 0$ si sposta di $\lambda$ verso destra, quindi diventa strettamente positivo.`,
        ]),
        p(r`Con $\lambda = 0$ si ritrovano le equazioni normali. Con $\lambda$ troppo piccolo torna l’overfitting, con $\lambda$ troppo grande i coefficienti si schiacciano verso zero e arriva l’underfitting. Scegliere un buon $\lambda$ è più facile che indovinare il grado, perché l’intervallo di valori buoni è ampio.`),
        trap(r`La penalità $\|\theta\|_2^2$ rimpicciolisce tutti i coefficienti ma **non** li annulla esattamente. A dare coefficienti proprio nulli è un’altra penalità, $\|\theta\|_1$. E le equazioni normali si ritrovano mettendo a zero il **parametro** $\lambda$, non i coefficienti.`),
        py(`
x = np.linspace(0, 1, 15)
y = np.sin(2*np.pi*x)
X = np.vander(x, 10, increasing=True)   # colonne 1, x, ..., x^9
th = np.linalg.solve(X.T @ X + 1e-3*np.eye(10), X.T @ y)
print(X.shape, th.shape)`, `
(15, 10) (10,)`),
        q(r`Aumentando $\lambda$ nella regolarizzazione di Tikhonov…`, ['l’errore di training può solo diminuire', 'la norma dei coefficienti diminuisce, e se si esagera si ha underfitting', 'si ottengono coefficienti esattamente nulli'], 1, r`La multa tira i coefficienti verso zero senza annullarli. L’errore di training semmai cresce, perché il modello è meno libero.`),
      ],
    },
  ],
  cards: [
    [r`Dimensioni della matrice di Vandermonde per $n$ dati e grado $k$`, r`$n \times (k+1)$, con $\Phi_{ij} = x_i^{\,j}$ e $j = 0, \dots, k$.`],
    [r`Perché la regressione polinomiale è *lineare*?`, r`Perché è lineare nei parametri $\theta$, anche se non lo è in $x$.`],
    [r`$MSE$ e $RMSE$`, r`$MSE = SSE/m$ e $RMSE = \sqrt{MSE}$, che ha la stessa unità di $y$.`],
    [r`$R^2$`, r`$1 - SSE/SST$. Vale 1 se le previsioni sono perfette, 0 se il modello fa come la media.`],
    [r`L’errore di training al crescere del grado`, r`Non aumenta mai. Per questo non basta a scegliere il modello.`],
    [r`Come si riconosce l’overfitting?`, r`Errore di training basso e errore di test alto.`],
    [r`Equazioni di Tikhonov`, r`$(X^TX + \lambda I)\theta = X^Ty$`],
    [r`Perché $X^TX + \lambda I$ è sempre invertibile?`, r`Gli autovalori diventano $\mu_i + \lambda \ge \lambda > 0$.`],
    [r`$\lambda = 0$ e $\lambda$ enorme`, r`Con zero si ritrovano le equazioni normali, con valori enormi i coefficienti si schiacciano e si ha underfitting.`],
    [r`Tikhonov annulla i coefficienti?`, r`No, li rimpicciolisce. A renderli esattamente nulli è la penalità con la norma 1.`],
  ],
}
