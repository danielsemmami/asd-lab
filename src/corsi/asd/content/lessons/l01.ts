import { def, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l01: Lesson = {
  n: 1,
  intro: r`Hai due ricette per lo stesso piatto e vuoi sapere quale è più veloce. Con il cronometro scopri solo com’è andata oggi, nella tua cucina. Se invece conti i passi, puoi dire quale resterà comoda anche quando gli invitati diventano mille. Con gli algoritmi si fa lo stesso, e in questo capitolo impari a contare.`,
  sections: [
    {
      title: 'Contare invece di cronometrare',
      blocks: [
        p(r`Il tempo misurato in secondi dipende dal processore, dal linguaggio, da quello che il computer sta facendo intanto. Per questo si conta il numero di **operazioni elementari**, cioè confronti, assegnamenti, somme e accessi a una cella. Ognuna costa una quantità costante di tempo, qualunque sia l’input.

Il conto si scrive come funzione $T(n)$ della **dimensione dell’input** $n$, che può essere il numero di elementi di un array, di nodi di un albero o di cifre di un numero.`),
        ex('Quanto costa cercare il massimo?', r`L’algoritmo parte da $A[1]$ e confronta tutti gli altri elementi con il massimo trovato finora.`, [
          [r`T(n) = \ink{a}{c_1} + \ink{b}{c_2\,(n-1)}`, r`$c_1$ per l’inizializzazione, poi $n-1$ giri di ciclo che costano $c_2$ l’uno.`],
          [r`T(n) = c_2\, n + (c_1 - c_2)`, r`È una retta. Le costanti dipendono dal computer, la forma no.`],
          [r`T(n) = \Theta(n)`, r`Ci interessa solo la forma. Se $n$ raddoppia, raddoppia anche il tempo.`],
        ]),
        p(r`Che le costanti si possano ignorare non è ovvio. Prova qui sotto con un computer mille volte più veloce. La riga di $n^2$ si sposta indietro di qualche tacca, ma la classifica fra gli ordini di crescita resta la stessa.`),
        w('tempi'),
      ],
    },
    {
      title: r`Limite superiore, $O$`,
      blocks: [
        def('O grande', r`$f(n) = O(g(n))$ se esistono due costanti $c > 0$ e $n_0 \ge 0$ tali che

$$0 \le f(n) \le c\cdot g(n) \qquad \text{per ogni } n \ge n_0$$`),
        f(r`\ink{a}{f(n)} \;\le\; \ink{b}{c}\cdot \ink{c}{g(n)} \qquad \forall\, n \ge \ink{d}{n_0}`, [
          ['a', 'f(n)', r`Il costo vero dell’algoritmo, con tutti i suoi termini.`],
          ['b', 'c', r`Una costante che scegli tu, per allargare $g$ quanto serve.`],
          ['c', 'g(n)', r`La funzione semplice con cui confronti, per esempio $n$, $n\log n$ o $n^2$.`],
          ['d', 'n_0', r`Da qui in poi la disuguaglianza deve valere sempre. Prima può succedere di tutto.`],
        ]),
        p(r`In altre parole, da un certo punto in poi $f$ non cresce più in fretta di $g$, a meno di una costante. È un **tetto**. Un tetto può anche essere più alto del necessario. Per esempio $3n + 8$ è $O(n)$, ma è anche $O(n^2)$ e $O(2^n)$.`),
        w('limiti'),
        q(r`$f(n) = 5n$. Quale affermazione è **falsa**?`, [r`$f(n) = O(n^2)$`, r`$f(n) = O(n)$`, r`$f(n) = \Theta(n^2)$`, r`$f(n) = \Omega(n)$`], 2, r`$5n$ sta sotto $n^2$, quindi $O(n^2)$ è vero. Ma $\Theta(n^2)$ chiede anche di stare **sopra** $c_1 n^2$ da un certo punto in poi, e questo per una funzione lineare non succede mai.`),
      ],
    },
    {
      title: r`Limite inferiore e limite stretto, $\Omega$ e $\Theta$`,
      blocks: [
        def('Omega', r`$f(n) = \Omega(g(n))$ se esistono $c > 0$ e $n_0 \ge 0$ tali che $f(n) \ge c\cdot g(n) \ge 0$ per ogni $n \ge n_0$. È un **pavimento**, perché $f$ cresce almeno come $g$.`),
        def('Theta', r`$f(n) = \Theta(g(n))$ se esistono $c_1, c_2 > 0$ e $n_0 \ge 0$ tali che

$$c_1\, g(n) \;\le\; f(n) \;\le\; c_2\, g(n) \qquad \text{per ogni } n \ge n_0$$

$f$ e $g$ hanno lo **stesso ordine di crescita**.`),
        thm('Θ è la somma di O e Ω', r`$f(n) = \Theta(g(n))$ se e solo se $f(n) = O(g(n))$ e $f(n) = \Omega(g(n))$.`, [
          r`Se $f = \Theta(g)$ ci sono $c_1, c_2, n_0$ con $c_1 g(n) \le f(n) \le c_2 g(n)$. La metà destra è la definizione di $O$, con costante $c_2$. La metà sinistra è la definizione di $\Omega$, con costante $c_1$.`,
          r`Viceversa, da $f = O(g)$ prendi $c_2$ e $n_0'$, da $f = \Omega(g)$ prendi $c_1$ e $n_0''$.`,
          r`Con $n_0 = \max(n_0', n_0'')$ valgono tutte e due le disuguaglianze insieme, cioè $f = \Theta(g)$.`,
        ]),
        ex('Una dimostrazione con la definizione', r`Dimostra che $n^3 + 2n^2 = \Theta(n^3)$ usando la definizione.`, [
          [r`n^3 + 2n^2 \;\ge\; \ink{b}{1}\cdot n^3`, r`Per ogni $n \ge 0$, perché $2n^2$ non è negativo. Quindi $c_1 = 1$.`],
          [r`2n^2 \;\le\; 2n^3 \qquad \text{per } n \ge \ink{d}{1}`, r`Il trucco è alzare ogni termine fino alla potenza più grande.`],
          [r`n^3 + 2n^2 \;\le\; n^3 + 2n^3 = \ink{b}{3}\cdot n^3`, r`Quindi $c_2 = 3$.`],
          [r`c_1 = 1,\quad c_2 = 3,\quad n_0 = 1`, r`Le tre costanti esibite sono la dimostrazione.`],
        ], r`Scrivi sempre le costanti che hai trovato. Dire che basta prendere $c$ grande non è una risposta.`),
        p(r`Se ti perdi tra i simboli, leggili come confronti tra numeri.

| Notazione | Si comporta come | In parole |
|---|---|---|
| $f = O(g)$ | $f \le g$ | cresce al più come |
| $f = \Omega(g)$ | $f \ge g$ | cresce almeno come |
| $f = \Theta(g)$ | $f = g$ | cresce esattamente come |

L’analogia aiuta a ricordare le proprietà. $O$, $\Omega$ e $\Theta$ sono transitive e riflessive, $\Theta$ è simmetrica, e $f = O(g)$ equivale a $g = \Omega(f)$.`),
      ],
    },
    {
      title: 'La regola del limite',
      blocks: [
        p(r`Cercare le costanti a mano è lungo. Quasi sempre basta un limite.`),
        f(r`\lim_{n\to\infty} \frac{f(n)}{g(n)} = \begin{cases} \ink{a}{0} & f = O(g),\ \text{ma non } \Theta(g) \\[2pt] \ink{c}{\ell > 0} & f = \Theta(g) \\[2pt] \ink{b}{+\infty} & f = \Omega(g),\ \text{ma non } \Theta(g) \end{cases}`, [
          ['a', '0', r`Vince il denominatore, quindi $f$ cresce strettamente meno di $g$.`],
          ['c', r`\ell > 0`, r`Finito e diverso da zero, quindi stesso ordine di crescita.`],
          ['b', r`+\infty`, r`Vince il numeratore, quindi $f$ cresce strettamente più di $g$.`],
        ]),
        ex('Chi cresce di più?', r`Confronta $f(n) = 3n^2 + 100n$ con $g(n) = n^2$.`, [
          [r`\frac{3n^2 + 100n}{n^2} = 3 + \frac{100}{n}`],
          [r`\lim_{n \to \infty}\left(3 + \frac{100}{n}\right) = 3`, r`Finito e positivo, quindi $f = \Theta(n^2)$. Il $100n$ è sparito.`],
        ]),
        p(r`Dalla regola escono le due semplificazioni che userai sempre. Si tolgono **le costanti moltiplicative** e **i termini di ordine inferiore**. Ne viene fuori questa scala, che conviene sapere a memoria.

$$1 \prec \log n \prec \sqrt n \prec n \prec n\log n \br \prec n^2 \prec n^3 \prec 2^n \prec n!$$`),
        w('crescita'),
        trap(r`La base del logaritmo non conta, perché $\log_a n = \dfrac{\log_b n}{\log_b a}$ e il denominatore è costante. La base di un **esponenziale** invece conta, perché $2^n$ e $4^n = (2^n)^2$ non hanno lo stesso ordine.`),
        q(r`Quanto fa $\log(n^5)$, come ordine di crescita?`, [r`$\Theta(\log n)$`, r`$\Theta(\log^5 n)$`, r`$\Theta(n^5)$`, r`$\Theta(n \log n)$`], 0, r`$\log(n^5) = 5\log n$, quindi l’esponente esce come costante moltiplicativa. Diverso è $(\log n)^5$, che cresce di più.`),
      ],
    },
    {
      title: 'Caso ottimo, medio, pessimo',
      blocks: [
        p(r`A parità di $n$, input diversi possono costare diversamente. Cercare un valore in un array finisce subito se è in prima posizione, dopo $n$ confronti se non c’è.`),
        def('I tre casi', r`Fissata la dimensione $n$, si guardano tutti gli input possibili.
- Il caso **ottimo** è l’input che costa meno.
- Il caso **pessimo** è l’input che costa di più. È una garanzia, e per questo è il più usato.
- Il caso **medio** è la media dei costi, pesata con la probabilità di ogni input.`),
        ex('Ricerca lineare, caso medio', r`La chiave c’è, e ogni posizione ha la stessa probabilità $1/n$.`, [
          [r`T_{\text{medio}}(n) = \sum_{i=1}^{n} \ink{a}{\frac1n} \cdot \ink{b}{i}`, r`Probabilità che sia in posizione $i$, per i confronti che servono.`],
          [r`= \frac1n \cdot \frac{n(n+1)}{2} = \frac{n+1}{2}`, r`La somma di Gauss.`],
          [r`= \Theta(n)`, r`In media si guarda mezzo array. È metà del lavoro, ma l’ordine è lo stesso.`],
        ]),
        trap(r`$O$ non vuol dire “caso pessimo” e $\Omega$ non vuol dire “caso ottimo”. Il caso dice quale input stai guardando, la notazione dice quale limite stai dando, e sono due scelte indipendenti. Il caso **ottimo** di InsertionSort è $\Theta(n)$, il caso **pessimo** è $\Theta(n^2)$, e di ognuno dei due puoi dare sia $O$ sia $\Omega$.`),
      ],
    },
    {
      title: 'Leggere il costo dal codice',
      blocks: [
        p(r`Per calcolare il costo di quasi tutto lo pseudocodice bastano quattro regole.

| Costrutto | Costo |
|---|---|
| Istruzioni in sequenza | la somma, cioè il **massimo** degli ordini |
| ~if~ … ~else~ | test più il ramo più costoso (caso pessimo) |
| Ciclo | somma del costo del corpo su tutte le iterazioni |
| Chiamata | costo della funzione chiamata, con la dimensione che riceve |`),
        ex('Due cicli che non sono n per n', r`~for i = 1..n~, dentro ~for j = i..n~, dentro un’operazione.`, [
          [r`T(n) = \sum_{i=1}^{n} \ink{b}{(n - i + 1)}`, r`Il ciclo interno fa $n-i+1$ giri, quindi dipende da $i$.`],
          [r`= n + (n-1) + \dots + 1 = \frac{n(n+1)}{2}`, r`È metà di un quadrato $n \times n$.`],
          [r`= \Theta(n^2)`],
        ]),
        ex('Un ciclo che raddoppia', r`~i = 1~, poi ~while i < n do i = 2·i~.`, [
          [r`i = 1,\, 2,\, 4,\, 8,\, \dots,\, 2^k`, r`Dopo $k$ giri $i$ vale $2^k$.`],
          [r`2^k \ge n \iff k \ge \log_2 n`, r`Il ciclo si ferma qui.`],
          [r`T(n) = \Theta(\log n)`, r`Ogni volta che un indice si moltiplica o si divide, pensa a un logaritmo.`],
        ]),
        q(r`~for i = 1..n~ con dentro ~j = n~ e ~while j > 1 do j = j/2~. Quanto costa?`, [r`$\Theta(n)$`, r`$\Theta(n \log n)$`, r`$\Theta(n^2)$`, r`$\Theta(\log^2 n)$`], 1, r`Il ciclo interno costa $\Theta(\log n)$ a ogni giro, sempre lo stesso perché riparte da $n$. Quello esterno lo ripete $n$ volte.`),
      ],
    },
  ],
  cards: [
    [r`Definizione di $f(n) = O(g(n))$`, r`Esistono $c > 0$ e $n_0 \ge 0$ tali che $0 \le f(n) \le c\,g(n)$ per ogni $n \ge n_0$.`],
    [r`Definizione di $f(n) = \Theta(g(n))$`, r`Esistono $c_1, c_2 > 0$ e $n_0 \ge 0$ tali che $c_1 g(n) \le f(n) \le c_2 g(n)$ per ogni $n \ge n_0$.`],
    [r`Che cosa concludi se $\displaystyle\lim_{n\to\infty} f(n)/g(n) = 0$?`, r`$f = O(g)$ ma non $\Theta(g)$, cioè $f$ cresce strettamente meno di $g$.`],
    [r`Metti in ordine di crescita $n^2$, $\log n$, $2^n$, $n\log n$, $\sqrt n$, $n$`, r`$\log n \prec \sqrt n \prec n \prec n\log n \prec n^2 \prec 2^n$`],
    [r`Perché in $O(\log n)$ non si scrive la base?`, r`Cambiare base vuol dire dividere per una costante, perché $\log_a n = \log_b n / \log_b a$.`],
    [r`$O$ indica il caso pessimo?`, r`No. $O$ è un limite superiore e si può usare per qualunque caso. Il caso sceglie l’input, la notazione sceglie il tipo di limite.`],
    [r`Un indice raddoppia a ogni giro finché non supera $n$. Quanti giri?`, r`$\Theta(\log n)$, perché dopo $k$ giri vale $2^k$.`],
    [r`$\displaystyle\sum_{i=1}^{n} i$`, r`$\dfrac{n(n+1)}{2} = \Theta(n^2)$`],
  ],
}
