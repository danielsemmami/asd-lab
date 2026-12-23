import { algo, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l02: Lesson = {
  n: 2,
  intro: r`Pensa a una matrioska. Per aprirla tutta apri quella che hai in mano, e poi fai la stessa cosa con quella più piccola che trovi dentro. Un algoritmo ricorsivo lavora così, e anche il suo costo si scrive usando il costo del pezzo più piccolo. Qui impari a calcolarlo, prima a mano e poi con un teorema che sta in tre righe.`,
  sections: [
    {
      title: 'Dal codice alla ricorrenza',
      blocks: [
        p(r`Guarda una funzione ricorsiva e rispondi a tre domande. Quando si ferma? Quante volte richiama se stessa, e su un input grande quanto? Quanto lavoro fa oltre alle chiamate? Le risposte compongono la ricorrenza.`),
        f(r`T(n) = \ink{a}{a}\; T(\ink{b}{n/b}) + \ink{c}{f(n)}`, [
          ['a', 'a', r`Quante chiamate ricorsive vengono **eseguite** (non quante ne vedi scritte).`],
          ['b', 'n/b', r`Quanto è grande l’input di ogni chiamata.`],
          ['c', 'f(n)', r`Il lavoro locale, cioè dividere, combinare, fare cicli. Tutto tranne la ricorsione.`],
        ]),
        ex('La ricerca binaria', r`~BinSearch~ guarda l’elemento centrale e poi cerca in **una sola** delle due metà.`, [
          [r`T(n) = \begin{cases} 1 & n = 0 \\ T(n/2) + 1 & n > 0 \end{cases}`, r`Nel codice le chiamate scritte sono due, ma stanno in rami diversi di un ~if~, quindi se ne esegue una.`],
          [r`T(n) = \Theta(\log n)`, r`Lo dimostri tra poco, in due modi.`],
        ]),
        trap(r`Due chiamate una dopo l’altra si **sommano**, e infatti $T(n/2) + T(n/2) = 2T(n/2)$. Se invece stanno nei due rami di un ~if~ conta solo la peggiore. Una chiamata dentro un ciclo da $k$ giri vale $k \cdot T(\dots)$.`),
        algo('binary-search'),
      ],
    },
    {
      title: `Metodo dell’iterazione`,
      blocks: [
        p(r`Sostituisci la ricorrenza dentro se stessa finché vedi lo schema. Poi le mosse sono sempre queste.
1. Scrivi l’espressione dopo $i$ passi.
2. Trova l’$i$ per cui l’argomento di $T$ arriva al caso base.
3. Sostituisci quell’$i$.
4. Risolvi la somma che resta.`),
        ex('Un ramo solo, lavoro lineare', r`$T(n) = T(n/2) + n$, con $T(1) = 1$.`, [
          [r`T(n) = T(n/2) + n`, r`Passo 1.`],
          [r`\phantom{T(n)} = T(n/4) + \ink{b}{\tfrac n2 + n}`, r`Passo 2, dove al posto di $T(n/2)$ metti $T(n/4) + n/2$.`],
          [r`\phantom{T(n)} = T(n/2^i) + n \sum_{k=0}^{i-1} \frac{1}{2^k}`, r`Passo $i$, ecco lo schema.`],
          [r`n/2^i = 1 \iff \ink{d}{i = \log_2 n}`, r`Qui la ricorsione finisce.`],
          [r`T(n) = T(1) + 2n\left(1 - \frac1n\right) = 2n - 1`, r`Somma geometrica, con $2^i = n$.`],
          [r`T(n) = \Theta(n)`],
        ]),
        ex('Un elemento alla volta', r`$T(n) = T(n-1) + n$, con $T(1) = 1$. È QuickSort quando va male.`, [
          [r`T(n) = T(n-2) + (n-1) + n`],
          [r`\phantom{T(n)} = T(n-i) + \sum_{k=0}^{i-1} (n-k)`, r`Dopo $i$ passi.`],
          [r`n - i = 1 \iff \ink{d}{i = n-1}`],
          [r`T(n) = 1 + 2 + \dots + n = \frac{n(n+1)}{2} = \Theta(n^2)`],
        ]),
        p(r`Le somme che escono sono quasi sempre una di queste tre.

| Somma | Valore | Quando esce |
|---|---|---|
| $\sum_{k=1}^{n} k$ | $\dfrac{n(n+1)}{2}$ | l’input cala di 1 |
| $\sum_{k=0}^{i} x^k$ | $\dfrac{x^{i+1}-1}{x-1}$ | l’input si divide |
| $\sum_{k=0}^{\infty} x^k$, con $0 < x < 1$ | $\dfrac{1}{1-x}$ | il costo cala a ogni livello |`),
        q(r`$T(n) = T(n/2) + 1$. Quanti passi servono per arrivare a $T(1)$?`, [r`$n/2$`, r`$\log_2 n$`, r`$\sqrt n$`, r`$n - 1$`], 1, r`Dopo $i$ passi l’argomento è $n/2^i$, che vale $1$ quando $i = \log_2 n$. Ogni passo costa $1$, quindi $T(n) = \Theta(\log n)$.`),
      ],
    },
    {
      title: `L’albero di ricorsione`,
      blocks: [
        p(r`Con più chiamate conviene disegnare. Ogni nodo è una chiamata, il numero scritto dentro è il suo lavoro locale. Il costo totale è la somma di tutti i nodi, e si calcola meglio **per livelli**.`),
        w('ricorsione'),
        p(r`Prova le cinque ricorrenze e osserva solo la colonna di destra. O i livelli costano tutti uguale, o crescono verso il basso, o calano. Il Master Theorem dice esattamente questo.`),
      ],
    },
    {
      title: 'Master Theorem',
      blocks: [
        thm('Master Theorem, versione semplificata', r`Sia $T(n) = a\,T(n/b) + c\,n^\beta$ per $n > 1$ e $T(1) = d$, con $a \ge 1$, $b > 1$ e $c, d$ costanti. Posto $\alpha = \log_b a$ si ha

$$T(n) = \begin{cases} \Theta(n^\alpha) & \alpha > \beta \\ \Theta(n^\alpha \log n) & \alpha = \beta \\ \Theta(n^\beta) & \alpha < \beta \end{cases}$$`, [
          r`Prendi $n$ potenza di $b$. Al livello $i$ dell’albero ci sono $a^i$ nodi, ognuno con input $n/b^i$. Il livello costa $a^i \cdot c\,(n/b^i)^\beta = c\,n^\beta \left(\dfrac{a}{b^\beta}\right)^{i}$.`,
          r`Poiché $a = b^\alpha$, la ragione è $\rho = a/b^\beta = b^{\alpha-\beta}$. I livelli sono $\log_b n + 1$ e l’ultimo ha $a^{\log_b n} = n^\alpha$ foglie. Quindi $T(n) = \Theta(n^\alpha) + c\,n^\beta \sum_{i=0}^{\log_b n - 1} \rho^i$.`,
          r`Se $\alpha < \beta$ allora $\rho < 1$, la somma è limitata da una costante e resta $\Theta(n^\beta)$. Vince la radice.`,
          r`Se $\alpha = \beta$ allora $\rho = 1$, la somma vale $\log_b n$ e resta $\Theta(n^\alpha \log n)$. Tutti i livelli pesano uguale.`,
          r`Se $\alpha > \beta$ allora $\rho > 1$, la somma è dell’ordine dell’ultimo termine, $\rho^{\log_b n} = n^{\alpha-\beta}$, e $n^\beta \cdot n^{\alpha-\beta} = n^\alpha$. Vincono le foglie.`,
        ]),
        ex('Tre esempi, un caso ciascuno', r`Per ognuno leggi $a$, $b$ e $\beta$, calcoli $\alpha$ e lo confronti con $\beta$.`, [
          [r`3T(n/2) + n:\quad \alpha = \log_2 3 \approx 1{,}58 > 1`, r`$\Theta(n^{\log_2 3})$. È Karatsuba.`],
          [r`2T(n/2) + n:\quad \alpha = 1 = \beta`, r`$\Theta(n \log n)$. È MergeSort.`],
          [r`3T(n/4) + n^2:\quad \alpha = \log_4 3 \approx 0{,}79 < 2`, r`$\Theta(n^2)$. Comanda il lavoro della radice.`],
        ]),
        w('master'),
        q(r`$T(n) = 4\,T(n/2) + n^2$`, [r`$\Theta(n^2)$`, r`$\Theta(n^2 \log n)$`, r`$\Theta(n^4)$`, r`$\Theta(n \log n)$`], 1, r`$\alpha = \log_2 4 = 2$ e $\beta = 2$ sono uguali, quindi compare il logaritmo.`),
      ],
    },
    {
      title: 'Quando il teorema non si applica',
      blocks: [
        p(r`Servono sottoproblemi **tutti della stessa dimensione $n/b$**, quindi queste restano fuori.
- $T(n) = T(n-1) + \dots$, perché l’input cala di una quantità fissa.
- $T(n) = T(n-1) + T(n-2) + 1$, Fibonacci, per lo stesso motivo.
- $T(n) = T(n/3) + T(2n/3) + n$, perché le due parti sono diverse.

In questi casi si itera, o si disegna l’albero.`),
        ex('Le torri di Hanoi', r`$T(n) = 2T(n-1) + 1$, con $T(1) = 1$.`, [
          [r`T(n) = 2\big(2T(n-2) + 1\big) + 1 \br = 4T(n-2) + 2 + 1`],
          [r`\phantom{T(n)} = 2^i\,T(n-i) + \sum_{k=0}^{i-1} 2^k`, r`Dopo $i$ passi.`],
          [r`i = n-1:\quad T(n) = 2^{n-1} + 2^{n-1} - 1`, r`La somma geometrica vale $2^{n-1} - 1$.`],
          [r`T(n) = 2^n - 1 = \Theta(2^n)`],
        ]),
        trap(r`$2T(n/2)$ e $2T(n-1)$ si somigliano solo nella scrittura. Dimezzando si arriva in fondo in $\log n$ passi, togliendo uno in $n$ passi, e con due chiamate per passo la differenza è tra polinomiale ed esponenziale.`),
      ],
    },
    {
      title: 'Le ricorrenze da riconoscere subito',
      blocks: [
        p(r`| Ricorrenza | Soluzione | Dove si incontra |
|---|---|---|
| $T(n/2) + 1$ | $\Theta(\log n)$ | ricerca binaria |
| $T(n/2) + n$ | $\Theta(n)$ | un ramo solo, lavoro lineare |
| $2T(n/2) + 1$ | $\Theta(n)$ | visita di un albero bilanciato |
| $2T(n/2) + \log n$ | $\Theta(n)$ | costruzione di uno heap |
| $2T(n/2) + n$ | $\Theta(n \log n)$ | MergeSort, QuickSort ottimo |
| $3T(n/2) + n$ | $\Theta(n^{\log_2 3})$ | Karatsuba |
| $T(n-1) + 1$ | $\Theta(n)$ | ricorsione su una lista |
| $T(n-1) + n$ | $\Theta(n^2)$ | QuickSort pessimo |
| $2T(n-1) + 1$ | $\Theta(2^n)$ | Hanoi |`),
        q(r`Una funzione fa ~for i = 1..n~ e poi chiama se stessa **due volte** su $n/4$. Quanto costa?`, [r`$\Theta(n \log n)$`, r`$\Theta(\sqrt n)$`, r`$\Theta(n)$`, r`$\Theta(n^2)$`], 2, r`$T(n) = 2T(n/4) + n$, quindi $\alpha = \log_4 2 = 1/2 < \beta = 1$ e il costo è $\Theta(n)$.`),
      ],
    },
  ],
  cards: [
    [r`Che cos’è $\alpha$ nel Master Theorem?`, r`$\alpha = \log_b a$, l’esponente del numero di foglie $n^\alpha$ dell’albero di ricorsione.`],
    [r`I tre casi del Master Theorem`, r`Se $\alpha > \beta$ è $\Theta(n^\alpha)$, se $\alpha = \beta$ è $\Theta(n^\alpha \log n)$, se $\alpha < \beta$ è $\Theta(n^\beta)$.`],
    [r`$T(n) = 2T(n/2) + n$`, r`$\Theta(n \log n)$, perché $\alpha = \beta = 1$.`],
    [r`$T(n) = T(n/2) + 1$`, r`$\Theta(\log n)$, perché $\alpha = \beta = 0$.`],
    [r`$T(n) = T(n-1) + n$`, r`$\Theta(n^2)$. Per iterazione esce $1 + 2 + \dots + n$.`],
    [r`$T(n) = 2T(n-1) + 1$`, r`$2^n - 1 = \Theta(2^n)$. È Hanoi.`],
    [r`Perché il Master Theorem non vale per Fibonacci?`, r`I sottoproblemi $n-1$ e $n-2$ non hanno la forma $n/b$ e non sono della stessa dimensione.`],
    [r`$\displaystyle\sum_{k=0}^{i} x^k$`, r`$\dfrac{x^{i+1} - 1}{x - 1}$, per $x \ne 1$.`],
  ],
}
