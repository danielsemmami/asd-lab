import { algo, def, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l03: Lesson = {
  n: 3,
  intro: r`Quando ordini le carte che hai in mano stai già usando un algoritmo. Qui ne trovi sette, dal più casalingo ai più veloci. Prova a farli a mano con qualche numero, guarda quanto costano e tieni a mente due domande. L’ordine tra elementi uguali si conserva? Serve spazio in più?`,
  sections: [
    {
      title: 'Che cosa vuol dire ordinare bene',
      blocks: [
        p(r`Ogni elemento ha una **chiave**, confrontabile con $<$, $=$ e $>$, ed eventualmente dei dati attaccati. Oltre al costo, di un ordinamento si guardano due proprietà.`),
        def('In place', r`Non serve allocare altri array, si lavora scambiando elementi dentro $A$.`),
        def('Stabile', r`Elementi con la **stessa chiave** escono nello stesso ordine in cui sono entrati.`),
        w('stabile'),
        p(r`La stabilità conta quando si ordina due volte, per esempio prima per nome e poi per voto. Se il secondo ordinamento è stabile, a parità di voto i nomi restano in ordine alfabetico.

Qualunque algoritmo si può rendere stabile usando come chiave la coppia $(\text{chiave}, \text{indice iniziale})$, al prezzo di memoria in più.`),
      ],
    },
    {
      title: 'SelectionSort e InsertionSort',
      blocks: [
        p(r`Sono algoritmi **incrementali**, cioè tengono un prefisso ordinato e lo allungano di un elemento per volta.

**SelectionSort** cerca il minimo nella parte non ordinata e lo scambia in prima posizione. Cerca sempre fino in fondo, quindi costa uguale su qualunque input.`),
        f(r`\sum_{i=1}^{n-1} \ink{a}{(n-i)} = \frac{n(n-1)}{2} = \Theta(n^2)`, [
          ['a', 'n-i', r`I confronti per trovare il minimo al passo $i$. Anche se l’array è già ordinato.`],
        ]),
        p(r`**InsertionSort** prende l’elemento $A[j]$ e lo fa scalare verso sinistra finché trova qualcuno più piccolo o uguale. È quello che fai con le carte in mano, e qui l’input conta molto.
- Se l’array è già ordinato basta un confronto per elemento, $\Theta(n)$.
- Se è ordinato al contrario l’elemento in posizione $i$ fa $i-1$ scambi, $\Theta(n^2)$.
- In media ogni elemento attraversa metà prefisso, ed è ancora $\Theta(n^2)$.`),
        q(r`Un array ha 10 000 elementi, tutti a posto tranne due vicini scambiati. Che cosa usi?`, ['SelectionSort', 'InsertionSort', 'MergeSort', 'QuickSort con pivot in fondo'], 1, r`InsertionSort fa circa $n$ confronti e uno scambio. SelectionSort ne fa sempre $n(n-1)/2$, MergeSort $\Theta(n\log n)$, e QuickSort con l’ultimo elemento come pivot su un array quasi ordinato va verso $\Theta(n^2)$.`),
        algo('insertion-sort', 'selection-sort'),
      ],
    },
    {
      title: 'MergeSort',
      blocks: [
        p(r`Si spezza l’array a metà, si ordinano le due metà e poi si **fondono**. Questo modo di procedere si chiama divide-et-impera. Tutto il lavoro è nella fusione, che usa due indici, uno per metà, e ogni volta copia il più piccolo dei due elementi puntati. Ogni confronto sistema un elemento, quindi fondere $n$ elementi costa $\Theta(n)$.`),
        f(r`T(n) = \ink{a}{2T(n/2)} + \ink{b}{\Theta(n)} = \Theta(n \log n)`, [
          ['a', '2T(n/2)', r`Le due metà. La divisione è sempre bilanciata, su qualunque input.`],
          ['b', r`\Theta(n)`, r`La fusione, con un array di appoggio.`],
        ]),
        p(r`È **stabile** se, a parità, si copia dalla metà sinistra. Non è in place, perché la fusione usa un array ausiliario di $n$ celle.`),
        algo('merge-sort'),
      ],
    },
    {
      title: 'QuickSort',
      blocks: [
        p(r`Anche questo è divide-et-impera, ma il lavoro sta prima delle chiamate. ~Partition~ sceglie un **pivot** (qui l’ultimo elemento, $A[r]$) e sposta a sinistra gli elementi $\le$ del pivot. Alla fine il pivot è al suo posto definitivo e si ordinano le due parti senza di lui.`),
        p(r`Per seguire ~Partition~ a mano bastano due indici. $j$ scorre da $p$ a $r-1$, mentre $i$ segna la fine della zona dei piccoli. Quando $A[j] \le x$, scambia $A[i+1]$ con $A[j]$ e avanza $i$. In fondo scambia il pivot con $A[i+1]$.`),
        ex('Caso ottimo e caso pessimo', r`Il costo dipende da come cade il pivot.`, [
          [r`T(n) = 2T(n/2) + \Theta(n) = \Theta(n \log n)`, r`Caso ottimo, il pivot cade sempre a metà.`],
          [r`T(n) = T(n-1) + T(0) + n`, r`Caso pessimo, una parte è vuota a ogni chiamata.`],
          [r`\phantom{T(n)} = \Theta(n^2)`, r`Succede con un array già ordinato, in un verso o nell’altro.`],
        ], r`Il caso medio è $\Theta(n \log n)$. Scegliendo il pivot a caso (~RPartition~) nessun input è pessimo di per sé. Il caso sfortunato resta possibile, ma diventa molto improbabile.`),
        trap(r`QuickSort è $\Theta(n^2)$ nel caso pessimo, anche con il pivot casuale. Se il testo chiede una garanzia $O(n \log n)$ sul caso pessimo, la risposta è MergeSort o HeapSort.`),
        algo('quick-sort'),
      ],
    },
    {
      title: 'Il limite degli algoritmi per confronti',
      blocks: [
        p(r`Si può scendere sotto $n \log n$? Confrontando le chiavi a due a due, no. Il ragionamento vale per tutti gli algoritmi di questo tipo, anche per quelli che nessuno ha ancora inventato.`),
        w('decisione'),
        thm('Limite inferiore', r`Ogni algoritmo di ordinamento per confronti richiede $\Omega(n \log n)$ confronti nel caso pessimo.`, [
          r`Fissato $n$, l’algoritmo si può descrivere con un **albero di decisione**. Nei nodi interni ci sono i confronti, sui rami le risposte, nelle foglie gli ordinamenti prodotti.`,
          r`Le permutazioni possibili dell’input sono $n!$ e per ognuna l’algoritmo deve poter finire in una foglia diversa. L’albero ha almeno $n!$ foglie.`,
          r`Un albero binario di altezza $h$ ha al più $2^h$ foglie. Quindi $2^h \ge n!$, cioè $h \ge \log_2(n!)$.`,
          r`Almeno $n/2$ fattori di $n!$ sono $\ge n/2$, quindi $\log_2(n!) \ge \dfrac n2 \log_2 \dfrac n2 = \Omega(n \log n)$. L’altezza $h$ è il numero di confronti nel caso pessimo.`,
        ]),
      ],
    },
    {
      title: 'Ordinare senza confronti',
      blocks: [
        p(r`Il teorema vale solo per chi confronta. Se le chiavi sono interi in un intervallo piccolo si può **contare**.

**CountingSort** fa così, quando le chiavi stanno in un intervallo di $k$ valori.
1. Conta quante volte compare ogni chiave.
2. Somma progressivamente. Ora $B[x]$ dice quante chiavi sono $\le x$, cioè in che posizione va l’ultima chiave $x$.
3. Scorre $A$ **dal fondo**, mette ogni elemento in posizione $B[x]$ e decrementa.`),
        ex('Il passo delle somme', r`$A = [5, 2, 5, 2, 2, 4, 5, 2, 4, 4]$, chiavi da $2$ a $5$.`, [
          [r`\text{conteggi:}\quad 2 \mapsto 4,\; 3 \mapsto 0,\; 4 \mapsto 3,\; 5 \mapsto 3`],
          [r`\text{somme:}\quad 2 \mapsto 4,\; 3 \mapsto 4,\; 4 \mapsto 7,\; 5 \mapsto 10`, r`I 4 occupano le posizioni 5, 6 e 7.`],
          [r`A[10] = 4 \;\to\; \text{posizione } 7`, r`Poi la somma del 4 scende a 6, e il prossimo 4 va subito prima.`],
        ], r`Partire dal fondo lo rende **stabile**, perché l’ultimo 4 di $A$ finisce per ultimo tra i 4.`),
        p(r`Costa $\Theta(n + k)$. Se $k = O(n)$ è lineare, se $k$ è enorme conviene altro.

**RadixSort** ordina per cifre, dalla meno alla più significativa, usando a ogni giro un ordinamento stabile come CountingSort. Con $d$ cifre in base $k$ costa $\Theta(d(n + k))$.`),
        trap(r`RadixSort parte dalle **unità**, e funziona solo se l’ordinamento sulla singola cifra è stabile. Altrimenti si perderebbe il lavoro fatto sulle cifre precedenti.`),
        algo('counting-sort', 'radix-sort'),
      ],
    },
    {
      title: 'Il quadro completo',
      blocks: [
        p(r`| Algoritmo | Ottimo | Medio | Pessimo | Stabile | In place |
|---|---|---|---|---|---|
| SelectionSort | $\Theta(n^2)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | no | sì |
| InsertionSort | $\Theta(n)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | sì | sì |
| MergeSort | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $\Theta(n \log n)$ | sì | no |
| QuickSort | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $\Theta(n^2)$ | no | sì |
| HeapSort | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $\Theta(n \log n)$ | no | sì |
| CountingSort | $\Theta(n+k)$ | $\Theta(n+k)$ | $\Theta(n+k)$ | sì, per chiavi | no |
| RadixSort | $\Theta(d(n+k))$ | $\Theta(d(n+k))$ | $\Theta(d(n+k))$ | sì | no |

HeapSort è nel capitolo 8.`),
        q(r`Un milione di studenti da ordinare per **voto**, da 18 a 31, mantenendo l’ordine alfabetico a parità di voto.`, ['HeapSort', 'QuickSort', 'CountingSort per chiavi', 'SelectionSort'], 2, r`Le chiavi possibili sono 14, quindi $\Theta(n + 14) = \Theta(n)$. Ed è stabile, quindi l’ordine alfabetico di partenza sopravvive.`),
      ],
    },
  ],
  cards: [
    [r`Quando un ordinamento è stabile?`, r`Quando elementi con la stessa chiave mantengono l’ordine che avevano nell’input.`],
    [r`Quali ordinamenti per confronti sono stabili?`, r`InsertionSort e MergeSort. SelectionSort, QuickSort e HeapSort no.`],
    [r`Quando InsertionSort va al meglio, e quanto costa?`, r`Con un array già ordinato. Costa $\Theta(n)$, un confronto per elemento.`],
    [r`Quando QuickSort costa $\Theta(n^2)$?`, r`Quando ~Partition~ lascia sempre una parte vuota. Con il pivot in ultima posizione succede su array già ordinati.`],
    [r`Perché un ordinamento per confronti è $\Omega(n \log n)$?`, r`Il suo albero di decisione ha almeno $n!$ foglie, quindi altezza $\ge \log_2(n!) = \Omega(n \log n)$.`],
    [r`Costo di CountingSort e quando conviene`, r`$\Theta(n + k)$, con $k$ ampiezza dell’intervallo delle chiavi. Conviene se $k = O(n)$.`],
    [r`Perché CountingSort per chiavi scorre $A$ dal fondo?`, r`Per essere stabile. Le posizioni di ogni chiave si riempiono da destra a sinistra.`],
    [r`Quale ordinamento per confronti è $\Theta(n \log n)$ nel caso pessimo e in place?`, 'HeapSort. MergeSort ha lo stesso costo ma usa un array ausiliario.'],
  ],
}
