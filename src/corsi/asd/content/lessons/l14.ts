import { algo, def, ex, f, lemma, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l14: Lesson = {
  n: 14,
  intro: r`Quando chiedi al navigatore la strada più corta, da qualche parte lavora un algoritmo come quelli di questo capitolo. Ne vedi tre, per andare da un posto a tutti gli altri o per avere le distanze tra tutte le coppie. Partono dalla stessa osservazione. Se la strada migliore da casa al mare passa per un paese, anche il pezzo da casa a quel paese è il migliore possibile.`,
  sections: [
    {
      title: 'Quando un cammino minimo esiste',
      blocks: [
        def('Costo e distanza', r`Il costo di un cammino è la somma dei pesi dei suoi archi. La **distanza** $d_{xy}$ è il costo minimo di un cammino da $x$ a $y$, oppure $+\infty$ se $y$ non è raggiungibile.`),
        p(r`I pesi possono essere negativi. Il guaio sono i **cicli negativi**. A ogni giro si spende meno, quindi il minimo non esiste.`),
        thm('Cammini minimi semplici', r`Se non ci sono cicli di costo negativo, tra due vertici raggiungibili esiste sempre un cammino minimo **semplice**, con al più $n - 1$ archi.`, [
          r`Prendi un cammino qualsiasi. Se passa due volte da uno stesso vertice contiene un ciclo, che costa almeno $0$, e togliendolo il costo non aumenta.`,
          r`Ripetendo si arriva a un cammino semplice che costa al più quanto quello di partenza. Quindi basta cercare tra i cammini semplici.`,
          r`Un cammino semplice tocca ogni vertice al più una volta, quindi ha al più $n - 1$ archi. Sono in numero finito, e tra loro c’è il minimo.`,
        ]),
        thm('Sottostruttura ottima', r`Ogni sotto-cammino di un cammino minimo è un cammino minimo.`, [
          r`Sia $\pi$ minimo da $x$ a $y$, e sia $P$ il suo tratto da $i$ a $j$. Supponi per assurdo che esista $P'$ da $i$ a $j$ con costo minore.`,
          r`Sostituendo $P$ con $P'$ dentro $\pi$ si ottiene un cammino da $x$ a $y$ che costa meno di $\pi$. Contraddizione.`,
        ]),
        q(r`Se sommi $5$ al peso di **ogni** arco, i cammini minimi restano gli stessi?`, [r`Sì, sempre`, r`No, penalizza i cammini con più archi`, r`Solo se i pesi sono positivi`], 1, r`Un cammino con $k$ archi aumenta di $5k$, quindi quelli lunghi sono svantaggiati. Moltiplicare tutti i pesi per una costante positiva invece non cambia niente.`),
      ],
    },
    {
      title: 'Rilassare un arco',
      blocks: [
        p(r`Gli algoritmi da singola sorgente tengono una stima $D[v]$, che parte da $\infty$ (e da $0$ per la sorgente) e può solo **scendere**. L’operazione che la abbassa è sempre questa.`),
        f(r`\text{se } \ink{a}{D[u]} + \ink{d}{w(u, v)} < \ink{b}{D[v]} \;\text{ allora }\; \ink{b}{D[v]} \leftarrow \ink{a}{D[u]} + \ink{d}{w(u, v)}`, [
          ['a', 'D[u]', r`Quanto costa, per quel che ne sappiamo, arrivare a $u$.`],
          ['d', 'w(u,v)', r`L’ultimo passo.`],
          ['b', 'D[v]', r`La stima attuale per $v$. Vale sempre $D[v] \ge d_{sv}$.`],
        ]),
        w('rilassa'),
        p(r`Quando si rilassa $(u, v)$ si scrive anche ~v.parent = u~. Seguendo i padri all’indietro si ricostruisce il cammino. Bellman-Ford e Dijkstra differiscono solo in **quali** archi rilassano e **in che ordine**.`),
      ],
    },
    {
      title: 'Bellman-Ford',
      blocks: [
        p(r`Si rilassano **tutti** gli archi e si ripete per $n - 1$ volte. Accetta pesi negativi e si accorge dei cicli negativi.`),
        thm('Correttezza di Bellman-Ford', r`Dopo $k$ iterazioni, $D[v]$ è al più il costo minimo dei cammini da $s$ a $v$ con **al più $k$ archi**.`, [
          r`Per induzione su $k$. Con $k = 0$ l’unico cammino è quello vuoto, da $s$ a $s$, e $D[s] = 0$.`,
          r`Prendi un cammino ottimo con al più $k$ archi, e sia $(u, v)$ l’ultimo. Il tratto fino a $u$ ha al più $k-1$ archi, quindi per ipotesi dopo $k-1$ iterazioni $D[u]$ è al più il suo costo.`,
          r`Nell’iterazione $k$ si rilassa anche $(u, v)$, quindi $D[v] \le D[u] + w(u, v)$, che è al più il costo del cammino intero.`,
          r`Senza cicli negativi un cammino minimo ha al più $n - 1$ archi. Dopo $n - 1$ iterazioni $D[v] \le d_{sv}$, e poiché vale sempre $D[v] \ge d_{sv}$ sono uguali.`,
        ]),
        p(r`**Cicli negativi.** Si fa un giro in più. Se qualche arco si può ancora rilassare, esiste un ciclo negativo raggiungibile da $s$.

**Uscita anticipata.** Se un’iterazione non rilassa nessun arco ci si può fermare, perché le successive partirebbero dallo stesso stato e non cambierebbero niente.

Il costo è $O(nm)$, cioè $n - 1$ iterazioni da $m$ rilassamenti.`),
        trap(r`L’ordine in cui scorri gli archi non cambia il **risultato finale**, ma cambia i valori intermedi. Se l’esercizio chiede la tabella dopo ogni iterazione, usa l’ordine dato dal testo.`),
        algo('bellman-ford'),
      ],
    },
    {
      title: 'Dijkstra',
      blocks: [
        p(r`Se i pesi sono tutti **non negativi** si può fare molto meglio, perché ogni vertice si chiude una volta sola. A ogni passo si estrae dalla coda di priorità il vertice con $D$ minimo, che da quel momento è definitivo, e si rilassano i suoi archi uscenti.`),
        lemma('Dijkstra', r`Sia $T$ la parte già costruita dell’albero dei cammini minimi, con radice $s$. Tra gli archi $(u, v)$ con $u$ dentro e $v$ fuori, quello che minimizza $d_{su} + w(u, v)$ appartiene a un cammino minimo da $s$ a $v$.`, [
          r`Supponi per assurdo che esista un cammino da $s$ a $v$ che costa meno, cioè $d_{sv} < d_{su} + w(u, v)$.`,
          r`Quel cammino parte da dentro $T$ e finisce fuori. Sia $(x, y)$ il primo arco con cui esce. Il suo costo è $d_{sx} + w(x, y) + w(\pi_{yv})$.`,
          r`I pesi non sono negativi, quindi $w(\pi_{yv}) \ge 0$ e il costo è almeno $d_{sx} + w(x, y)$.`,
          r`Ma $(u, v)$ minimizzava proprio quella quantità, cioè $d_{sx} + w(x, y) \ge d_{su} + w(u, v)$. Quindi $d_{sv} \ge d_{su} + w(u, v)$, contraddizione.`,
        ]),
        p(r`Il terzo passo è l’unico punto in cui servono i pesi non negativi, ed è il motivo per cui con un arco negativo Dijkstra può sbagliare.

Con uno heap servono $n$ ~deleteMin~ e al più $m$ ~decreaseKey~, cioè $O((n + m) \log n)$, che è $O(m \log n)$ se $m \ge n$. Con un array semplice $O(n^2)$, che conviene sui grafi densi.`),
        ex('Un arco negativo basta a romperlo', r`Archi $s \to a$ di peso 2, $s \to b$ di peso 3, $b \to a$ di peso $-2$.`, [
          [r`D[a] = 2,\quad D[b] = 3`, r`Dopo aver chiuso $s$.`],
          [r`\text{si chiude } a \text{ con } 2`, r`È il minimo in coda, quindi viene dichiarato definitivo.`],
          [r`s \to b \to a = 3 - 2 = \ink{b}{1} < 2`, r`Troppo tardi, $a$ è già chiuso.`],
        ]),
        algo('dijkstra'),
      ],
    },
    {
      title: 'Floyd-Warshall',
      blocks: [
        p(r`Le distanze tra **tutte le coppie**, con la programmazione dinamica. I vertici sono numerati da $1$ a $n$, e il sottoproblema limita i vertici **intermedi**. $D^k_{xy}$ è la distanza da $x$ a $y$ passando solo per vertici in $\{1, \dots, k\}$.`),
        f(r`D^k_{xy} = \min\{\, \ink{a}{D^{k-1}_{xy}},\; \ink{b}{D^{k-1}_{xk}} + \ink{c}{D^{k-1}_{ky}} \,\}`, [
          ['a', 'D^{k-1}_{xy}', r`Non passo da $k$.`],
          ['b', 'D^{k-1}_{xk}', r`Ci passo, prima arrivo a $k$…`],
          ['c', 'D^{k-1}_{ky}', r`…poi da $k$ a $y$.`],
        ]),
        thm('Ricorrenza di Floyd-Warshall', r`Senza cicli negativi la formula qui sopra è corretta per ogni $k \ge 1$, con $D^0$ uguale alla matrice dei pesi, con $0$ sulla diagonale e $\infty$ dove l’arco manca.`, [
          r`Prendi un cammino minimo $\pi$ da $x$ a $y$ con intermedi in $\{1, \dots, k\}$. Senza cicli negativi si può prendere semplice.`,
          r`Se $k$ non è in $\pi$, gli intermedi stanno in $\{1, \dots, k-1\}$ e il costo è $D^{k-1}_{xy}$.`,
          r`Se $k$ è in $\pi$ compare una volta sola e lo divide in due tratti, $x \to k$ e $k \to y$, con intermedi in $\{1, \dots, k-1\}$. Per la sottostruttura ottima sono minimi, e il costo è $D^{k-1}_{xk} + D^{k-1}_{ky}$.`,
          r`Viceversa entrambi i valori sono costi di cammini reali, quindi il minimo non può scendere sotto quello vero.`,
        ]),
        p(r`Tre cicli annidati, $\Theta(n^3)$. Basta **una sola matrice**, perché al passo $k$ la riga $k$ e la colonna $k$ non cambiano. Se alla fine c’è un numero **negativo sulla diagonale**, esiste un ciclo negativo.`),
        trap(r`Il ciclo su $k$ deve essere quello **esterno**. Mettendolo all’interno si calcola $D_{xy}$ prima che i tratti $D_{xk}$ e $D_{ky}$ siano pronti.`),
        algo('floyd-warshall'),
      ],
    },
    {
      title: 'Quale algoritmo, quando',
      blocks: [
        p(r`| Situazione | Algoritmo | Costo |
|---|---|---|
| Senza pesi, una sorgente | BFS | $O(n + m)$ |
| Pesi $\ge 0$, una sorgente | Dijkstra | $O(m \log n)$ |
| Pesi anche negativi, una sorgente | Bellman-Ford | $O(nm)$ |
| Tutte le coppie | Floyd-Warshall | $\Theta(n^3)$ |`),
        q(r`Rete stradale con lunghezze positive, vuoi le distanze da casa tua a ogni incrocio.`, ['Floyd-Warshall', 'Bellman-Ford', 'Dijkstra', 'BFS'], 2, r`C’è una sorgente e i pesi non sono negativi, quindi Dijkstra. Bellman-Ford darebbe lo stesso risultato ma più lentamente, la BFS conterebbe gli incroci e non i chilometri.`),
      ],
    },
  ],
  cards: [
    [r`Perché con un ciclo negativo la distanza non è definita?`, r`Ogni giro del ciclo abbassa il costo, quindi il minimo non esiste.`],
    [r`Che cosa vuol dire rilassare $(u,v)$?`, r`Se $D[u] + w(u,v) < D[v]$, aggiornare $D[v]$ e mettere $u$ come padre di $v$.`],
    [r`Perché Bellman-Ford fa $n - 1$ iterazioni?`, r`Dopo $k$ iterazioni sono giusti i cammini con al più $k$ archi, e un cammino minimo semplice ne ha al più $n - 1$.`],
    [r`Come fa Bellman-Ford a trovare un ciclo negativo?`, r`Fa un’iterazione in più. Se un arco si rilassa ancora, il ciclo c’è.`],
    [r`Perché Dijkstra vuole pesi non negativi?`, r`Chiude un vertice quando la sua stima è minima. Con un arco negativo un cammino scoperto dopo potrebbe costare meno.`],
    [r`Ricorrenza di Floyd-Warshall`, r`$D^k_{xy} = \min\{D^{k-1}_{xy},\; D^{k-1}_{xk} + D^{k-1}_{ky}\}$`],
    [r`Costi di Dijkstra, Bellman-Ford, Floyd-Warshall`, r`$O(m \log n)$, $O(nm)$, $\Theta(n^3)$.`],
    [r`Come si vede un ciclo negativo con Floyd-Warshall?`, r`Un valore negativo sulla diagonale della matrice finale.`],
  ],
}
