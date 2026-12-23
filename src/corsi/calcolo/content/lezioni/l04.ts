import { def, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l04: Lesson = {
  n: 4,
  intro: r`Per dire che due vettori sono vicini, o che un errore è piccolo, serve un modo di misurare la lunghezza. Ce ne sono diversi e danno risultati diversi. In questo capitolo impari a usarli a mano senza sbagliare, e a riconoscere le matrici che si comportano bene.`,
  sections: [
    {
      title: 'Prodotto scalare e angoli',
      blocks: [
        f(r`\ink{a}{x^T y} = \sum_i x_i y_i \qquad \cos\vartheta = \frac{\ink{a}{x^T y}}{\ink{b}{\|x\|_2\,\|y\|_2}}`, [
          ['a', r`x^T y`, r`Si moltiplicano le componenti corrispondenti e si somma. Esce un numero.`],
          ['b', r`\|x\|_2\,\|y\|_2`, r`Le lunghezze dei due vettori. Dividendo per loro resta solo l’angolo.`],
        ]),
        p(r`Due vettori sono **ortogonali** quando $x^T y = 0$. Un insieme di vettori è **ortonormale** quando sono ortogonali a due a due e in più hanno tutti lunghezza 1. Nell’analisi dei dati il coseno misura quanto due osservazioni si somigliano senza badare alla scala.`),
      ],
    },
    {
      title: 'Le norme dei vettori',
      blocks: [
        def('Norma', r`Una funzione $\|\cdot\| : \R^n \to \R$ è una norma se per ogni $x, y$ e ogni numero $\alpha$ valgono tre proprietà.

1. $\|x\| \ge 0$, e vale $0$ solo per il vettore nullo.
2. $\|\alpha x\| = |\alpha|\,\|x\|$.
3. $\|x + y\| \le \|x\| + \|y\|$, la disuguaglianza triangolare.`),
        p(r`Le tre che si usano davvero sono

$$\|x\|_1 = \sum_i |x_i| \qquad \|x\|_2 = \sqrt{\sum_i x_i^2} \qquad \|x\|_\infty = \max_i |x_i|$$`),
        w('palle'),
        p(r`I contorni che vedi sono le *sfere* delle tre norme. In dimensione finita tutte le norme sono **equivalenti**, danno numeri diversi ma sono d’accordo su che cosa converge e che cosa no. Vale sempre $\|x\|_\infty \le \|x\|_2 \le \|x\|_1 \le n\,\|x\|_\infty$.`),
        ex('Le tre norme a mano', r`Per $v = (1, -4, 2, -2)$ i valori assoluti sono $1, 4, 2, 2$.`, [
          [r`\|v\|_1 = 1 + 4 + 2 + 2 = 9`, r`Si sommano.`],
          [r`\|v\|_\infty = 4`, r`Si prende il più grande.`],
          [r`\|v\|_2 = \sqrt{1 + 16 + 4 + 4} = 5`, r`Quadrati, somma, radice.`],
        ]),
        trap(r`Nella norma 1 si sommano i **valori assoluti**. Sommando con i segni verrebbe $-3$, e fra le alternative del quiz c’è quasi sempre un $3$ che aspetta.`),
        ex('Errore relativo in norma infinito', r`$v = (10^6, 5)^T$ approssimato da $\tilde v = (999998, 2)^T$.`, [
          [r`v - \tilde v = (2, 3)^T \qquad \|v - \tilde v\|_\infty = 3`],
          [r`\frac{3}{\|v\|_\infty} = \frac{3}{10^6} = 3 \cdot 10^{-6}`, r`La seconda componente da sola è sbagliata del 60%, ma questa norma guarda solo la più grande.`],
        ]),
      ],
    },
    {
      title: 'Matrici ortogonali',
      blocks: [
        def('Tre famiglie', r`- $A$ è **simmetrica** se $A = A^T$.
- $Q$ è **ortogonale** se le sue colonne sono ortonormali, cioè $Q^T Q = QQ^T = I$. Allora $Q^{-1} = Q^T$.
- $P$ è di **permutazione** se si ottiene mescolando le righe dell’identità. $PA$ mescola le righe di $A$, $AP$ ne mescola le colonne.`),
        thm('Le ortogonali non deformano', r`Se $Q$ è ortogonale, allora $\det Q = \pm 1$, quindi $Q$ è invertibile, e $\|Qx\|_2 = \|x\|_2$ per ogni $x$. Si conservano lunghezze, distanze e angoli.`, [
          r`$\|Qx\|_2^2 = (Qx)^T(Qx) = x^T Q^T Q\, x = x^T x = \|x\|_2^2$, perché $Q^TQ = I$. Lo stesso conto con $x$ e $y$ mostra che si conservano i prodotti scalari.`,
          r`Per il determinante, $1 = \det I = \det(Q^T Q) = \det(Q^T)\det(Q) = (\det Q)^2$. Un numero reale con quadrato 1 è $1$ oppure $-1$.`,
        ]),
        p(r`Le rotazioni hanno determinante $1$, le riflessioni $-1$. Per controllare se una matrice è ortogonale si fanno due verifiche. Ogni colonna deve avere somma dei quadrati uguale a 1, e ogni coppia di colonne deve avere prodotto scalare 0. Se una colonna sola ha norma diversa da 1 hai già finito.`),
        ex('È ortogonale?', r`$U = \dfrac13\begin{pmatrix} 2 & 1 & 2 \\ 2 & -2 & -1 \\ 1 & 2 & -2 \end{pmatrix}$. Conviene lavorare sugli interi e pensare al $\tfrac13$ alla fine.`, [
          [r`4 + 4 + 1 = 9,\quad 1 + 4 + 4 = 9,\quad 4 + 1 + 4 = 9`, r`Diviso $3^2$ viene 1 per ogni colonna.`],
          [r`2 - 4 + 2 = 0,\quad 4 - 2 - 2 = 0,\quad 2 + 2 - 4 = 0`, r`Le colonne sono ortogonali a due a due. Quindi $U$ è ortogonale.`],
        ]),
        trap(r`Ortogonale non vuol dire simmetrica, né definita positiva, né uguale alla propria inversa. La rotazione $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ è ortogonale e non è nessuna delle tre. Quello che segue sempre è che è **non singolare**. E attenzione alla frase *le colonne sono vettori ortogonali*, che non basta, devono anche avere norma 1.`),
        q(r`$U$ è una matrice ortogonale. Quale affermazione è sempre vera?`, [r`$U = U^{-1}$`, r`$U$ è simmetrica`, r`$U$ è non singolare`], 2, r`$\det U = \pm 1$, che non è zero. Le altre due valgono solo per qualche matrice ortogonale, non per tutte.`),
      ],
    },
    {
      title: 'Matrici definite positive',
      blocks: [
        def('Definite e indefinite', r`Una matrice **simmetrica** $A$ è **definita positiva** se $x^T A x > 0$ per ogni $x \ne 0$. È **semidefinita positiva** se $x^T A x \ge 0$, ed è **indefinita** se il segno cambia da un vettore all’altro.`),
        w('definita'),
        thm('Come si riconosce', r`Una matrice simmetrica è definita positiva **se e solo se** tutti gli autovalori sono strettamente positivi, e anche **se e solo se** tutti i minori principali di testa sono strettamente positivi (criterio di Sylvester).`),
        p(r`A mano si va per esclusione.

1. Controlla la simmetria.
2. Guarda la diagonale. Se un elemento $a_{ii}$ è zero o negativo hai finito, non è definita positiva. Prendendo $x = e_i$, infatti, $x^T A x$ pesca proprio $a_{ii}$.
3. Se la diagonale va bene, calcola i determinanti dei quadrati in alto a sinistra, $1 \times 1$, $2 \times 2$, e così via. Devono essere tutti positivi.`),
        ex('Sylvester passo per passo', r`$S = \begin{pmatrix} 4 & 2 & 2 \\ 2 & 5 & 1 \\ 2 & 1 & 5 \end{pmatrix}$`, [
          [r`4 > 0`],
          [r`4 \cdot 5 - 2 \cdot 2 = 16 > 0`],
          [r`4\,(25 - 1) - 2\,(10 - 2) + 2\,(2 - 10) = 96 - 16 - 16 = 64 > 0`, r`Tutti positivi, quindi $S$ è definita positiva.`],
        ]),
        q(r`$A = \begin{pmatrix} 2 & 2 & -1 \\ 2 & 0 & 2 \\ -1 & 2 & 3 \end{pmatrix}$. Che cosa puoi dire?`, ['È simmetrica e definita positiva', 'È simmetrica ma non definita positiva', 'Non è simmetrica'], 1, r`È simmetrica, ma $a_{22} = 0$. Con $x = e_2$ si ottiene $x^T A x = 0$, e per la definizione serve strettamente maggiore. Non occorre nessun determinante.`),
      ],
    },
    {
      title: 'Autovalori e autovettori',
      blocks: [
        f(r`A\,\ink{a}{v} = \ink{b}{\lambda}\,\ink{a}{v} \qquad v \ne 0`, [
          ['a', 'v', r`L’autovettore, una direzione che $A$ non piega.`],
          ['b', r`\lambda`, r`L’autovalore, cioè di quanto si allunga o si accorcia. Se è negativo il verso si ribalta.`],
        ]),
        w('autovettori'),
        p(r`Per una matrice $2 \times 2$ gli autovalori sono le soluzioni di

$$\lambda^2 - (\operatorname{tr} A)\,\lambda + \det A = 0$$

dove la **traccia** è la somma della diagonale. Se la matrice è diagonale o triangolare non serve nemmeno l’equazione, gli autovalori sono gli elementi diagonali. In generale la somma degli autovalori è la traccia e il loro prodotto è il determinante.`),
        ex('Autovalori di una 2 per 2', r`$A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$`, [
          [r`\operatorname{tr} A = 4 \qquad \det A = 3`],
          [r`\lambda^2 - 4\lambda + 3 = (\lambda - 1)(\lambda - 3) = 0`, r`Quindi $\lambda_1 = 3$ e $\lambda_2 = 1$.`],
          [r`(A - 3I)v = 0 \;\Rightarrow\; v_1 = v_2 \;\Rightarrow\; v = (1, 1)^T`],
          [r`A(1,1)^T = (3, 3)^T`, r`Il controllo costa una moltiplicazione e va sempre fatto.`],
        ]),
        thm('Teorema spettrale', r`Se $A$ è reale e **simmetrica**, i suoi autovalori sono reali e si può scegliere una base **ortonormale** di autovettori. In formule $A = V \Lambda V^T$ con $V$ ortogonale e $\Lambda$ diagonale.`),
        p(r`Per una matrice qualunque con $n$ autovettori indipendenti vale $A = V\Lambda V^{-1}$, e si dice **diagonalizzabile**. Autovalori tutti distinti lo garantiscono, autovalori ripetuti non lo escludono.`),
        def('Raggio spettrale', r`$\rho(A) = \max_i |\lambda_i(A)|$, il più grande autovalore **in modulo**.`),
        trap(r`Per $\operatorname{diag}(1, -5)$ il massimo autovalore è $1$, mentre il raggio spettrale è $5$. Il raggio spettrale non è mai negativo, quindi un’alternativa come $-5$ si scarta subito.`),
        q(r`$A = \begin{pmatrix} 2 & 1 \\ 0 & -3 \end{pmatrix}$. Quanto vale $\rho(A)$?`, ['$2$', '$-3$', '$3$'], 2, r`È triangolare, quindi gli autovalori sono $2$ e $-3$. In modulo il più grande è $3$.`),
      ],
    },
    {
      title: 'Le norme delle matrici',
      blocks: [
        p(r`Una matrice trasforma vettori, quindi ha senso misurarla con quanto li può allungare. È l’idea della **norma indotta**.

$$\|A\| = \max_{x \ne 0} \frac{\|Ax\|}{\|x\|}$$`),
        w('stiramento'),
        thm('Le tre norme indotte', r`$$\|A\|_1 = \max_j \sum_i |a_{ij}| \qquad \|A\|_\infty = \max_i \sum_j |a_{ij}| \qquad \|A\|_2 = \sqrt{\rho(A^T A)}$$`),
        p(r`Per ricordare chi somma che cosa basta la forma del simbolo. L’1 è un tratto verticale, quindi si sommano le **colonne**. Il simbolo $\infty$ è sdraiato, quindi si sommano le **righe**.`),
        w('norme-matrice'),
        ex('La norma 2 a mano', r`$A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$`, [
          [r`A^T A = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}`],
          [r`\lambda^2 - 50\lambda + 225 = 0 \;\Rightarrow\; \lambda = 45,\ 5`, r`Traccia 50, determinante $625 - 400 = 225$.`],
          [r`\|A\|_2 = \sqrt{45} = 3\sqrt5 \approx 6.71`, r`Se $A$ fosse diagonale basterebbe prendere il più grande elemento in modulo.`],
        ]),
        trap(r`Nella norma 2 la **radice** c’è. $\|A\|_2 = \rho(A^TA)$ senza radice è falso, basta provare $A = 2I$, che ha norma 2 e $\rho(A^TA) = 4$. Qualche vecchia chiave del quiz lo dà per buono, e negli appelli successivi per la stessa domanda la risposta accettata è *nessuna delle precedenti*.`),
        def('Norma di Frobenius', r`$$\|A\|_F = \sqrt{\sum_{i,j} a_{ij}^2}$$

Tratta la matrice come un lungo vettore. È una norma matriciale ma **non è indotta** da nessuna norma vettoriale. Lo si vede con l’identità, che per ogni norma indotta ha norma $1$ e per Frobenius ha norma $\sqrt n$.`),
        p(r`Tutte queste norme rispettano la disuguaglianza $\|AB\| \le \|A\|\,\|B\|$, che servirà per capire quanto cresce un errore quando attraversa più calcoli. E vale sempre $\|A\|_2 \le \|A\|_F$.`),
        py(`
A = np.array([[1., -2.], [3., 4.]])
print(np.linalg.norm(A, 1), np.linalg.norm(A, np.inf))
print(np.linalg.norm(A, 2), np.linalg.norm(A, 'fro'))`, `
6.0 7.0
5.116672736016927 5.477225575051661`),
      ],
    },
    {
      title: 'Rango, nucleo, immagine',
      blocks: [
        def('Tre parole, una matrice $m \\times n$', r`- L’**immagine** $\operatorname{Im}(A)$ è l’insieme di tutti i vettori $Ax$, cioè quello che si può ottenere combinando le colonne.
- Il **nucleo** $\ker(A)$ è l’insieme dei vettori che $A$ manda in zero.
- Il **rango** è quante colonne indipendenti ci sono, cioè la dimensione dell’immagine.`),
        thm('Il conto torna sempre', r`$$\operatorname{rg}(A) + \dim \ker(A) = n \qquad\qquad \operatorname{rg}(A) \le \min(m, n)$$

dove $n$ è il numero di **colonne**.`),
        ex('Rango e nucleo a occhio', r`$A = \begin{pmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{pmatrix}$. La seconda colonna è il doppio della prima.`, [
          [r`\operatorname{rg}(A) = 1 \qquad \dim\ker(A) = 2 - 1 = 1`],
          [r`2\cdot\text{col}_1 - \text{col}_2 = 0 \;\Rightarrow\; A(2, -1)^T = 0`, r`La relazione fra le colonne dice già qual è il vettore del nucleo.`],
        ]),
        p(r`Se $\operatorname{rg}(A) = n$ la matrice ha **rango massimo per colonne**, le colonne sono indipendenti e il nucleo contiene solo lo zero. Nel capitolo 8 questa condizione deciderà se la soluzione ai minimi quadrati è una sola.`),
        q(r`$A$ è una matrice $5 \times 3$ con rango $2$. Che dimensione ha il nucleo?`, ['$1$', '$2$', '$3$'], 0, r`Si usa il numero di colonne. $3 - 2 = 1$. Chi usa le righe risponde $3$.`),
      ],
    },
  ],
  cards: [
    [r`$\|x\|_1$, $\|x\|_2$, $\|x\|_\infty$`, r`Somma dei valori assoluti, radice della somma dei quadrati, massimo valore assoluto.`],
    [r`Quando $Q$ è ortogonale?`, r`Quando le colonne sono ortonormali, $Q^TQ = I$. Allora $Q^{-1} = Q^T$, $\det Q = \pm1$ e $\|Qx\|_2 = \|x\|_2$.`],
    [r`Che cosa **non** segue dall’ortogonalità?`, r`Che sia simmetrica, definita positiva o uguale alla propria inversa.`],
    [r`Definita positiva`, r`Simmetrica con $x^TAx > 0$ per ogni $x \ne 0$. Equivale ad autovalori tutti $> 0$ e a minori principali di testa tutti $> 0$.`],
    [r`Il controllo più veloce per escludere la definitezza positiva`, r`Un elemento diagonale $\le 0$.`],
    [r`Autovalori di una $2\times2$`, r`$\lambda^2 - (\operatorname{tr}A)\lambda + \det A = 0$`],
    [r`Raggio spettrale`, r`$\rho(A) = \max_i|\lambda_i|$, il massimo **modulo** degli autovalori.`],
    [r`$\|A\|_1$ e $\|A\|_\infty$`, r`Massima somma per colonne e massima somma per righe, sempre con i valori assoluti.`],
    [r`$\|A\|_2$`, r`$\sqrt{\rho(A^TA)}$, con la radice.`],
    [r`Frobenius è una norma indotta?`, r`No, perché $\|I\|_F = \sqrt n$ mentre ogni norma indotta dà $\|I\| = 1$.`],
    [r`Rango e nucleo`, r`$\operatorname{rg}(A) + \dim\ker(A) = n$, il numero di colonne.`],
    [r`Teorema spettrale`, r`Se $A$ è reale e simmetrica, $A = V\Lambda V^T$ con $V$ ortogonale e autovalori reali.`],
  ],
}
