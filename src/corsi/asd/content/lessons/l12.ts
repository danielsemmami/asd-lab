import { algo, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l12: Lesson = {
  n: 12,
  intro: r`Sei in una città che non conosci e vuoi vederla tutta. Puoi girare prima le vie vicine e poi allargarti piano, come le onde di un sasso nello stagno, e questa è la BFS. Oppure puoi prendere una strada, seguirla fino in fondo e poi tornare indietro, e questa è la DFS. La prima ti dice anche quanto sono lontani i posti, la seconda ti fa scoprire, per esempio, se c’è un ciclo.`,
  sections: [
    {
      title: 'BFS, la visita in ampiezza',
      blocks: [
        p(r`Si parte da una sorgente $s$ e si visitano prima tutti i vertici a distanza $1$, poi quelli a distanza $2$, e così via. Per farlo serve una **coda**, perché i vertici scoperti prima vengono espansi prima.

Ogni vertice è **inesplorato**, poi **aperto** quando viene scoperto ed entra in coda, infine **chiuso** quando tutti i suoi vicini sono stati guardati. La coda è la **frontiera** tra il visto e il non visto.`),
        w('strati'),
        p(r`Quando si scopre $v$ dal vertice $u$ si scrive ~v.parent = u~ e ~v.dist = u.dist + 1~. I puntatori ai padri formano l’**albero BFS**, radicato in $s$, che contiene tutti e soli i vertici raggiungibili.`),
        thm('Distanze nella BFS', r`Alla fine, per ogni vertice raggiungibile, $v.\text{dist}$ è la **lunghezza minima**, in numero di archi, di un cammino da $s$ a $v$.`, [
          r`In coda ci sono sempre vertici di al più due distanze consecutive, $k$ e $k + 1$, in quest’ordine, perché chi entra ha distanza uno in più di chi esce.`,
          r`Quindi i vertici escono dalla coda in ordine di distanza non decrescente. Per induzione, quando si espandono tutti quelli a distanza $k$ si scoprono esattamente quelli a distanza minima $k + 1$.`,
          r`Un vertice si marca appena scoperto, quindi la prima distanza assegnata è quella definitiva, ed è la minima.`,
        ]),
        f(r`O(\ink{a}{n} + \ink{b}{m})`, [
          ['a', 'n', r`Ogni vertice entra ed esce dalla coda al più una volta.`],
          ['b', 'm', r`Ogni lista di adiacenza si scorre una volta sola.`],
        ]),
        trap(r`Si marca il vertice quando **entra** in coda, non quando esce. Altrimenti due vicini diversi lo accodano due volte.`),
        algo('bfs'),
      ],
    },
    {
      title: 'DFS, la visita in profondità',
      blocks: [
        p(r`Da un vertice si passa subito al primo vicino non visitato, e da lì ancora avanti. Quando non ce ne sono più si torna indietro. La DFS riparte da ogni vertice rimasto, quindi copre **tutto** il grafo e produce una **foresta**.

I colori segnano lo stato. Un vertice **bianco** non è mai stato visto, uno **grigio** è aperto (la chiamata è in corso), uno **nero** è finito. Un orologio globale segna per ogni vertice il tempo di scoperta ~dt~ e quello di fine ~ft~.`),
        w('parentesi'),
        thm('Parentesi', r`Per ogni coppia di vertici $u, v$, gli intervalli $[u.dt, u.ft]$ e $[v.dt, v.ft]$ o sono **disgiunti**, o uno è **contenuto** nell’altro. Il secondo caso succede se e solo se uno è discendente dell’altro nella foresta DF.`, [
          r`Supponi $u.dt < v.dt$. Se $v$ viene scoperto mentre $u$ è ancora grigio, cioè $v.dt < u.ft$, la chiamata su $v$ è annidata in quella su $u$ e deve finire prima, quindi $v.ft < u.ft$. L’intervallo è contenuto e $v$ è discendente di $u$.`,
          r`Altrimenti $v$ viene scoperto dopo che $u$ è finito. Allora $u.ft < v.dt$, gli intervalli sono disgiunti e nessuno dei due discende dall’altro.`,
          r`Sovrapporsi a metà è impossibile, come per due parentesi, e infatti ~( [ ) ]~ non è una scrittura valida.`,
        ]),
        q(r`$u$ ha intervallo $[3, 10]$ e $v$ ha $[5, 6]$. Che cosa sai?`, [r`$v$ è discendente di $u$`, r`$u$ è discendente di $v$`, r`Sono in alberi diversi`, r`È impossibile`], 0, r`$[5, 6] \subset [3, 10]$, quindi $v$ è stato aperto e chiuso mentre $u$ era ancora aperto.`),
        algo('dfs'),
      ],
    },
    {
      title: 'Che cosa dicono gli archi',
      blocks: [
        p(r`Fissata una DFS su un grafo **orientato**, ogni arco $(u, v)$ che non sta nella foresta è di un tipo solo, e lo riconosci dai tempi.

| Arco $(u, v)$ | Condizione | $v$ rispetto a $u$ |
|---|---|---|
| all’indietro | $v.dt < u.dt$ e $u.ft < v.ft$ | antenato |
| in avanti | $u.dt < v.dt$ e $v.ft < u.ft$ | discendente |
| di attraversamento | $v.ft < u.dt$ | né l’uno né l’altro |

Il quarto caso, $u.ft < v.dt$, non può succedere, perché $u$ non si chiude finché ha un vicino bianco.`),
        thm('Cicli', r`Un grafo orientato contiene un ciclo se e solo se la DFS trova un arco **all’indietro**, cioè un arco verso un vertice grigio.`, [
          r`Se c’è un arco all’indietro $(u, v)$, $v$ è un antenato di $u$. Il cammino dell’albero da $v$ a $u$ più quell’arco è un ciclo.`,
          r`Viceversa, prendi un ciclo e chiama $v$ il suo primo vertice scoperto. In quel momento gli altri vertici del ciclo sono bianchi, quindi verranno tutti visitati prima che $v$ si chiuda.`,
          r`Tra loro c’è il predecessore $u$ di $v$ nel ciclo. Quando si esamina $(u, v)$, $v$ è ancora grigio, quindi è un arco all’indietro.`,
        ]),
        trap(r`In un grafo **non orientato** l’arco verso il padre non è un ciclo, è lo stesso arco da cui sei arrivato. Va escluso dal controllo.`),
      ],
    },
    {
      title: 'Componenti connesse',
      blocks: [
        p(r`**Grafo non orientato.** Una visita da $x$ raggiunge tutta e sola la sua componente. Si riparte da ogni vertice non ancora etichettato, con un’etichetta nuova. Costa $\Theta(n + m)$ in tutto, perché ogni vertice e ogni arco si guardano una volta sola.

**Grafo orientato.** Due vertici sono **fortemente connessi** se si raggiungono a vicenda. È una relazione di equivalenza, e le sue classi sono le componenti fortemente connesse.`),
        f(r`\text{SCC}(x) = \ink{a}{D(x)} \cap \ink{b}{A(x)}`, [
          ['a', 'D(x)', r`I discendenti, cioè chi raggiungi partendo da $x$. Serve una visita su $G$.`],
          ['b', 'A(x)', r`Gli antenati, cioè chi raggiunge $x$. Serve una visita da $x$ sul grafo **trasposto** $G^T$, con gli archi girati.`],
        ]),
        ex('Quanto costa', r`Con questo metodo, partendo da un vertice per volta.`, [
          [r`O(n + m)`, r`Per la componente di un vertice servono due visite più la costruzione di $G^T$.`],
          [r`O\big(n\,(n + m)\big)`, r`Per tutte, nel caso pessimo in cui ogni componente ha un solo vertice.`],
        ], r`Esistono algoritmi più raffinati, come quello di Tarjan, che le trovano tutte in $O(n + m)$.`),
        q(r`In un grafo orientato **senza cicli**, quante componenti fortemente connesse ci sono?`, ['1', r`$n$`, r`Dipende dagli archi`, '0'], 1, r`Se due vertici si raggiungessero a vicenda ci sarebbe un ciclo. Quindi ogni vertice sta da solo.`),
        algo('cc'),
      ],
    },
    {
      title: 'Quale visita usare',
      blocks: [
        p(r`| | BFS | DFS |
|---|---|---|
| Struttura | coda | pila, o ricorsione |
| Restituisce | albero da $s$ | foresta su tutto il grafo |
| Serve per | distanze in archi, cammini minimi non pesati | cicli, tempi, tipi di arco |
| Costo con liste | $O(n + m)$ | $\Theta(n + m)$ |
| Costo con matrice | $O(n^2)$ | $\Theta(n^2)$ |

Per le componenti connesse vanno bene tutte e due.`),
      ],
    },
  ],
  cards: [
    [r`Quale struttura dati usa la BFS? E la DFS?`, r`BFS una coda. DFS una pila, di solito quella della ricorsione.`],
    [r`Che cosa calcola $v.\text{dist}$ nella BFS?`, r`Il minimo numero di archi di un cammino da $s$ a $v$.`],
    [r`Teorema delle parentesi`, r`Gli intervalli $[dt, ft]$ di due vertici sono disgiunti o uno contiene l’altro. Contenuto vuol dire discendente.`],
    [r`Come riconosci un arco all’indietro dai tempi?`, r`$(u,v)$ con $v.dt < u.dt$ e $u.ft < v.ft$, cioè $v$ è un antenato di $u$.`],
    [r`Come si trova un ciclo in un grafo orientato?`, r`Con una DFS. C’è un ciclo se e solo se si incontra un arco verso un vertice grigio.`],
    [r`$\text{SCC}(x)$ con due visite`, r`$D(x) \cap A(x)$, con una visita da $x$ su $G$ e su $G^T$.`],
    [r`Costo di BFS e DFS con le due rappresentazioni`, r`Con le liste $\Theta(n + m)$, con la matrice $\Theta(n^2)$.`],
    [r`Quando si marca un vertice nella BFS?`, r`Quando entra in coda, così non ci entra due volte.`],
  ],
}
