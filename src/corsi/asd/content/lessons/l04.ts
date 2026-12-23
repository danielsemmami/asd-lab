import { algo, def, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l04: Lesson = {
  n: 4,
  intro: r`Una pila di piatti da lavare, la coda dal panettiere, la rubrica del telefono. Sono modi di tenere insieme le cose, e ognuno rende comode alcune operazioni e scomode altre. In informatica si chiamano strutture dati. Qui vedi le più semplici, e impari anche a ragionare su quelle operazioni che sono lente solo una volta ogni tanto.`,
  sections: [
    {
      title: 'Il dizionario, un problema e tante soluzioni',
      blocks: [
        def('Dizionario', r`Un insieme dinamico di coppie (chiave, dati) con chiavi distinte e tre operazioni, ~search(k)~, ~insert(k, d)~ e ~delete(k)~.`),
        p(r`Il dizionario dice **che cosa** si può fare, non come. È lo stesso problema che ritroverai con BST, AVL e hash. Le prime realizzazioni sono array e liste.

| Realizzazione | search | insert | delete |
|---|---|---|---|
| Array non ordinato | $\Theta(n)$ | $\Theta(n)$ | $\Theta(n)$ |
| Array ordinato | $\Theta(\log n)$ | $\Theta(n)$ | $\Theta(n)$ |
| Lista concatenata | $\Theta(n)$ | $\Theta(n)$ | $\Theta(n)$ |

Sono i casi pessimi. In un array non ordinato e in una lista, aggiungere in fondo o in testa costerebbe $O(1)$. Il $\Theta(n)$ viene dal controllo che la chiave non ci sia già.`),
        trap(r`Nell’array ordinato **trovare** il punto dove inserire costa $\Theta(\log n)$, ma poi bisogna spostare tutti gli elementi più grandi. È lo spostamento a costare $\Theta(n)$, non la ricerca.`),
      ],
    },
    {
      title: 'Liste',
      blocks: [
        p(r`Una lista è una catena di nodi sparsi in memoria, ognuno con un puntatore al successivo. Rispetto a un array cresce quanto vuoi e si modifica in $O(1)$ nel punto in cui sei, ma per **arrivare** al nodo $i$ devi farti $i$ passi.

| Variante | Puntatori | Che cosa ci guadagni |
|---|---|---|
| Semplice | ~next~ | inserimento e rimozione in testa in $O(1)$ |
| Doppia | ~next~, ~prev~ | rimozione di un nodo noto in $O(1)$, si scorre nei due versi |
| Circolare | l’ultimo punta al primo | si può ripartire da qualunque nodo |
| Con testa e coda | ~head~, ~tail~ | aggiunta in fondo in $O(1)$ |`),
        ex('Togliere un nodo da una lista doppia', r`Hai già il puntatore a $x$, che non è né il primo né l’ultimo.`, [
          [r`x.\text{prev}.\text{next} \leftarrow x.\text{next}`, r`Il precedente salta $x$.`],
          [r`x.\text{next}.\text{prev} \leftarrow x.\text{prev}`, r`Il successivo salta $x$ dall’altra parte.`],
        ], r`Due assegnamenti, $O(1)$. In una lista semplice servirebbe prima cercare il precedente, $\Theta(n)$. Se $x$ è in testa o in coda c’è da aggiornare anche ~head~ o ~tail~.`),
        q(r`Vuoi ~append~ in $O(1)$ su una lista semplice. Che cosa ti serve?`, [r`Un puntatore ~prev~ in ogni nodo`, r`Un puntatore all’ultimo nodo`, r`Tenere la lista ordinata`, r`Non si può`], 1, r`Con ~tail~ attacchi il nuovo nodo e aggiorni ~tail~, in tutto due assegnamenti. **Rimuovere** in fondo invece resta $\Theta(n)$, perché serve il penultimo.`),
      ],
    },
    {
      title: 'Pile e code',
      blocks: [
        def('Pila', r`**LIFO**, l’ultimo arrivato esce per primo. ~push~ aggiunge in cima, ~pop~ toglie dalla cima.`),
        def('Coda', r`**FIFO**, il primo arrivato esce per primo. ~enqueue~ aggiunge in fondo, ~dequeue~ toglie dalla testa.`),
        p(r`Entrambe si realizzano con liste o con array, e tutte le operazioni costano $O(1)$. Per la coda su array c’è un trucco. Togliendo dalla testa lo spazio libero resta a sinistra, quindi si tratta l’array come un **cerchio**, con gli indici che ripartono da capo.`),
        w('coda'),
        trap(r`In una coda circolare “testa uguale a coda” vale sia quando è vuota sia quando è piena. Per distinguere i due casi si tiene il numero di elementi, oppure si lascia sempre una cella libera.`),
        algo('stack-queue'),
      ],
    },
    {
      title: 'Array dinamici e costo ammortizzato',
      blocks: [
        p(r`Un array ha dimensione fissa. Quando una pila lo riempie, se ne alloca uno grande il **doppio** e si copia tutto. Quella singola push costa $\Theta(n)$. Vuol dire che push è lenta?`),
        w('ammortizzata'),
        f(r`\ink{a}{c_i} = \begin{cases} \ink{b}{i} & \text{se } i-1 \text{ è potenza di } 2 \\ \ink{c}{1} & \text{altrimenti} \end{cases}`, [
          ['a', 'c_i', r`Il costo della $i$-esima push, partendo da una pila vuota con una cella.`],
          ['b', 'i', r`L’array è pieno, quindi si copiano $i-1$ elementi e se ne scrive uno.`],
          ['c', '1', r`C’è posto, si scrive e basta.`],
        ]),
        def('Costo ammortizzato', r`Il costo **medio per operazione** in una sequenza di operazioni, nel caso pessimo. La probabilità non c’entra, è una garanzia sul totale.`),
        thm('Push su array dinamico', r`$n$ push consecutive, da una pila vuota, costano in tutto $O(n)$. Il costo ammortizzato di una push è $O(1)$.`, [
          r`Con il **metodo degli aggregati** si calcola il costo totale e si divide per $n$. Ogni push paga almeno $1$, e fanno $n$.`,
          r`In più si pagano le copie, che avvengono quando gli elementi sono $1, 2, 4, 8, \dots$, cioè al più $\sum_{j=0}^{\lfloor\log_2 n\rfloor} 2^j \le 2n - 1$.`,
          r`In totale $\sum c_i \le n + 2n - 1 = 3n - 1 = O(n)$. Diviso per $n$ operazioni fa meno di $3$ a testa.`,
        ]),
        p(r`Per le ~pop~ si usa il **metodo degli accantonamenti**, che somiglia a un salvadanaio. Ogni operazione paga un po’ più del suo costo vero e mette da parte il credito per la prossima copia. Si dimezza l’array quando è pieno per **un quarto**, e ogni pop paga $2$, uno per sé e uno di credito.`),
        trap(r`Dimezzare quando l’array è pieno per **metà** è sbagliato. Se ti trovi proprio al confine, una push raddoppia, una pop dimezza, un’altra push raddoppia, e ogni operazione costa $\Theta(n)$.`),
        q(r`Se invece di raddoppiare aggiungi **10 celle** ogni volta che l’array è pieno, quanto costano $n$ push?`, [r`$\Theta(n)$`, r`$\Theta(n \log n)$`, r`$\Theta(n^2)$`, r`$\Theta(10n)$`], 2, r`Si copia ogni 10 push, quindi in tutto $10 + 20 + 30 + \dots + n$, cioè circa $n/10$ termini con media $n/2$. Fa $\Theta(n^2)$, quindi $\Theta(n)$ ammortizzato. È il raddoppio a rendere rare le copie.`),
        algo('dynamic-array'),
      ],
    },
  ],
  cards: [
    [r`Tra LIFO e FIFO, quale è la pila e quale la coda?`, r`La pila è LIFO, la coda è FIFO.`],
    [r`Perché ~insert~ in un array ordinato costa $\Theta(n)$?`, r`Trovare il posto costa $\Theta(\log n)$, ma poi si spostano fino a $n$ elementi.`],
    [r`Che cosa vuol dire costo ammortizzato?`, r`Costo medio per operazione su una sequenza, nel caso pessimo. Non usa la probabilità.`],
    [r`Costo ammortizzato di push con raddoppio, e perché`, r`$O(1)$, perché $n$ push costano al più $3n - 1$, tra scritture e copie.`],
    [r`Quando si dimezza un array dinamico?`, r`Quando è pieno per un quarto. A metà, push e pop alternate costerebbero $\Theta(n)$ ciascuna.`],
    [r`Quanto costa rimuovere un nodo noto, in una lista semplice e in una doppia?`, r`Nella semplice $\Theta(n)$, perché va cercato il precedente. Nella doppia $O(1)$.`],
    [r`Le tre operazioni di un dizionario`, '~search(k)~, ~insert(k, d)~, ~delete(k)~.'],
  ],
}
