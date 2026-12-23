import { algo, def, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l06: Lesson = {
  n: 6,
  intro: r`Un albero di ricerca può crescere storto, tutto da una parte, come una pianta che cerca la luce. Un AVL invece si controlla da solo. A ogni inserimento e a ogni cancellazione guarda le altezze, e se un nodo pende troppo lo raddrizza con una o due rotazioni, ognuna in tempo costante. Così l’altezza resta sempre logaritmica.`,
  sections: [
    {
      title: 'Il fattore di bilanciamento',
      blocks: [
        f(r`\beta(v) = \ink{a}{h(v.\text{left})} - \ink{b}{h(v.\text{right})}`, [
          ['a', r`h(v.\text{left})`, r`Altezza del sottoalbero sinistro.`],
          ['b', r`h(v.\text{right})`, r`Altezza di quello destro. Un sottoalbero vuoto ha altezza $-1$.`],
        ]),
        def('Albero AVL', r`Un BST in cui $|\beta(v)| \le 1$ per **ogni** nodo $v$.`),
        p(r`Il segno dice da che parte pende, positivo a sinistra e negativo a destra. Ogni nodo si porta dietro la propria altezza, così $\beta$ si calcola in $O(1)$.`),
        q(r`Un nodo ha solo il figlio sinistro, che è una foglia. Quanto vale $\beta$?`, ['$0$', '$1$', '$2$', '$-1$'], 1, r`$h(\text{foglia}) - h(\text{vuoto}) = 0 - (-1) = 1$. È ancora un AVL.`),
      ],
    },
    {
      title: 'Quanto può essere alto',
      blocks: [
        p(r`Conviene farsi la domanda al contrario. Fissata l’altezza $h$, qual è l’AVL con **meno nodi**? Se anche quello ne ha tanti, l’altezza non può crescere molto. L’albero più magro possibile ha ogni nodo interno sbilanciato di uno.`),
        def('Albero di Fibonacci', r`$T_0$ è un nodo solo, $T_1$ è un nodo con un figlio sinistro. Per $h \ge 2$, $T_h$ ha come sottoalberi $T_{h-1}$ a sinistra e $T_{h-2}$ a destra.`),
        w('fibonacci'),
        thm('Nodi di un albero di Fibonacci', r`Se $n_h$ è il numero di nodi di $T_h$, allora $n_h = F_{h+3} - 1$, con $F$ i numeri di Fibonacci ($F_1 = F_2 = 1$).`, [
          r`Per induzione su $h$. Nei **casi base** $n_0 = F_3 - 1 = 2 - 1 = 1$ e $n_1 = F_4 - 1 = 3 - 1 = 2$, e tornano.`,
          r`Nel **passo**, $T_h$ è una radice con sotto $T_{h-1}$ e $T_{h-2}$, quindi $n_h = 1 + n_{h-1} + n_{h-2}$.`,
          r`Per ipotesi induttiva $n_h = 1 + (F_{h+2} - 1) + (F_{h+1} - 1) = (F_{h+2} + F_{h+1}) - 1 = F_{h+3} - 1$.`,
        ]),
        p(r`I numeri di Fibonacci crescono come $\varphi^h$, con $\varphi \approx 1{,}618$ sezione aurea. Quindi $n_h = \Theta(\varphi^h)$ e, girando la formula, $h = \Theta(\log_\varphi n_h) = \Theta(\log n)$.

Ogni AVL con $n$ nodi è alto al più quanto l’albero di Fibonacci con gli stessi nodi, quindi **$h = \Theta(\log n)$ per tutti gli AVL**.`),
        q(r`Quanti nodi servono almeno per un AVL di altezza 4?`, ['8', '12', '16', '31'], 1, r`$n_2 = 1 + 2 + 1 = 4$, $n_3 = 1 + 4 + 2 = 7$, $n_4 = 1 + 7 + 4 = 12$. Con la formula viene lo stesso, $F_7 - 1 = 13 - 1$.`),
      ],
    },
    {
      title: 'Le rotazioni',
      blocks: [
        p(r`Una rotazione cambia tre puntatori, costa $O(1)$ e sposta un livello di altezza da una parte all’altra. L’in-ordine non cambia, quindi l’albero resta un BST.

Il nome del caso dice dove si trova il peso di troppo, cioè **S**inistra o **D**estra del nodo sbilanciato $u$, poi **S**inistra o **D**estra di suo figlio $v$.`),
        w('rotazione'),
        p(r`| Caso | $\beta(u)$ | $\beta(v)$ | Rimedio |
|---|---|---|---|
| SS | $+2$ | $\ge 0$ | rotazione a destra su $u$ |
| DD | $-2$ | $\le 0$ | rotazione a sinistra su $u$ |
| SD | $+2$ | $-1$ | sinistra su $v$, poi destra su $u$ |
| DS | $-2$ | $+1$ | destra su $v$, poi sinistra su $u$ |`),
        thm('Le rotazioni conservano l’ordine', r`Dopo una rotazione l’albero è ancora un BST.`, [
          r`Prendi una rotazione a destra su $u$ con figlio sinistro $v$. Prima l’in-ordine è $T_1,\, v,\, T_2,\, u,\, T_3$.`,
          r`Dopo, $v$ è la radice, con $T_1$ a sinistra e $u$ a destra, e $u$ ha come figli $T_2$ e $T_3$. L’in-ordine è $T_1,\, v,\, T_2,\, u,\, T_3$, lo stesso di prima.`,
          r`La rotazione a sinistra è l’inversa, e una doppia è fatta di due semplici.`,
        ]),
        trap(r`Per scegliere tra rotazione semplice e doppia guarda il **segno** dei due fattori. Se i segni sono concordi, o il figlio è a zero, basta la semplice. Se sono discordi serve la doppia, e la prima rotazione si fa sul figlio.`),
      ],
    },
    {
      title: 'Inserire e cancellare',
      blocks: [
        p(r`Si fa come in un BST, poi si **risale** dal punto modificato verso la radice aggiornando le altezze. Al primo nodo con $|\beta| = 2$ si ruota.`),
        thm('Un inserimento, una correzione', r`Dopo un inserimento basta ribilanciare **un solo nodo**, il primo sbilanciato che si incontra risalendo.`, [
          r`Sia $p$ il primo nodo sbilanciato. Prima dell’inserimento era a posto con $\beta(p) = \pm 1$, e il nuovo nodo ha alzato di uno il lato già più alto. Quindi il sottoalbero di $p$ è cresciuto di un livello.`,
          r`La rotazione, semplice o doppia, riporta il sottoalbero esattamente all’altezza che aveva **prima** dell’inserimento.`,
          r`Gli antenati di $p$ vedono la stessa altezza di prima, quindi i loro fattori di bilanciamento non cambiano e nessun altro nodo si sbilancia.`,
        ]),
        ex('Tre inserimenti, una doppia rotazione', r`Inserisci 30, 10, 20 in un AVL vuoto.`, [
          [r`30 \to 10 \text{ (sinistra)} \to 20 \text{ (destra di 10)}`, r`Il peso è dentro, a zig-zag.`],
          [r`\beta(30) = 1 - (-1) = +2,\quad \beta(10) = -1`, r`I segni sono discordi, è il caso SD.`],
          [r`\text{sinistra su } 10,\ \text{destra su } 30`],
          [r`\text{radice } 20,\ \text{figli } 10 \text{ e } 30`, r`Tutti i fattori sono zero.`],
        ]),
        trap(r`Con la **cancellazione** il teorema non vale. La rotazione può abbassare il sottoalbero di un livello e sbilanciare un antenato, quindi si continua fino alla radice, con $O(\log n)$ rotazioni nel caso pessimo.`),
        p(r`Search, Insert e Delete costano tutte $O(\log n)$ nel caso pessimo. È la prima struttura vista finora che garantisce tempo logaritmico su tutte e tre.`),
        algo('avl'),
      ],
    },
  ],
  cards: [
    [r`Definizione di AVL`, r`BST in cui per ogni nodo $|\beta(v)| \le 1$, con $\beta(v) = h(v.\text{left}) - h(v.\text{right})$.`],
    [r`$\beta(u) = +2$ e $\beta(v) = -1$, con $v$ figlio sinistro. Che cosa fai?`, r`È il caso SD. Rotazione a sinistra su $v$, poi a destra su $u$.`],
    [r`$\beta(u) = -2$ e $\beta(v) = 0$, con $v$ figlio destro. Che cosa fai?`, r`È il caso DD. Una rotazione semplice a sinistra su $u$. Succede solo dopo una cancellazione.`],
    [r`Numero minimo di nodi di un AVL di altezza $h$`, r`$n_h = 1 + n_{h-1} + n_{h-2} = F_{h+3} - 1$, quindi $1, 2, 4, 7, 12, 20, \dots$`],
    [r`Perché un AVL ha altezza $\Theta(\log n)$?`, r`Il caso peggiore è l’albero di Fibonacci, che ha $\Theta(\varphi^h)$ nodi. Invertendo, $h = \Theta(\log n)$.`],
    [r`Quanti nodi bisogna ribilanciare dopo un inserimento? E dopo una cancellazione?`, r`Dopo un inserimento al più uno. Dopo una cancellazione fino a $O(\log n)$, risalendo alla radice.`],
    [r`Che cosa resta uguale in una rotazione?`, r`L’in-ordine, quindi la proprietà di ricerca.`],
  ],
}
