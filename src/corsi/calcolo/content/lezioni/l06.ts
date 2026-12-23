import { def, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l06: Lesson = {
  n: 6,
  intro: r`Ogni matrice, anche rettangolare, anche singolare, fa sempre la stessa cosa. Gira lo spazio, lo allunga lungo gli assi e lo gira di nuovo. La decomposizione ai valori singolari separa le tre mosse, e una volta separate si legge tutto quello che c’è da sapere sulla matrice. Funziona così bene che si usa per comprimere immagini.`,
  sections: [
    {
      title: 'Il teorema, parola per parola',
      blocks: [
        thm('Esistenza della SVD', r`Per **ogni** matrice $A \in \R^{m \times n}$ esistono $U \in \R^{m\times m}$ e $V \in \R^{n\times n}$ **ortogonali** e $\Sigma \in \R^{m\times n}$ **diagonale** tali che

$$A = U\Sigma V^T \qquad \sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_p \ge 0, \quad p = \min(m, n)$$`),
        f(r`A = \ink{a}{U}\,\ink{b}{\Sigma}\,\ink{c}{V^T}`, [
          ['a', 'U', r`Le sue colonne $u_i$ sono i vettori singolari sinistri, una base ortonormale di $\R^m$.`],
          ['b', r`\Sigma`, r`Sulla diagonale ci sono i **valori singolari**, mai negativi e in ordine decrescente.`],
          ['c', 'V^T', r`Le righe di $V^T$, cioè le colonne $v_i$ di $V$, sono i vettori singolari destri, una base ortonormale di $\R^n$.`],
        ]),
        w('svd-cerchio'),
        trap(r`Ogni parola del teorema è stata usata come trabocchetto. La SVD esiste **sempre**, non serve che $A$ sia quadrata né che abbia rango massimo. I valori singolari sono **non negativi**, quindi alcuni possono essere zero. $\Sigma$ è **diagonale**, non ortogonale.`),
        p(r`Letta colonna per colonna, la formula dice che $A$ manda ogni $v_i$ in un multiplo di $u_i$.

$$Av_i = \sigma_i u_i \qquad A^T u_i = \sigma_i v_i$$

I valori singolari sono **unici**. Le matrici $U$ e $V$ no, perché si può cambiare segno a una coppia $u_i, v_i$ insieme e il prodotto resta uguale. Per questo un conto a mano e NumPy possono dare vettori con segni opposti.`),
        q(r`Quale affermazione è vera per la SVD $A = U\Sigma V^T$?`, [r`$U$ e $V$ sono determinate in modo unico da $A$`, r`I valori singolari sono determinati in modo unico da $A$`, r`Esiste solo se $A$ ha rango massimo`], 1, r`I $\sigma_i^2$ sono autovalori di $A^TA$, che dipende solo da $A$. I segni di $u_i$ e $v_i$ si possono invece cambiare a coppie.`),
      ],
    },
    {
      title: 'Valori singolari e autovalori',
      blocks: [
        p(r`Sostituendo la SVD in $A^TA$ le $U$ si semplificano e resta $A^TA = V(\Sigma^T\Sigma)V^T$. È la diagonalizzazione di $A^TA$, quindi

$$\sigma_i = \sqrt{\lambda_i(A^T A)}$$

I $v_i$ sono autovettori di $A^TA$, gli $u_i$ sono autovettori di $AA^T$. Le due matrici hanno gli stessi autovalori **non nulli** $\sigma_1^2, \dots, \sigma_r^2$, e la più grande delle due ha in più degli zeri.`),
        ex('Una SVD a mano', r`$A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$. Dal capitolo 4 sappiamo che $A^TA = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$ ha autovalori $45$ e $5$.`, [
          [r`\sigma_1 = \sqrt{45} = 3\sqrt5 \qquad \sigma_2 = \sqrt5`],
          [r`v_1 = \tfrac{1}{\sqrt2}(1, 1)^T \qquad v_2 = \tfrac{1}{\sqrt2}(1, -1)^T`, r`Gli autovettori di $A^TA$, normalizzati.`],
          [r`u_i = \frac{Av_i}{\sigma_i} \;\Rightarrow\; u_1 = \tfrac{1}{\sqrt{10}}(1, 3)^T \qquad u_2 = \tfrac{1}{\sqrt{10}}(3, -1)^T`, r`Norma 1 e prodotto scalare $3 - 3 = 0$, come deve essere.`],
        ]),
        trap(r`I valori singolari **non** sono gli autovalori di $A$, né quelli di $A^TA$. Sono le radici di questi ultimi. La matrice $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ ha autovalori $0, 0$ e valori singolari $1, 0$. Coincidono con gli autovalori di $A$ solo se $A$ è simmetrica semidefinita positiva.`),
        q(r`$A \in \R^{2\times3}$ ha valori singolari $5$ e $2$. Quali sono gli autovalori di $A^TA$?`, [r`$5,\ 2,\ 0$`, r`$25,\ 4,\ 0$`, r`$25,\ 4$`], 1, r`$A^TA$ è $3 \times 3$, quindi ha tre autovalori. Sono i quadrati dei valori singolari più uno zero.`),
        p(r`In pratica nessuno calcola la SVD passando per $A^TA$, perché formare quel prodotto eleva al quadrato il numero di condizione e rovina i valori singolari piccoli. Le librerie lavorano direttamente su $A$, con un costo di ordine $mn\cdot\min(m, n)$.`),
      ],
    },
    {
      title: 'Che cosa si legge nei valori singolari',
      blocks: [
        def('La tabella da sapere a memoria', r`Con i valori singolari in ordine decrescente,

- il **rango** è quanti sono diversi da zero,
- $\|A\|_2 = \sigma_1$, il più grande,
- $\|A\|_F = \sqrt{\sigma_1^2 + \dots + \sigma_r^2}$,
- $K_2(A) = \dfrac{\sigma_1}{\sigma_n}$, il più grande diviso il più piccolo,
- $\operatorname{Im}(A)$ è generata da $u_1, \dots, u_r$ e $\ker(A)$ da $v_{r+1}, \dots, v_n$.`),
        ex('Una domanda tipica', r`$A$ ha valori singolari $4, 3, 2, 2$.`, [
          [r`\operatorname{rg}(A) = 4 \qquad \|A\|_2 = 4`],
          [r`K_2(A) = \tfrac42 = 2 \qquad \|A\|_F = \sqrt{16 + 9 + 4 + 4} = \sqrt{33}`],
        ]),
        q(r`$A \in \R^{5\times3}$ ha valori singolari $6, 2, 0$. Allora…`, [r`$\operatorname{rg}(A) = 3$ e $\|A\|_2 = 6$`, r`$\operatorname{rg}(A) = 2$ e $\|A\|_F = \sqrt{40}$`, r`$\operatorname{rg}(A) = 2$ e $\|A\|_2 = 8$`], 1, r`Due valori singolari non nulli, quindi rango 2. $\|A\|_F = \sqrt{36 + 4} = \sqrt{40}$ e $\|A\|_2 = 6$, il più grande, non la somma.`),
        p(r`Nei conti al computer un valore singolare non viene quasi mai esattamente zero. Il rango si decide confrontandoli con una soglia piccola in proporzione a $\sigma_1$.`),
      ],
    },
    {
      title: 'Le dimensioni e NumPy',
      blocks: [
        w('forme-svd'),
        py(`
A = np.array([[3., 1.], [1., 3.], [1., 1.]])
U, s, VT = np.linalg.svd(A, full_matrices=False)
print(U.shape, s.shape, VT.shape)
print(np.allclose(U @ np.diag(s) @ VT, A))`, `
(3, 2) (2,) (2, 2)
True`),
        trap(r`~s~ è un **vettore**, non la matrice $\Sigma$. E ~VT~ è già $V^T$, quindi $v_1$ è la prima **riga** ~VT[0]~, mentre $u_1$ è la prima **colonna** ~U[:, 0]~.`),
        q(r`$A \in \R^{7\times3}$. Con ~U, s, VT = np.linalg.svd(A, full_matrices=False)~ si ottiene…`, [r`~U~ $7\times7$, ~s~ con 3 elementi, ~VT~ $3\times3$`, r`~U~ $7\times3$, ~s~ con 3 elementi, ~VT~ $3\times3$`, r`~U~ $7\times3$, ~s~ matrice $3\times3$, ~VT~ $3\times3$`], 1, r`Nella forma ridotta $U$ è $m \times p$ con $p = \min(7, 3) = 3$. ~s~ è sempre un vettore.`),
      ],
    },
    {
      title: 'Diadi e approssimazioni di rango basso',
      blocks: [
        p(r`Un’altra lettura della stessa formula. Una colonna per una riga, $u_i v_i^T$, è una matrice intera di rango 1, e si chiama **diade**. La SVD dice che ogni matrice è una somma di diadi, ordinate dalla più importante alla meno importante.`),
        f(r`A = \underbrace{\ink{a}{\sigma_1 u_1 v_1^T}}_{D_1} + \underbrace{\ink{b}{\sigma_2 u_2 v_2^T}}_{D_2} + \dots + \sigma_r u_r v_r^T`, [
          ['a', 'D_1', r`La diade che pesa di più. Ha le stesse dimensioni di $A$ e rango 1.`],
          ['b', 'D_2', r`La correzione successiva. Dato che $u_i$ e $v_i$ hanno norma 1, quanto conta lo dice solo $\sigma_i$.`],
        ]),
        p(r`Fermandosi dopo $k$ diadi si ottiene $A_k$, un’approssimazione di rango $k$. Con un’immagine, dove la matrice sono i pixel, si vede benissimo che cosa aggiunge ogni diade.`),
        w('rango-k'),
        thm('Eckart e Young', r`$A_k$ è la **migliore** approssimazione di $A$ fra tutte le matrici di rango al più $k$, e

$$\|A - A_k\|_2 = \sigma_{k+1} \qquad \|A - A_k\|_F = \sqrt{\sigma_{k+1}^2 + \dots + \sigma_r^2}$$`, [
          r`Per la formula dell’errore basta guardare che cosa resta. $A - A_k = \sigma_{k+1}u_{k+1}v_{k+1}^T + \dots + \sigma_r u_r v_r^T$ è già scritta come SVD, con valori singolari $\sigma_{k+1}, \dots, \sigma_r$.`,
          r`La norma 2 di una matrice è il suo valore singolare più grande, quindi $\sigma_{k+1}$. La norma di Frobenius è la radice della somma dei quadrati di tutti quelli rimasti.`,
        ]),
        ex('Con i numeri', r`Valori singolari $8, 4, 2, 1$. Ci si ferma a $k = 2$.`, [
          [r`\|A - A_2\|_2 = \sigma_3 = 2`, r`Il primo **scartato**.`],
          [r`\|A - A_2\|_F = \sqrt{2^2 + 1^2} = \sqrt5`],
          [r`\frac{\|A - A_2\|_2}{\|A\|_2} = \frac28 = 0.25`, r`L’errore relativo.`],
        ]),
        trap(r`L’errore è $\sigma_{k+1}$. Le alternative $\sigma_k$ e $\sigma_1$ sono quelle preparate per chi va di fretta, e se compaiono solo loro la risposta giusta è *nessuna delle altre*.`),
        def('Quanto si risparmia', r`Una matrice $m \times n$ contiene $mn$ numeri. $A_k$ ne richiede $k(m + n + 1)$, cioè $k$ colonne di $U$, $k$ colonne di $V$ e $k$ valori singolari. Conviene finché

$$k < \frac{mn}{m + n + 1}$$`),
        q(r`Un’immagine $100 \times 200$ viene approssimata con rango $k = 10$. Quanti numeri servono?`, ['$20\\,000$', '$3\\,010$', '$3\\,000$'], 1, r`$10\,(100 + 200 + 1) = 3010$. Chi risponde $3000$ dimentica i 10 valori singolari.`),
      ],
    },
    {
      title: 'La pseudoinversa',
      blocks: [
        def('Pseudoinversa di Moore e Penrose', r`Esiste per ogni $A \in \R^{m\times n}$ di rango $r$ e vale

$$A^+ = V_r\,\Sigma_r^{-1}\,U_r^T \qquad \Sigma_r^{-1} = \operatorname{diag}(1/\sigma_1, \dots, 1/\sigma_r)$$

Ha dimensioni $n \times m$, scambiate rispetto ad $A$. Se $A$ è quadrata e invertibile, $A^+ = A^{-1}$.`),
        p(r`Si invertono solo i valori singolari diversi da zero e gli altri si lasciano stare. Nel capitolo 8 la pseudoinversa darà la soluzione ai minimi quadrati di norma più piccola.`),
      ],
    },
    {
      title: 'La PCA',
      blocks: [
        p(r`L’analisi delle componenti principali cerca le direzioni lungo cui i dati variano di più. Immagina una nuvola di punti allungata e inclinata. La prima componente è la direzione della nuvola, la seconda è quella perpendicolare. Se tieni solo la prima, ogni punto si descrive con un numero solo e si perde poco.`),
        w('pca'),
        def('La ricetta', r`1. **Centrare**, cioè togliere a ogni colonna la sua media. $X_c = X - \mathbf 1\mu^T$.
2. Calcolare la SVD ridotta $X_c = U\Sigma V^T$.
3. Le direzioni principali sono le righe di $V^T$. I loro numeri si chiamano *loadings*.
4. La varianza lungo $v_i$ è $\sigma_i^2/(N-1)$, e la frazione spiegata è $\sigma_i^2 / \sum_j \sigma_j^2$.
5. Le nuove coordinate, gli *score*, sono $Z = X_cV = U\Sigma$.`),
        trap(r`Senza centrare i dati la prima direzione punta verso la media della nuvola e non lungo la nuvola. È l’errore più comune, e nel grafico qui sopra lo puoi fare apposta.`),
        p(r`Funziona perché la matrice di covarianza dei dati è $C = \frac{1}{N-1}X_c^TX_c$, quindi le direzioni principali sono i suoi autovettori e le varianze i suoi autovalori. La ricostruzione con $k$ componenti è una SVD troncata, e per Eckart e Young è la migliore possibile. Se le variabili hanno scale molto diverse conviene anche dividere ogni colonna per la sua deviazione standard.

Nei quiz degli ultimi anni la PCA non è mai stata chiesta. Serve per i lavori con i dati veri.`),
      ],
    },
  ],
  cards: [
    [r`Per quali matrici esiste la SVD?`, r`Per tutte, rettangolari e singolari comprese.`],
    [r`$A = U\Sigma V^T$, com’è fatto ogni fattore?`, r`$U$ e $V$ ortogonali, $\Sigma$ diagonale con $\sigma_1 \ge \dots \ge \sigma_p \ge 0$.`],
    [r`Legame fra valori singolari e autovalori`, r`$\sigma_i = \sqrt{\lambda_i(A^TA)}$. Non sono gli autovalori di $A$.`],
    [r`Che cosa sono $v_i$ e $u_i$?`, r`Autovettori di $A^TA$ e di $AA^T$. E $Av_i = \sigma_iu_i$.`],
    [r`Rango, norma 2 e norma di Frobenius dai valori singolari`, r`Quanti sono non nulli, il più grande, la radice della somma dei quadrati.`],
    [r`$K_2(A)$ dai valori singolari`, r`$\sigma_{\max}/\sigma_{\min}$`],
    [r`Che cos’è una diade?`, r`$\sigma_iu_iv_i^T$, una matrice grande come $A$ e di rango 1.`],
    [r`Errore della migliore approssimazione di rango $k$ in norma 2`, r`$\sigma_{k+1}$, il primo valore singolare scartato.`],
    [r`Numeri necessari per memorizzare $A_k$`, r`$k(m + n + 1)$`],
    [r`~np.linalg.svd~ restituisce…`, r`~U~, il **vettore** ~s~ e ~VT~, che è già $V^T$. Il vettore $v_1$ è la riga ~VT[0]~.`],
    [r`Pseudoinversa`, r`$A^+ = V_r\Sigma_r^{-1}U_r^T$, esiste sempre. Se $A$ è invertibile coincide con $A^{-1}$.`],
    [r`Primo passo della PCA`, r`Centrare i dati. Poi SVD di $X_c$, e le direzioni sono le righe di $V^T$.`],
  ],
}
