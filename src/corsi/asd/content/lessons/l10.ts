import { algo, def, ex, f, lemma, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l10: Lesson = {
  n: 10,
  intro: r`Davanti a un problema nuovo viene naturale fare come con un trasloco. Puoi dividerlo in stanze, puoi prendere ogni volta lo scatolone che sembra più comodo, oppure puoi segnarti le cose già fatte per non rifarle. Sono le tre tecniche di questo capitolo. Qui impari a capire quale serve e, per la programmazione dinamica, a scrivere bene i sottoproblemi.`,
  sections: [
    {
      title: 'Tre tecniche a confronto',
      blocks: [
        p(r`| | Divide-et-impera | Greedy | Programmazione dinamica |
|---|---|---|---|
| Idea | spezza in parti indipendenti, risolvi, combina | fai la scelta migliore adesso e non tornare indietro | risolvi ogni sottoproblema una volta e conserva il risultato |
| Quando | i sottoproblemi sono **disgiunti** | si **dimostra** che la scelta locale è sicura | i sottoproblemi si **sovrappongono** |
| Esempi | MergeSort, Hanoi, Karatsuba | SJF, Huffman, Kruskal | zaino, imbianchino, Levenshtein |`),
        def('Sottostruttura ottima', r`Una soluzione ottima contiene soluzioni ottime dei sottoproblemi. Serve sia al greedy sia alla programmazione dinamica.`),
        p(r`La programmazione dinamica serve quando disegni l’albero delle chiamate ricorsive e la **stessa chiamata compare più volte**. Con Fibonacci ricorsivo $F_{n-2}$ si ricalcola due volte, $F_{n-3}$ tre, e si arriva a un tempo esponenziale per una tabella di $n$ numeri.`),
        algo('fibonacci'),
      ],
    },
    {
      title: 'Divide-et-impera',
      blocks: [
        p(r`Nelle **torri di Hanoi**, per spostare $n$ dischi, sposta gli $n-1$ più piccoli sul piolo di appoggio, poi il grande, poi di nuovo gli $n - 1$. $T(n) = 2T(n-1) + 1 = 2^n - 1$, e meno mosse non si può.`),
        ex('Karatsuba, tre prodotti al posto di quattro', r`Moltiplicare due numeri di $n$ cifre. Si spezzano a metà, con $X = X_1 10^{n/2} + X_0$, e $Y$ allo stesso modo.`, [
          [r`XY = \ink{a}{X_1Y_1}\,10^n + \ink{b}{(X_1Y_0 + X_0Y_1)}\,10^{n/2} + \ink{c}{X_0Y_0}`, r`Quattro prodotti da $n/2$ cifre danno $4T(n/2) + n = \Theta(n^2)$, nessun guadagno.`],
          [r`\ink{b}{X_1Y_0 + X_0Y_1} = \br (X_1 + X_0)(Y_1 + Y_0) - \ink{a}{X_1Y_1} - \ink{c}{X_0Y_0}`, r`Il pezzo centrale si ricava dagli altri due con un prodotto solo.`],
          [r`T(n) = 3T(n/2) + n = \Theta(n^{\log_2 3}) \approx \Theta(n^{1{,}585})`, r`Togliere una chiamata cambia l’esponente.`],
        ]),
        p(r`Il **sottovettore di somma massima** sta tutto a sinistra, tutto a destra o a cavallo della metà. Il terzo caso si calcola in $\Theta(n)$ allargandosi dal centro, quindi $2T(n/2) + n = \Theta(n \log n)$. Tra poco la programmazione dinamica farà di meglio.`),
        algo('hanoi', 'karatsuba'),
      ],
    },
    {
      title: 'Greedy, e perché va dimostrato',
      blocks: [
        p(r`Dare il resto prendendo sempre la moneta più grande che ci sta viene spontaneo. Con i tagli dell’euro funziona, con altri no.`),
        w('resto'),
        p(r`Un sistema di tagli in cui il greedy è sempre ottimo si dice **canonico**. Per smentire un greedy basta un controesempio, per dire che è corretto serve una dimostrazione. Di solito si usa uno **scambio**. Prendi una soluzione ottima, scambia la sua scelta con quella greedy e mostra che non peggiora.`),
        thm('Shortest Job First', r`Eseguire i job in ordine di durata non decrescente **minimizza** il tempo medio di attesa.`, [
          r`Prendi una schedulazione in cui un job lungo $A$ viene prima di uno corto $B$, con $t_A > t_B$. È della forma $\sigma = x\,A\,y\,B\,z$, dove $x$, $y$, $z$ sono gruppi di job.`,
          r`Scambiandoli si ha $\sigma' = x\,B\,y\,A\,z$. Per i job in $x$ e in $z$ non cambia niente, perché hanno davanti gli stessi job.`,
          r`I job in $y$ ora hanno davanti $B$ e non $A$, quindi ognuno aspetta $t_A - t_B$ in meno.`,
          r`$B$ guadagna $t_A + \sum_y t$, $A$ perde $t_B + \sum_y t$. Insieme fanno un altro $t_A - t_B$ in meno.`,
          r`In totale $\Delta = -(1 + |y|)(t_A - t_B) < 0$. Una schedulazione con un job lungo prima di uno corto non è mai ottima, quindi l’ottima è quella ordinata.`,
        ]),
        algo('resto', 'sjf'),
      ],
    },
    {
      title: 'I codici di Huffman',
      blocks: [
        p(r`Si vuole codificare un testo con meno bit possibile. L’idea è dare codici corti ai caratteri frequenti e lunghi a quelli rari. Perché la decodifica sia univoca il codice deve essere **a prefisso**, cioè nessun codice è l’inizio di un altro. Un codice a prefisso è un albero binario con i caratteri nelle foglie.`),
        f(r`B(T) = \sum_{c \in C} \ink{a}{f(c)} \cdot \ink{b}{d_T(c)}`, [
          ['a', 'f(c)', r`Quante volte compare il carattere $c$.`],
          ['b', 'd_T(c)', r`La sua profondità nell’albero, cioè la lunghezza del suo codice.`],
        ]),
        p(r`L’algoritmo fa così. Metti tutti i caratteri in una coda di priorità, estrai i **due meno frequenti**, uniscili sotto un nodo con la somma delle frequenze, rimetti il nodo in coda. Dopo $n - 1$ fusioni resta la radice, e il costo è $\Theta(n \log n)$.`),
        ex('Un esempio con sei caratteri', r`Le frequenze sono a 45, b 13, c 12, d 16, e 9, f 5.`, [
          [r`f_5 + e_9 = 14`, r`I due più rari.`],
          [r`c_{12} + b_{13} = 25`],
          [r`14 + d_{16} = 30`],
          [r`25 + 30 = 55,\qquad a_{45} + 55 = 100`],
          [r`45\cdot 1 + (13 + 12 + 16)\cdot 3 + (9 + 5)\cdot 4 = 224`, r`$2{,}24$ bit per carattere, al posto dei 3 di un codice a lunghezza fissa.`],
        ]),
        lemma('Scelta greedy', r`Se $x$ e $y$ sono i due caratteri meno frequenti, esiste un albero ottimo in cui sono **foglie sorelle a profondità massima**.`, [
          r`Prendi un albero ottimo $T$ e due foglie sorelle $a$, $b$ di profondità massima. Poiché $x$ e $y$ sono i meno frequenti, $f(x) \le f(a)$ e $f(y) \le f(b)$.`,
          r`Scambia $x$ con $a$. Il costo cambia di $\big(f(x) - f(a)\big)\big(d(a) - d(x)\big) \le 0$, perché il primo fattore non è positivo e il secondo non è negativo.`,
          r`L’albero non è peggiorato, quindi è ancora ottimo. Lo stesso scambio per $y$ e $b$ conclude.`,
        ]),
        p(r`Con un secondo lemma, $B(T) = B(T') + f(x) + f(y)$ quando $T'$ è l’albero con $x$ e $y$ contratti in un nodo solo, si conclude per induzione che Huffman è **ottimo tra i codici a prefisso**.`),
        algo('huffman'),
      ],
    },
    {
      title: 'Programmazione dinamica, il metodo',
      blocks: [
        p(r`Si procede in cinque passi, e conviene scriverli tutti.
1. **Sottoproblemi.** Definisci a parole che cosa vuol dire $P(i)$ o $P(i, j)$.
2. **Soluzioni.** Dai un nome al valore, per esempio $V[i, j]$.
3. **Casi base.** Scrivi i valori che sai già senza calcolare.
4. **Caso generale.** Chiediti qual è l’ultima scelta e prendi la migliore.
5. **Risposta e ricostruzione.** Di’ in che cella sta il risultato e come risali alle scelte.`),
        ex('L’imbianchino preciso', r`Comprare esattamente $L$ litri con meno barattoli possibile. Volumi $vol[1..n]$, quantità illimitata.`, [
          [r`m(0) = 0`, r`Caso base.`],
          [r`m(l) = \min_{i \,:\, vol[i] \le l} \big\{ \ink{b}{1} + \ink{a}{m(l - vol[i])} \big\}`, r`L’ultimo barattolo comprato, più il modo migliore di fare il resto.`],
          [r`m(l) = \infty \;\text{ se nessun barattolo ci sta}`, r`È impossibile, e l’infinito si propaga da solo.`],
          [r`\Theta(n \cdot L)`, r`$L$ celle, $n$ tentativi ciascuna.`],
        ], r`È il problema del resto senza l’ipotesi che i tagli siano canonici.`),
        thm('Sottovettore massimo in tempo lineare', r`Sia $S[i]$ la somma massima di un sottovettore non vuoto che **finisce in $i$**. Allora $S[1] = V[1]$ e

$$S[i] = \max\{\, V[i],\; V[i] + S[i-1] \,\}, \qquad \text{risposta: } \max_i S[i]$$`, [
          r`Un sottovettore che finisce in $i$ o è solo $V[i]$, o è un sottovettore che finisce in $i-1$ allungato con $V[i]$. Nel secondo caso conviene partire dal migliore, che vale $S[i-1]$.`,
          r`Ogni sottovettore finisce da qualche parte, quindi il massimo delle $S[i]$ è il massimo assoluto. Basta una passata, $\Theta(n)$.`,
        ]),
        algo('imbianchino', 'max-subarray'),
      ],
    },
    {
      title: 'Tabelle a due dimensioni',
      blocks: [
        p(r`**Zaino.** $n$ oggetti con peso $p[i]$ e valore $v[i]$, capacità $P$. $V[i, j]$ è il valore massimo usando i **primi $i$** oggetti con capacità $j$.`),
        f(r`V[i, j] = \max\{\, \ink{a}{V[i-1, j]},\; \ink{b}{V[i-1, j - p[i]] + v[i]} \,\} \qquad \text{se } j < p[i]\text{: } V[i, j] = \ink{a}{V[i-1, j]}`, [
          ['a', 'V[i-1, j]', r`Lascio fuori l’oggetto $i$.`],
          ['b', 'V[i-1, j-p[i]] + v[i]', r`Lo prendo, guadagno $v[i]$ e mi resta meno capacità.`],
        ]),
        p(r`**Levenshtein.** $L[i, j]$ è il minimo numero di modifiche per trasformare i primi $i$ caratteri di $S$ nei primi $j$ di $T$. Nei casi base $L[i, 0] = i$ e $L[0, j] = j$.`),
        f(r`L[i, j] = \min \begin{cases} \ink{a}{L[i-1, j] + 1} \\ \ink{b}{L[i, j-1] + 1} \\ \ink{c}{L[i-1, j-1] + [S_i \ne T_j]} \end{cases}`, [
          ['a', 'L[i-1, j] + 1', r`Cancello $S_i$. Freccia dall’alto.`],
          ['b', 'L[i, j-1] + 1', r`Inserisco $T_j$. Freccia da sinistra.`],
          ['c', r`L[i-1, j-1] + [S_i \ne T_j]`, r`Allineo i due caratteri, con costo $0$ se sono uguali e $1$ se vanno cambiati. Freccia in diagonale.`],
        ]),
        p(r`**Seam carving.** $W[i, j]$ è il peso minimo di una cucitura che parte dalla prima riga e arriva al pixel $(i, j)$, cioè l’energia $E[i,j]$ più il minimo tra i tre vicini in alto. La risposta è il minimo dell’ultima riga.`),
        trap(r`Lo zaino costa $\Theta(nP)$, che **non** è polinomiale nella dimensione dell’input, perché $P$ si scrive con $\log P$ bit. Si dice **pseudo-polinomiale**. Se raddoppi le cifre della capacità, il tempo esplode.`),
        q(r`Nello zaino $V[3, 8] = V[2, 8]$. Che cosa sai?`, [r`L’oggetto 3 pesa più di 8`, r`Esiste una soluzione ottima che non usa l’oggetto 3`, r`L’oggetto 3 vale zero`, r`La tabella è sbagliata`], 1, r`Lasciarlo fuori basta per arrivare all’ottimo. Può pesare troppo, oppure starci ma non convenire. Nella ricostruzione, se le due celle sono uguali si sale senza prendere l’oggetto.`),
        algo('knapsack', 'levenshtein', 'seam-carving'),
      ],
    },
  ],
  cards: [
    [r`Quando serve la programmazione dinamica al posto del divide-et-impera?`, r`Quando i sottoproblemi si sovrappongono, cioè la stessa chiamata si ripeterebbe più volte.`],
    [r`I cinque passi della programmazione dinamica`, r`Sottoproblemi, significato della soluzione, casi base, caso generale, risposta con ricostruzione.`],
    [r`Ricorrenza dello zaino`, r`$V[i,j] = \max\{V[i-1,j],\; V[i-1, j-p[i]] + v[i]\}$ se $j \ge p[i]$, altrimenti $V[i-1,j]$.`],
    [r`Ricorrenza del sottovettore massimo`, r`$S[i] = \max\{V[i],\, V[i] + S[i-1]\}$, risposta $\max_i S[i]$, tempo $\Theta(n)$.`],
    [r`Casi base di Levenshtein`, r`$L[i,0] = i$ e $L[0,j] = j$, cioè tutte cancellazioni o tutti inserimenti.`],
    [r`Costo di Karatsuba`, r`$3T(n/2) + n = \Theta(n^{\log_2 3}) \approx \Theta(n^{1{,}585})$.`],
    [r`Che cos’è un codice a prefisso?`, r`Un codice in cui nessuna parola è l’inizio di un’altra. Corrisponde a un albero con i caratteri solo nelle foglie.`],
    [r`Come si dimostra di solito che un greedy è corretto?`, r`Con uno scambio, in cui si trasforma una soluzione ottima in quella greedy senza peggiorarla.`],
    [r`Perché lo zaino è pseudo-polinomiale?`, r`$\Theta(nP)$ dipende dal **valore** $P$, che occupa solo $\log P$ bit nell’input.`],
  ],
}
