import { algo, def, ex, f, lemma, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l05: Lesson = {
  n: 5,
  intro: r`Immagina di cercare una parola nel dizionario. Apri a metà, guardi se devi andare avanti o indietro, e ogni volta scarti un bel pezzo di pagine. Un albero di ricerca funziona allo stesso modo, e in più puoi aggiungere una parola senza spostare tutte le altre. Va tutto bene finché l’albero resta basso, e qui vedi quando succede e quando no.`,
  sections: [
    {
      title: 'Il vocabolario degli alberi',
      blocks: [
        def('Profondità, livello, altezza', r`- La **profondità** di un nodo è il numero di archi dalla radice al nodo.
- Un **livello** è fatto da tutti i nodi alla stessa profondità.
- L’**altezza** dell’albero è la profondità massima. L’albero vuoto ha altezza $-1$.
- Il **grado** di un nodo è il numero dei suoi figli.`),
        def('Completo e perfetto', r`Un albero binario è **completo** se ogni nodo che non è una foglia ha due figli. È **perfetto** se in più tutte le foglie stanno alla stessa profondità.`),
        f(r`n = \sum_{i=0}^{\ink{a}{h}} \ink{b}{2^i} = 2^{h+1} - 1 \quad\Longrightarrow\quad h = \log_2(n+1) - 1`, [
          ['a', 'h', r`L’altezza. I livelli sono $h + 1$.`],
          ['b', '2^i', r`I nodi del livello $i$ in un albero perfetto. Ogni livello ne ha il doppio del precedente.`],
        ]),
        thm('Archi di un albero', r`Un albero con $n \ge 1$ nodi ha esattamente $n - 1$ archi.`, [
          r`Ogni nodo tranne la radice ha uno e un solo padre.`,
          r`Associa a ogni nodo diverso dalla radice l’arco che lo collega al padre. È una corrispondenza uno a uno tra gli archi e gli $n - 1$ nodi che non sono la radice.`,
        ]),
        trap(r`Conta gli **archi**, non i nodi. Un albero con la sola radice ha altezza $0$, non $1$. Molti errori sui fattori di bilanciamento nascono da qui.`),
      ],
    },
    {
      title: 'Visitare un albero',
      blocks: [
        p(r`Visitare vuol dire passare da ogni nodo una volta. In profondità ci sono tre modi, che differiscono solo per **quando** si visita la radice rispetto ai sottoalberi.
- In **pre-ordine** si va radice, sinistra, destra.
- In **in-ordine** si va sinistra, radice, destra.
- In **post-ordine** si va sinistra, destra, radice.`),
        w('giro'),
        p(r`In **ampiezza** si procede per livelli, dall’alto in basso e da sinistra a destra, con una coda. Si estrae un nodo, lo si visita e si accodano i suoi figli.

Tutte e quattro costano $\Theta(n)$, perché ogni nodo e ogni arco si attraversano un numero costante di volte. Quello che cambia è la memoria. La DFS tiene sulla pila un cammino, $O(h)$, mentre la BFS tiene in coda un livello, che può avere $\Theta(n)$ nodi.`),
        ex('Ricostruire l’albero da due visite', r`Pre-ordine $F\,B\,A\,D\,G$, in-ordine $A\,B\,D\,F\,G$.`, [
          [r`\text{radice} = \ink{b}{F}`, r`Il primo del pre-ordine è la radice.`],
          [r`\ink{a}{A\,B\,D}\;\; \ink{b}{F}\;\; \ink{c}{G}`, r`Nell’in-ordine separa sinistra e destra.`],
          [r`\text{sinistra: pre } B\,A\,D,\;\text{ in } A\,B\,D`, r`Stesso ragionamento, la radice è $B$ e i figli sono $A$ e $D$.`],
        ], r`Con il pre-ordine o il post-ordine, **insieme all’in-ordine**, l’albero è unico (se le chiavi sono distinte). Pre e post da soli non bastano.`),
        algo('tree-visits'),
      ],
    },
    {
      title: 'Alberi binari di ricerca',
      blocks: [
        def('BST', r`Per ogni nodo $v$, le chiavi nel sottoalbero sinistro sono $\le v.\text{key}$, quelle nel sottoalbero destro sono $\ge v.\text{key}$.`),
        p(r`La condizione riguarda **tutto** il sottoalbero, non solo i figli. Per questo l’in-ordine di un BST esce ordinato, e verificarlo è il modo più rapido per controllare un disegno.

La ricerca è una ricerca binaria su puntatori, perché a ogni nodo butti via un intero sottoalbero. L’inserimento cerca la chiave, arriva a un ~NIL~ e attacca lì il nodo nuovo, che è sempre una **foglia**. Minimo e massimo si trovano andando sempre a sinistra o sempre a destra.`),
        q(r`La radice è 20, il suo figlio destro è 30, il figlio sinistro di 30 è 15. È un BST?`, [r`Sì, $15 < 30$`, r`No, 15 sta a destra di 20`, r`Dipende dal resto dell’albero`], 1, r`15 rispetta il suo padre ma non il nonno, perché tutto il sottoalbero destro di 20 deve essere $\ge 20$. L’in-ordine sarebbe $20, 15, 30$, che non è ordinato.`),
        algo('bst-search', 'bst-insert'),
      ],
    },
    {
      title: 'Predecessore, successore, cancellazione',
      blocks: [
        def('Predecessore', r`Il nodo che viene subito prima nell’in-ordine.
- Se $v$ ha un figlio sinistro, è il **massimo del sottoalbero sinistro**.
- Se non ce l’ha, è il primo antenato che si incontra salendo **da destra**, cioè il primo $u$ tale che $v$ sta nel sottoalbero destro di $u$.`),
        p(r`Il successore è speculare. È il minimo del sottoalbero destro, oppure il primo antenato incontrato salendo da sinistra.`),
        p(r`Per **cancellare** un nodo si guarda quanti figli ha.
1. Se non ne ha, si stacca.
2. Se ne ha uno, il figlio prende il suo posto.
3. Se ne ha due, si copia nel nodo la chiave del **predecessore** e poi si cancella il predecessore.`),
        lemma('Perché il terzo caso funziona', r`Se $v$ ha due figli, il suo predecessore ha al più un figlio. E sostituire $v$ con il predecessore conserva la proprietà di ricerca.`, [
          r`Il predecessore $u$ è il massimo del sottoalbero sinistro di $v$. Se avesse un figlio destro, quello avrebbe una chiave più grande (o uguale) e il massimo sarebbe più in basso. Quindi $u$ non ha figlio destro, e cancellarlo ricade nei casi 1 o 2.`,
          r`Nell’in-ordine $u$ viene subito prima di $v$. Mettere $u$ al posto di $v$ e togliere l’originale lascia la sequenza ordinata, semplicemente manca $v$.`,
        ]),
        trap(r`Qui si usa il **predecessore**. Con il successore l’albero sarebbe corretto lo stesso, ma diverso da quello delle soluzioni. Se un esercizio non dice quale usare, scrivi quale hai scelto.`),
        algo('bst-delete'),
      ],
    },
    {
      title: 'Tutto dipende dall’altezza',
      blocks: [
        p(r`Search, Insert, Delete, Min, Max, predecessore e successore scendono o risalgono un cammino, quindi costano $O(h)$. Resta da capire quanto vale $h$.`),
        w('altezza'),
        p(r`Se inserisci chiavi in ordine casuale, in media $h = \Theta(\log n)$. Se le inserisci **già ordinate** ogni nuovo nodo va a destra del precedente e l’albero diventa una lista, con $h = n - 1$.`),
        q(r`Costruisci un BST inserendo una alla volta $n$ chiavi già ordinate. Quanto costa in tutto?`, [r`$\Theta(n)$`, r`$\Theta(n \log n)$`, r`$\Theta(n^2)$`, r`$\Theta(\log n)$`], 2, r`La $i$-esima chiave attraversa le $i - 1$ precedenti, e $\sum (i-1) = \Theta(n^2)$. Gli AVL, nel prossimo capitolo, servono a impedirlo.`),
      ],
    },
  ],
  cards: [
    [r`Altezza dell’albero vuoto e di un albero con un solo nodo`, r`$-1$ e $0$.`],
    [r`Quanti nodi ha un albero binario perfetto di altezza $h$?`, r`$2^{h+1} - 1$`],
    [r`Come riconosci un BST dalle visite?`, r`L’in-ordine esce ordinato.`],
    [r`Predecessore di un nodo **senza** figlio sinistro`, r`Il primo antenato $u$ tale che il nodo sta nel sottoalbero destro di $u$. Se non esiste, il nodo è il minimo.`],
    [r`Cancellare un nodo con due figli in un BST`, r`Si sostituisce la chiave con quella del predecessore (massimo del sottoalbero sinistro) e si cancella il predecessore, che ha al più un figlio.`],
    [r`Costo delle operazioni su un BST`, r`$O(h)$, con $h$ tra $\Theta(\log n)$ e $n - 1$.`],
    [r`Memoria usata da DFS e BFS su un albero`, r`DFS $O(h)$, la pila tiene un cammino. BFS fino a $\Theta(n)$, la coda tiene un livello.`],
    [r`Quanti archi ha un albero con $n$ nodi?`, r`$n - 1$, uno per ogni nodo che non è la radice.`],
  ],
}
