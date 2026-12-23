import { algo, def, ex, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l09: Lesson = {
  n: 9,
  intro: r`A una festa ci sono tanti gruppetti di persone, e ogni tanto due gruppi si uniscono. Come fai a sapere se due persone stanno ormai nello stesso gruppo? Ogni gruppo sceglie un rappresentante, e basta confrontare i rappresentanti. Qui vedi come farlo in fretta con una foresta di alberi, attaccando sempre il più piccolo al più grande.`,
  sections: [
    {
      title: 'Tre operazioni su insiemi disgiunti',
      blocks: [
        def('Union-Find', r`Una collezione di insiemi **disgiunti**, ognuno con un elemento **rappresentante**.
- ~makeSet(x)~ crea l’insieme $\{x\}$.
- ~find(x)~ restituisce il rappresentante dell’insieme di $x$.
- ~union(x, y)~ fonde gli insiemi di $x$ e di $y$.`),
        p(r`Due elementi stanno insieme se e solo se hanno lo stesso rappresentante, cioè ~find(x) == find(y)~. Kruskal lo chiede per ogni arco, per sapere se chiuderebbe un ciclo.

Partendo da $n$ insiemi di un elemento si possono fare **al più $n - 1$ union**, perché ognuna diminuisce di uno il numero di insiemi.`),
        q(r`Dieci elementi, quattro ~union~ tra insiemi diversi. Quanti insiemi restano?`, ['4', '5', '6', '10'], 2, r`Ogni union ne toglie uno, e $10 - 4 = 6$.`),
      ],
    },
    {
      title: 'QuickFind e QuickUnion',
      blocks: [
        p(r`Ogni insieme è un albero e la radice è il rappresentante. Le due versioni scelgono quale operazione rendere veloce.

**QuickFind** usa alberi di altezza 1, in cui ogni elemento punta alla radice. ~find~ fa un passo solo, ma ~union~ deve spostare tutti gli elementi di uno dei due insiemi.

**QuickUnion** accetta alberi qualsiasi. ~union~ attacca una radice sotto l’altra e cambia un solo puntatore, ma ~find~ risale fino in cima, e l’albero può essere una catena.

| | ~makeSet~ | ~union~ | ~find~ |
|---|---|---|---|
| QuickFind | $O(1)$ | $O(n)$ | $O(1)$ |
| QuickUnion | $O(1)$ | $O(1)$ | $O(n)$ |`),
        trap(r`Il $O(1)$ di ~union~ in QuickUnion vale se ricevi già le **radici**. Se parti da due elementi qualsiasi devi prima fare due ~find~, e il costo è quello.`),
      ],
    },
    {
      title: 'Euristica sul peso, per QuickFind',
      blocks: [
        p(r`Quando si uniscono due insiemi si spostano gli elementi del **più piccolo**. Una singola union può ancora costare $\Theta(n)$, ma non può succedere spesso.`),
        thm('Chi si sposta raddoppia', r`Ogni volta che un elemento cambia padre, finisce in un insieme grande almeno il **doppio** di quello da cui viene.`, [
          r`Siano $A$ e $B$ gli insiemi da unire, con $|A| \le |B|$. Si spostano gli elementi di $A$.`,
          r`Sono disgiunti, quindi $|A \cup B| = |A| + |B| \ge |A| + |A| = 2|A|$.`,
        ]),
        ex('Costo ammortizzato di union', r`Quanti cambi di padre ci sono in tutto?`, [
          [r`1 \to 2 \to 4 \to \dots \to 2^k \le n`, r`Un elemento, a ogni spostamento, raddoppia almeno la compagnia.`],
          [r`k \le \log_2 n`, r`Quindi si sposta al più $\log_2 n$ volte.`],
          [r`n \cdot \log_2 n \;\text{ cambi in tutto}`, r`Sommando sugli $n$ elementi.`],
          [r`\frac{O(n \log n)}{n - 1} = O(\log n)`, r`Diviso il numero massimo di union.`],
        ]),
      ],
    },
    {
      title: 'Euristica sul rango, per QuickUnion',
      blocks: [
        def('Rango', r`$\text{rank}(x)$ è il numero di archi del cammino più lungo da $x$ a una foglia sua discendente. Per una radice è l’altezza dell’albero.`),
        p(r`Si attacca la radice di rango **minore** sotto quella di rango maggiore. Il rango cambia solo quando i due sono uguali, e allora cresce di uno.`),
        w('rango'),
        thm('Il rango è logaritmico', r`In un albero QuickUnion con euristica sul rango, con radice $x$ e $n$ nodi, vale $n \ge 2^{\text{rank}(x)}$.`, [
          r`Per induzione sul numero di union. Nella **base** ci sono zero union, un nodo di rango $0$, e $1 = 2^0$.`,
          r`Nel **passo** si uniscono $A$ con radice $x$ e $B$ con radice $y$. Per ipotesi $|A| \ge 2^{\text{rank}(x)}$ e $|B| \ge 2^{\text{rank}(y)}$, e $|A \cup B| = |A| + |B|$.`,
          r`Se $\text{rank}(x) < \text{rank}(y)$, il nuovo rango è $\text{rank}(y)$, e $|A| + |B| > 2^{\text{rank}(y)}$. Il caso opposto è simmetrico.`,
          r`Se $\text{rank}(x) = \text{rank}(y)$, il nuovo rango è $\text{rank}(x) + 1$, e $|A| + |B| \ge 2^{\text{rank}(x)} + 2^{\text{rank}(x)} = 2^{\text{rank}(x)+1}$.`,
        ]),
        p(r`Quindi $\text{rank}(x) \le \log_2 n$, e ~find~, che risale al più tutta l’altezza, costa **$O(\log n)$** nel caso pessimo.`),
        q(r`Unisci due alberi con ranghi 3 e 5. Che rango ha il risultato?`, ['3', '5', '6', '8'], 1, r`Quello di rango 3 va sotto la radice dell’altro e arriva al più a profondità 4, che non supera 5. Il rango cresce solo in caso di parità.`),
        algo('union-find'),
      ],
    },
    {
      title: 'Quale scegliere',
      blocks: [
        p(r`| | QuickFind | QuickUnion | QuickFind, peso | QuickUnion, rango |
|---|---|---|---|---|
| ~makeSet~ | $O(1)$ | $O(1)$ | $O(1)$ | $O(1)$ |
| ~union~ | $O(n)$ | $O(1)$ | $O(\log n)$ amm. | $O(1)$ |
| ~find~ | $O(1)$ | $O(n)$ | $O(1)$ | $O(\log n)$ |

Con il peso si ha una garanzia **ammortizzata**, con il rango una garanzia su **ogni singola** operazione. In Kruskal si fanno $2m$ find e $n-1$ union, e con tutte e due le versioni il costo resta dominato dall’ordinamento degli archi.`),
        trap(r`Un costo $O(\log n)$ ammortizzato non vuol dire che ogni union costi $O(\log n)$. L’ultima, tra due insiemi da $n/2$ elementi, ne sposta $n/2$.`),
      ],
    },
  ],
  cards: [
    [r`Le tre operazioni di Union-Find`, '~makeSet(x)~, ~find(x)~, ~union(x, y)~.'],
    [r`Quanto costano ~find~ e ~union~ in QuickFind e in QuickUnion?`, r`In QuickFind find $O(1)$ e union $O(n)$. In QuickUnion il contrario, find $O(n)$ e union $O(1)$.`],
    [r`Con l’euristica sul peso, quante volte un elemento può cambiare padre?`, r`Al più $\log_2 n$, perché ogni volta il suo insieme almeno raddoppia.`],
    [r`Quando cresce il rango in una union?`, r`Solo se i due alberi hanno lo stesso rango, e cresce di $1$.`],
    [r`Quanti nodi ha almeno un albero di rango $k$?`, r`$2^k$. Per questo $\text{rank} \le \log_2 n$ e ~find~ è $O(\log n)$.`],
    [r`Quante ~union~ al massimo su $n$ elementi?`, r`$n - 1$, perché ognuna toglie un insieme.`],
  ],
}
