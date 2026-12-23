import { algo, def, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l08: Lesson = {
  n: 8,
  intro: r`Al pronto soccorso si passa in ordine di urgenza, non in ordine di arrivo. Per decidere chi entra non serve avere tutta la fila ordinata, basta sapere ogni volta chi è il primo. Lo heap serve a questo. Sta in un semplice array, senza puntatori, e lo ritroverai dentro HeapSort, Prim e Dijkstra.`,
  sections: [
    {
      title: 'Che cos’è uno heap',
      blocks: [
        def('Quasi perfetto', r`Un albero binario perfetto fino al penultimo livello, con le foglie dell’ultimo livello compattate **a sinistra**.`),
        def('Max-heap', r`Un albero binario quasi perfetto in cui ogni nodo è $\ge$ dei suoi figli: $A[\text{parent}(i)] \ge A[i]$. In un **min-heap** la disuguaglianza è al contrario.`),
        p(r`La radice di un max-heap è il massimo, e ogni cammino dalla radice a una foglia scende senza mai risalire. Tra **fratelli** invece non c’è nessun ordine. Uno heap è molto meno ordinato di un BST, e per questo costa meno mantenerlo.`),
        p(r`Siccome l’albero non ha buchi, si può scrivere livello per livello in un array, con la radice in posizione $1$.`),
        f(r`\text{Left}(i) = \ink{a}{2i} \qquad \text{Right}(i) = \ink{b}{2i+1} \qquad \text{Parent}(i) = \ink{c}{\left\lfloor \tfrac i2 \right\rfloor}`, [
          ['a', '2i', r`Figlio sinistro.`],
          ['b', '2i+1', r`Figlio destro, subito dopo il sinistro.`],
          ['c', r`\lfloor i/2 \rfloor`, r`Il padre, uguale per tutti e due i figli.`],
        ]),
        w('indici'),
        q(r`$A = [16, 14, 10, 8, 7, 9, 3, 2, 4, 15]$ è un max-heap?`, [r`Sì`, r`No, $A[10] = 15 > A[5] = 7$`, r`No, $A[2] < A[1]$`, r`No, 9 viene dopo 7`], 1, r`Il padre di 10 è $\lfloor 10/2 \rfloor = 5$, che contiene 7. Il figlio è più grande, quindi la proprietà cade. Per controllare un array basta scorrere $i$ da $2$ a $n$ e guardare il padre.`),
      ],
    },
    {
      title: 'FixHeap e Heapify',
      blocks: [
        p(r`**FixHeap**(i) ripara un solo punto rotto. I due sottoalberi di $i$ sono già heap, ma $A[i]$ può essere troppo piccolo. Lo si scambia con il **maggiore** dei due figli e si continua da lì, finché è a posto o è diventato una foglia. Costa quanto il cammino percorso, $O(\log n)$.

**Heapify** costruisce uno heap da un array qualsiasi. Prima sistema ricorsivamente il sottoalbero sinistro, poi il destro, poi chiama FixHeap sulla radice.`),
        ex('Heapify è lineare', r`La stima facile è $n$ chiamate da $O(\log n)$, cioè $O(n \log n)$. È vera, ma larga.`, [
          [r`T(n) = 2T(n/2) + O(\log n)`, r`Due sottoalberi, poi un FixHeap sulla radice.`],
          [r`\log n \le n^{1/2} \;\text{ per } n \text{ grande}`, r`Così rientra nella forma del Master Theorem, con $\beta = 1/2$.`],
          [r`\alpha = \log_2 2 = 1 > \tfrac12 \;\Rightarrow\; T(n) = O(n)`, r`E almeno $n$ operazioni servono, quindi $\Theta(n)$.`],
        ], r`Metà dei nodi sono foglie e non fanno niente, un quarto scende di un passo, un ottavo di due. I cammini lunghi li fanno in pochissimi.`),
        trap(r`FixHeap scende verso il figlio **più grande**, non verso uno qualsiasi. Se scambi con il minore, l’altro figlio resta più grande del suo nuovo padre.`),
        algo('heapify'),
      ],
    },
    {
      title: 'HeapSort',
      blocks: [
        p(r`Costruisci un max-heap. Il massimo è in $A[1]$, quindi scambialo con l’ultima cella, accorcia lo heap di uno e ripara la radice con FixHeap. Ripeti. L’array ordinato cresce dal fondo, nello spazio che lo heap libera.`),
        f(r`T(n) = \ink{a}{\Theta(n)} + \ink{b}{\sum_{c=2}^{n} O(\log c)} = \Theta(n \log n)`, [
          ['a', r`\Theta(n)`, r`Heapify, una volta sola all’inizio.`],
          ['b', r`\sum O(\log c)`, r`$n-1$ riparazioni su heap sempre più piccoli.`],
        ]),
        p(r`È in place e garantisce $\Theta(n \log n)$ anche nel caso pessimo. Non è stabile, perché gli scambi con il fondo dell’array fanno saltare gli elementi uguali.`),
        q(r`Dopo la prima estrazione da $[9, 7, 8, 3, 5]$, com’è l’array?`, [r`$[8, 7, 5, 3, 9]$`, r`$[7, 5, 8, 3, 9]$`, r`$[8, 7, 3, 5, 9]$`, r`$[5, 7, 8, 3, 9]$`], 0, r`Si scambiano 9 e 5 e si ha $[5, 7, 8, 3 \mid 9]$. Poi FixHeap sulla radice trova che il figlio maggiore è 8, scambia e si ferma con $[8, 7, 5, 3 \mid 9]$.`),
        algo('heap-sort'),
      ],
    },
    {
      title: 'Code di priorità e d-heap',
      blocks: [
        def('Coda di priorità', r`Un insieme dinamico di coppie (chiave, dato) da cui si estrae sempre il **minimo**. Le operazioni sono ~findMin~, ~insert~, ~deleteMin~, ~delete~, ~decreaseKey~ e ~increaseKey~.`),
        p(r`Un **d-heap** è un min-heap in cui ogni nodo ha fino a $d$ figli. Con $d$ più grande l’albero si abbassa, ma per scendere bisogna confrontare più figli. Le mosse di base sono due.
- ~muoviAlto~ scambia con il padre finché serve. Fa un confronto per livello, $O(\log_d n)$.
- ~muoviBasso~ scambia con il figlio minimo. Fa $d$ confronti per livello, $O(d \log_d n)$.`),
        thm('Altezza di un d-heap', r`Un d-heap con $n$ nodi ha altezza $h = O(\log_d n)$.`, [
          r`Fino al livello $h-1$ l’albero è perfetto, quindi ha almeno $\displaystyle\sum_{i=0}^{h-1} d^i = \frac{d^h - 1}{d - 1}$ nodi, più almeno uno nell’ultimo livello.`,
          r`Allora $\dfrac{d^h - 1}{d-1} < n$, cioè $d^h < n(d-1) + 1$.`,
          r`Passando ai logaritmi, $h < \log_d\big(n(d-1) + 1\big) = O(\log_d n)$.`,
        ]),
        p(r`| Operazione | Costo | Mossa |
|---|---|---|
| ~findMin~ | $O(1)$ | guarda la radice |
| ~insert~ | $O(\log_d n)$ | aggiungi in fondo, poi su |
| ~decreaseKey~ | $O(\log_d n)$ | su |
| ~deleteMin~ | $O(d \log_d n)$ | ultimo in radice, poi giù |
| ~delete~ | $O(d \log_d n)$ | ultimo al suo posto, poi su o giù |
| ~increaseKey~ | $O(d \log_d n)$ | giù |`),
        trap(r`In un **min**-heap diminuire una chiave la fa salire, aumentarla la fa scendere. In Dijkstra e Prim le distanze possono solo diminuire, quindi serve ~decreaseKey~, che è la mossa economica.`),
        algo('d-heap'),
      ],
    },
  ],
  cards: [
    [r`In uno heap su array, dove sono padre e figli di $i$?`, r`Padre $\lfloor i/2 \rfloor$, figli $2i$ e $2i + 1$ (indici da 1).`],
    [r`Costo di Heapify e perché non è $n \log n$`, r`$\Theta(n)$, da $T(n) = 2T(n/2) + O(\log n)$. Quasi tutti i nodi sono vicini alle foglie e scendono poco.`],
    [r`In un max-heap, con quale figlio scambia FixHeap?`, r`Con il maggiore dei due.`],
    [r`Quanto costa HeapSort? È stabile, è in place?`, r`$\Theta(n \log n)$ sempre, non stabile, in place.`],
    [r`Costo di ~insert~ e ~deleteMin~ in un d-heap`, r`$O(\log_d n)$ e $O(d \log_d n)$, perché a scendere bisogna confrontare $d$ figli.`],
    [r`In un d-heap su array, dove sono il padre e i figli di $i$?`, r`Padre $\lceil (i-1)/d \rceil$, primo figlio $(i-1)d + 2$, ultimo figlio $i\,d + 1$.`],
    [r`In un min-heap ~decreaseKey~ va su o giù?`, r`Su. La chiave è diventata più piccola, può superare il padre.`],
  ],
}
