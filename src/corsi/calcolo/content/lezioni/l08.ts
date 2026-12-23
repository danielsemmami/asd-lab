import { ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l08: Lesson = {
  n: 8,
  intro: r`Hai cento misure e una formula con due parametri. Cento equazioni e due incognite, e nessuna retta passa per tutti i punti. Allora si cambia domanda. Non più quale $x$ risolve il sistema, ma quale $x$ sbaglia di meno. È la domanda più frequente di tutti gli appelli, e la risposta si disegna con un triangolo rettangolo.`,
  sections: [
    {
      title: 'Quando il sistema non ha soluzione',
      blocks: [
        p(r`Se $A \in \R^{m\times n}$ ha più righe che colonne il sistema $Ax = b$ è **sovradeterminato** e con dati reali quasi mai ha soluzione. Si cerca allora il vettore che rende $Ax$ il più vicino possibile a $b$.`),
        f(r`x^* = \arg\min_{x\in\R^n}\ \|\ink{a}{b - Ax}\|_2^2 = \arg\min_x \sum_{i=1}^m \ink{b}{r_i(x)^2}`, [
          ['a', 'b - Ax', r`Il **residuo**, cioè quanto manca per soddisfare le equazioni.`],
          ['b', 'r_i(x)^2', r`Il quadrato dell’errore sulla singola equazione.`],
        ]),
        w('quadrati-residui'),
        p(r`I quadrati impediscono agli errori di segno opposto di cancellarsi, puniscono di più gli errori grandi e portano a un sistema lineare. Il prezzo è la sensibilità agli outlier. Anche $\sum|r_i|$ sarebbe sensata, ma il valore assoluto non è derivabile in zero e non porta a un sistema lineare.`),
      ],
    },
    {
      title: 'Esiste sempre, è unica solo a volte',
      blocks: [
        thm('Esistenza e unicità', r`Il problema dei minimi quadrati ha **sempre almeno una soluzione**. Inoltre

- se $\operatorname{rg}(A) = n$, cioè le colonne sono indipendenti, la soluzione è **unica**,
- se $\operatorname{rg}(A) < n$ le soluzioni sono **infinite**, hanno tutte lo stesso residuo, e fra loro ce n’è una sola di norma minima.`),
        trap(r`È la domanda più ripetuta di tutte, in ogni variante. *Non ammette soluzioni* è sempre falso. *Una e una sola soluzione* vale se e solo se $\operatorname{rg}(A) = n$, il numero di **colonne**. L’alternativa $\operatorname{rg}(A) = m$ è impossibile quando $m > n$. Con $\operatorname{rg}(A) = k < n$ le soluzioni sono infinite.`),
        q(r`$A \in \R^{6\times3}$ con $\operatorname{rg}(A) = 3$. Il problema $\min\|Ax - b\|_2^2$…`, ['ha infinite soluzioni, perché le equazioni sono troppe', r`non ha soluzione se $b \notin \operatorname{Im}(A)$`, 'ha una sola soluzione, quella delle equazioni normali'], 2, r`Il rango è uguale al numero di colonne, quindi la soluzione è unica. Se $b$ non sta nell’immagine il sistema $Ax = b$ non ha soluzione, ma il minimo c’è lo stesso.`),
      ],
    },
    {
      title: 'Una proiezione',
      blocks: [
        p(r`Quando $x$ varia, $Ax$ descrive l’immagine di $A$, cioè tutte le combinazioni delle colonne. Il vettore $b$ di solito sta fuori. Il punto dell’immagine più vicino a $b$ è la sua **proiezione ortogonale**, e si riconosce perché lì il residuo è perpendicolare.`),
        w('proiezione'),
        p(r`Perpendicolare a tutte le colonne di $A$ vuol dire $A^T(b - Ax^*) = 0$. Riscritto, è il sistema più importante del capitolo.`),
        f(r`\ink{a}{A^TA}\,x^* = \ink{b}{A^Tb}`, [
          ['a', 'A^TA', r`Una matrice $n \times n$, piccola anche se i dati sono milioni. L’elemento $(i,j)$ è il prodotto scalare fra le colonne $i$ e $j$.`],
          ['b', 'A^Tb', r`Un vettore di $n$ numeri, i prodotti scalari fra le colonne di $A$ e $b$.`],
        ]),
        trap(r`$A^T$ sta da **tutte e due** le parti. $A^TAx = b$, $A^TAx = Ab$ e $AA^Tx = A^Tb$ sono sbagliate, e con $A$ rettangolare spesso non tornano nemmeno le dimensioni. Anche $x^* = A^{-1}b$ non ha senso, perché $A$ non è quadrata.`),
        thm('La matrice $A^TA$', r`È sempre simmetrica e **semidefinita positiva**, perché $z^TA^TAz = \|Az\|_2^2 \ge 0$. È **definita positiva**, quindi invertibile, **se e solo se** $\operatorname{rg}(A) = n$. In quel caso

$$x^* = (A^TA)^{-1}A^Tb$$

e il sistema si risolve con Cholesky.`),
      ],
    },
    {
      title: 'I conti a mano',
      blocks: [
        p(r`1. Calcola $A^TA$. Sulla diagonale ci sono le somme dei quadrati delle colonne.
2. Calcola $A^Tb$.
3. Risolvi il sistema $n \times n$.
4. Controlla che il residuo sia ortogonale a ogni colonna. È un controllo veloce e becca quasi tutti gli errori.`),
        w('equazioni-normali'),
        ex('Quattro equazioni e due incognite', r`Colonne $c_1 = (1,1,1,1)^T$ e $c_2 = (0,1,2,3)^T$, termine noto $b = (1,2,2,4)^T$.`, [
          [r`A^TA = \begin{pmatrix} 4 & 6 \\ 6 & 14 \end{pmatrix} \qquad A^Tb = \begin{pmatrix} 9 \\ 18 \end{pmatrix}`],
          [r`x_1 = \frac{9 - 6x_2}{4} \;\Rightarrow\; 13.5 + 5x_2 = 18 \;\Rightarrow\; x_2 = 0.9,\ x_1 = 0.9`],
          [r`r = (0.1,\ 0.2,\ -0.7,\ 0.4)^T`, r`Prodotti con le colonne, $0.1 + 0.2 - 0.7 + 0.4 = 0$ e $0.2 - 1.4 + 1.2 = 0$.`],
        ]),
        q(r`$A = \begin{pmatrix} 1 & 1 \\ 1 & -1 \\ 1 & 0 \end{pmatrix}$ e $b = (3, 1, 2)^T$. La soluzione ai minimi quadrati è…`, [r`$(2, 1)^T$`, r`$(1, 2)^T$`, r`$(2, \tfrac12)^T$`], 0, r`$A^TA = \operatorname{diag}(3, 2)$ e $A^Tb = (6, 2)^T$, quindi $x = (2, 1)^T$. Le colonne sono ortogonali e il sistema si separa.`),
        p(r`Le equazioni normali hanno un difetto. Formando $A^TA$ il numero di condizione si eleva al **quadrato**, $K_2(A^TA) = K_2(A)^2$. Se $K_2(A) = 10^8$ si arriva a $10^{16}$ e in doppia precisione si perde tutto.`),
      ],
    },
    {
      title: 'La soluzione con la SVD',
      blocks: [
        p(r`La SVD funziona con qualsiasi rango e non eleva niente al quadrato. L’idea è girare gli assi finché la matrice diventa diagonale, e a quel punto le incognite si separano da sole.`),
        thm('Tutte le soluzioni', r`Se $r = \operatorname{rg}(A)$, le soluzioni sono

$$x = \sum_{i=1}^{r}\frac{u_i^Tb}{\sigma_i}\,v_i + \sum_{i=r+1}^{n}\alpha_i v_i \qquad \alpha_i \in \R$$

e il minimo vale $\displaystyle\min_x\|Ax - b\|_2^2 = \sum_{i=r+1}^{m}(u_i^Tb)^2$.`, [
          r`$U^T$ è ortogonale e non cambia la norma 2, quindi $\|Ax - b\|_2 = \|U^TAx - U^Tb\|_2$. Inserendo $VV^T = I$ e chiamando $y = V^Tx$ e $g = U^Tb$ resta $\|\Sigma y - g\|_2$.`,
          r`$\Sigma$ è diagonale, quindi $\|\Sigma y - g\|_2^2 = \sum_{i\le r}(\sigma_iy_i - g_i)^2 + \sum_{i>r}g_i^2$. La seconda somma non dipende da $y$.`,
          r`La prima si annulla scegliendo $y_i = g_i/\sigma_i$ per $i \le r$. Le altre $y_i$ non compaiono e restano libere, e sono gli $\alpha_i$.`,
        ]),
        p(r`I vettori $v_i$ con $i > r$ stanno nel nucleo. Sommarli non cambia $Ax$, quindi nemmeno il residuo, ma allunga $x$. Mettendo tutti gli $\alpha_i$ a zero si ottiene la soluzione di **norma minima**.`),
        w('norma-minima'),
        f(r`x^\dagger = \sum_{i=1}^{\ink{a}{r}} \ink{b}{\frac{u_i^Tb}{\sigma_i}}\,v_i = A^+b`, [
          ['a', 'r', r`La somma si ferma al **rango**. Oltre, $\sigma_i = 0$ e la divisione non ha senso.`],
          ['b', r`\frac{u_i^Tb}{\sigma_i}`, r`Un numero, che moltiplica il vettore $v_i$.`],
        ]),
        trap(r`La stessa formula con la somma fino a $n$ invece che fino al rango è l’alternativa sbagliata preferita quando $\operatorname{rg}(A) < n$. E in quel caso non esiste nemmeno $(A^TA)^{-1}$.`),
        py(`
A = np.array([[1., 0.], [1., 1.], [1., 2.], [1., 3.]])
b = np.array([1., 2., 2., 4.])
x, res, rango, sv = np.linalg.lstsq(A, b, rcond=None)
print(x, rango)`, `
[0.9 0.9] 2`),
        q(r`$\operatorname{rg}(A) = r < n$. La soluzione ai minimi quadrati di norma minima è…`, [r`$\displaystyle\sum_{i=1}^{n}\frac{u_i^Tb}{\sigma_i}v_i$`, r`$\displaystyle\sum_{i=1}^{r}\frac{u_i^Tb}{\sigma_i}v_i$`, r`$(A^TA)^{-1}A^Tb$`], 1, r`Ci si ferma al rango, perché dopo i valori singolari sono zero. La terza formula richiede $A^TA$ invertibile, che qui non lo è.`),
      ],
    },
  ],
  cards: [
    [r`Il problema dei minimi quadrati`, r`$\min_x\|Ax - b\|_2^2$, con $A \in \R^{m\times n}$ e di solito $m > n$.`],
    [r`Quando ha soluzione?`, r`Sempre.`],
    [r`Quando la soluzione è unica?`, r`Se e solo se $\operatorname{rg}(A) = n$, il numero di colonne.`],
    [r`Che cos’è $Ax^*$?`, r`La proiezione ortogonale di $b$ sull’immagine di $A$. Il residuo è perpendicolare a tutte le colonne.`],
    [r`Equazioni normali`, r`$A^TAx = A^Tb$`],
    [r`Quando $A^TA$ è definita positiva?`, r`Quando $\operatorname{rg}(A) = n$. In generale è simmetrica semidefinita positiva.`],
    [r`Il difetto delle equazioni normali`, r`$K_2(A^TA) = K_2(A)^2$, e servono colonne indipendenti.`],
    [r`Soluzione di norma minima con la SVD`, r`$x^\dagger = \sum_{i=1}^{r}\frac{u_i^Tb}{\sigma_i}v_i = A^+b$, con la somma fino al rango.`],
    [r`Quanto vale il minimo di $\|Ax - b\|_2^2$?`, r`$\sum_{i>r}(u_i^Tb)^2$`],
    [r`Perché i quadrati e non i valori assoluti?`, r`La funzione è derivabile e porta a un sistema lineare. Il prezzo è la sensibilità agli outlier.`],
  ],
}
