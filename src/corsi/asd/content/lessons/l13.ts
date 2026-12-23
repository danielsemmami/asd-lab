import { algo, def, ex, f, lemma, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l13: Lesson = {
  n: 13,
  intro: r`Devi portare la corrente a tutte le case di un paese e vuoi usare meno cavo possibile. È il problema dell’albero ricoprente minimo. Basta scegliere ogni volta il collegamento più conveniente, con un po’ di attenzione, e alla fine la soluzione è la migliore che esista. In questo capitolo vedi come si fa e perché non si sbaglia.`,
  sections: [
    {
      title: 'Il problema',
      blocks: [
        def('Minimum Spanning Tree', r`Dato un grafo connesso, non orientato e pesato, un **albero di copertura** tocca tutti i vertici usando solo archi del grafo. Un MST è un albero di copertura di peso totale minimo.`),
        f(r`w(T) = \sum_{\{u, v\} \in \ink{a}{T}} \ink{b}{w(u, v)}`, [
          ['a', 'T', r`$n - 1$ archi, abbastanza per collegare tutto e non uno di troppo.`],
          ['b', 'w(u,v)', r`Il peso di ogni arco scelto.`],
        ]),
        p(r`Se ci fosse un ciclo si potrebbe togliere un arco e restare connessi spendendo meno (o uguale). Per questo la soluzione è un albero.

L’MST può non essere unico. Se però i pesi sono **tutti distinti**, è unico.`),
        trap(r`Un MST **non** è un albero di cammini minimi. Minimizza il peso totale dell’albero, non la distanza tra due vertici. Il cammino tra $u$ e $v$ dentro l’MST può essere più lungo del minimo.`),
      ],
    },
    {
      title: 'Due regole, blu e rosso',
      blocks: [
        def('Taglio', r`Una divisione dei vertici in due gruppi, $(S, V \setminus S)$. Un arco lo **attraversa** se ha un estremo per parte. È **leggero** se ha peso minimo tra quelli che attraversano. Un taglio **rispetta** un insieme di archi se nessuno di loro lo attraversa.`),
        p(r`**Regola del taglio.** Scegli un taglio non attraversato da archi blu. Tra gli archi non colorati che lo attraversano, colora di **blu** uno di peso minimo.

**Regola del ciclo.** Scegli un ciclo semplice senza archi rossi. Tra i suoi archi non colorati, colora di **rosso** uno di peso massimo.

Quando tutti gli archi sono colorati, i blu sono un MST. L’ordine in cui applichi le regole è libero.`),
        w('regole'),
      ],
    },
    {
      title: 'Perché le regole non sbagliano',
      blocks: [
        thm('Correttezza di taglio e ciclo', r`Dopo ogni applicazione vale questo invariante. Esiste un MST $T^*$ che contiene **tutti gli archi blu e nessun arco rosso**.`, [
          r`All’inizio nessun arco è colorato e l’invariante vale per qualunque MST.`,
          r`**Taglio.** Sia $e$ l’arco scelto. Se $e \in T^*$ è già tutto a posto. Altrimenti $T^* \cup \{e\}$ contiene un ciclo, che attraversa il taglio un numero pari di volte, quindi c’è un altro arco $f \in T^*$ che lo attraversa.`,
          r`$f$ non è blu, perché il taglio rispetta i blu, e non è rosso, perché sta in $T^*$. Quindi era tra i candidati, e siccome si è scelto il più leggero $w(e) \le w(f)$.`,
          r`Togli $f$ e metti $e$. Allora $T' = (T^* \setminus \{f\}) \cup \{e\}$ è ancora un albero di copertura e $w(T') \le w(T^*)$. È un MST, contiene $e$, e l’invariante vale con $T'$.`,
          r`**Ciclo.** Sia $e$ l’arco scelto. Se $e \notin T^*$ è a posto. Altrimenti togliere $e$ da $T^*$ lo spezza in due parti, e il ciclo deve riattraversare quel taglio con un altro arco $f \notin T^*$.`,
          r`$f$ non è blu, perché non sta in $T^*$, e non è rosso, perché il ciclo non ha rossi. Era un candidato, quindi $w(f) \le w(e)$. Scambiando $e$ con $f$ si ottiene un MST che non contiene $e$.`,
        ]),
        p(r`È un argomento di scambio, lo stesso schema visto per SJF e Huffman. Se devi ricordarne uno solo, ricorda questo. **Aggiungi l’arco, si forma un ciclo, togli un arco che attraversa lo stesso taglio.**`),
        q(r`L’arco più leggero di tutto il grafo (pesi distinti) sta nell’MST?`, [r`Sempre`, r`Solo se non forma cicli`, r`Dipende dal grafo`], 0, r`Prendi il taglio che separa uno dei suoi estremi da tutti gli altri vertici. L’arco lo attraversa ed è il più leggero in assoluto, quindi lo è anche tra quelli del taglio.`),
      ],
    },
    {
      title: 'Kruskal',
      blocks: [
        p(r`Ordina gli archi per peso crescente. Per ognuno, se collega due componenti **diverse** aggiungilo, altrimenti chiuderebbe un ciclo e lo scarti. Le componenti le gestisce una Union-Find.

È sempre una delle due regole. Se gli estremi sono in componenti diverse è la regola del taglio, se sono nella stessa è la regola del ciclo.`),
        ex('Il costo', r`Con Union-Find ed euristica sul rango, $G$ connesso.`, [
          [r`\ink{a}{O(m \log m)}`, r`Ordinare gli archi.`],
          [r`\ink{b}{2m \cdot O(\log n)} + \ink{c}{(n-1) \cdot O(1)}`, r`Due ~find~ per arco, $n - 1$ ~union~.`],
          [r`\log m \le \log n^2 = 2 \log n`, r`Perché $m \le n^2$, quindi i due logaritmi sono dello stesso ordine.`],
          [r`T(n, m) = O(m \log n)`],
        ]),
        algo('kruskal'),
      ],
    },
    {
      title: 'Prim',
      blocks: [
        p(r`Un solo albero che cresce da un vertice $s$. A ogni passo entra il vertice fuori dall’albero collegato con l’arco più leggero. È sempre la regola del taglio, con il taglio tra chi è dentro e chi è fuori.

Una **coda di priorità** tiene i vertici fuori dall’albero, e la chiave di $v$ è il peso dell’arco più leggero che lo collega all’albero. Quando entra $u$, per ogni vicino $v$ ancora fuori si controlla se $w(u, v)$ è meglio della chiave attuale.`),
        lemma('Chiamate alla coda', r`In tutta l’esecuzione ci sono al più $n$ ~insert~, $n$ ~deleteMin~ e $m$ ~decreaseKey~.`, [
          r`Un vertice entra in coda solo quando la sua chiave è $\infty$, e subito dopo non lo è più. Quando esce viene marcato e non rientra. Quindi un inserimento e un’estrazione per vertice.`,
          r`Ogni arco $\{u, v\}$ si guarda da entrambi gli estremi, ma quando si estrae il secondo il primo è già marcato. Quindi ogni arco causa al più una ~decreaseKey~.`,
        ]),
        p(r`Con uno heap ogni operazione costa $O(\log n)$, in totale $O((n + m)\log n) = O(m \log n)$, perché in un grafo connesso $m \ge n - 1$.`),
        trap(r`In Prim la chiave di $v$ è il peso di **un arco**, $w(u, v)$. In Dijkstra è la lunghezza di **tutto il cammino**, $D[u] + w(u, v)$. Il codice è quasi identico, e scambiarli è l’errore più comune.`),
        q(r`In che cosa differiscono le soluzioni parziali di Kruskal e Prim?`, [r`Kruskal ha una foresta, Prim un solo albero`, r`Prim può scartare archi già presi`, r`Kruskal parte da un vertice`, r`Non differiscono`], 0, r`Kruskal prende archi sparsi nel grafo, quindi a metà strada ha più alberi. Prim allarga sempre lo stesso.`),
        algo('prim'),
      ],
    },
  ],
  cards: [
    [r`Quanti archi ha un MST di un grafo connesso con $n$ vertici?`, r`$n - 1$.`],
    [r`Regola del taglio`, r`Dato un taglio non attraversato da archi blu, l’arco non colorato più leggero che lo attraversa diventa blu.`],
    [r`Regola del ciclo`, r`Dato un ciclo senza archi rossi, il suo arco non colorato più pesante diventa rosso.`],
    [r`Quando l’MST è unico?`, r`Di sicuro quando i pesi sono tutti distinti.`],
    [r`Che struttura dati usa Kruskal, e quanto costa?`, r`Union-Find, $O(m \log n)$, dominato dall’ordinamento degli archi.`],
    [r`Che struttura dati usa Prim, e quanto costa?`, r`Coda di priorità, $O(m \log n)$ con uno heap.`],
    [r`La chiave di $v$ in Prim e in Dijkstra`, r`In Prim è $w(u, v)$, il peso di un arco. In Dijkstra è $D[u] + w(u, v)$, la lunghezza del cammino.`],
    [r`L’idea della dimostrazione della regola del taglio`, r`Aggiungi l’arco $e$ all’MST, si forma un ciclo, togli un altro arco $f$ del ciclo che attraversa il taglio. Dato che $w(e) \le w(f)$, è ancora un MST.`],
  ],
}
