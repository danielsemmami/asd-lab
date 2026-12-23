import { def, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l11: Lesson = {
  n: 11,
  intro: r`Prendi un foglio, disegna dei puntini e collegane qualcuno con una linea. Hai appena disegnato un grafo. Può essere una mappa di città e strade, un gruppo di amici, le pagine del web con i loro link. Prima di andarci in giro conviene imparare a descriverlo e scegliere come tenerlo in memoria.`,
  sections: [
    {
      title: 'Vertici e archi',
      blocks: [
        def('Grafo', r`Una coppia $G = (V, E)$, dove $V$ sono i **vertici** ed $E$ gli **archi**. Si scrive $n = |V|$ e $m = |E|$.
- Se è **orientato** gli archi sono coppie ordinate $(u, v)$, da $u$ a $v$.
- Se è **non orientato** gli archi sono coppie non ordinate $\{u, v\}$, senza cappi.
- Se è **pesato** ogni arco ha un peso $w(u, v)$.`),
        p(r`$v$ è **adiacente** a $u$ se da $u$ si può raggiungere $v$ con un arco. In un grafo non orientato la relazione è simmetrica. Il **grado** di un vertice è il numero di archi che lo toccano. In un grafo orientato si distinguono grado **entrante** e **uscente**.`),
        thm('Somma dei gradi', r`In un grafo non orientato $\displaystyle\sum_{v \in V} \delta(v) = 2m$.`, [
          r`Ogni arco $\{u, v\}$ conta $1$ nel grado di $u$ e $1$ in quello di $v$, quindi $2$ nella somma.`,
        ]),
        p(r`Quanti archi ci possono essere? In un grafo non orientato al più $\frac{n(n-1)}{2}$, in uno orientato senza cappi al più $n(n-1)$. Un grafo è **denso** se $m = \Theta(n^2)$, **sparso** se $m = O(n)$.`),
        q(r`Un grafo non orientato ha 6 vertici, tutti di grado 3. Quanti archi ha?`, ['18', '9', '6', '15'], 1, r`$6 \cdot 3 = 18 = 2m$, quindi $m = 9$. Per la stessa ragione i vertici di grado dispari sono sempre in numero **pari**.`),
      ],
    },
    {
      title: 'Cammini e connessione',
      blocks: [
        def('Cammino', r`Una sequenza $\langle w_0, w_1, \dots, w_k \rangle$ in cui ogni vertice è adiacente al precedente. La **lunghezza** è il numero di archi, $k$. È **semplice** se i vertici sono tutti distinti. Un **ciclo** torna al vertice di partenza.`),
        p(r`- Un grafo non orientato è **connesso** se esiste un cammino tra ogni coppia di vertici.
- Un grafo orientato è **fortemente connesso** se per ogni coppia esiste un cammino in **tutti e due** i versi.
- È **debolmente connesso** se non lo è fortemente, ma lo diventa ignorando la direzione degli archi.`),
        p(r`Un **albero** è un grafo connesso e senza cicli. Con $n$ vertici ha $n - 1$ archi. Se ne togli uno si spezza, se ne aggiungi uno si forma un ciclo.`),
        trap(r`La lunghezza si misura in **archi**, non in vertici. $\langle A, B, C, E\rangle$ ha lunghezza 3.`),
        q(r`Un grafo orientato con archi $A \to B$, $B \to C$, $C \to A$, $C \to D$. È fortemente connesso?`, [r`Sì`, r`No, da $D$ non si torna indietro`, r`No, manca $A \to C$`], 1, r`$A$, $B$, $C$ formano un ciclo e si raggiungono a vicenda, ma $D$ non ha archi uscenti. È debolmente connesso.`),
      ],
    },
    {
      title: 'Tenere un grafo in memoria',
      blocks: [
        p(r`La **matrice di adiacenza** è una tabella $n \times n$ con $M[u, v] = 1$ se l’arco c’è, il peso se il grafo è pesato. Se il grafo non è orientato la matrice è simmetrica.

Le **liste di adiacenza** tengono, per ogni vertice, la lista dei suoi vicini. In un grafo non orientato ogni arco compare **due volte**, una per estremo.`),
        w('rappresentazioni'),
        f(r`\text{matrice: } \ink{a}{\Theta(n^2)} \qquad\qquad \text{liste: } \ink{b}{\Theta(n + m)}`, [
          ['a', r`\Theta(n^2)`, r`Occupa lo stesso spazio qualunque sia il numero di archi.`],
          ['b', r`\Theta(n + m)`, r`Una testa di lista per vertice, un nodo (o due) per arco.`],
        ]),
        p(r`| Operazione | Matrice | Liste |
|---|---|---|
| $(u, v) \in E$? | $O(1)$ | $O(\delta(u))$ |
| Scorrere i vicini di $u$ | $\Theta(n)$ | $\Theta(\delta(u))$ |
| Scorrere tutti gli archi | $\Theta(n^2)$ | $\Theta(n + m)$ |
| Aggiungere un arco | $O(1)$ | $O(1)$ |
| Togliere un arco | $O(1)$ | $O(\delta(u))$ |`),
        ex('Perché le visite si fanno con le liste', r`Un algoritmo che per ogni vertice guarda tutti i suoi vicini.`, [
          [r`\text{liste:}\quad \sum_{u \in V} \big(1 + \delta(u)\big) = n + 2m = \Theta(n + m)`],
          [r`\text{matrice:}\quad \sum_{u \in V} n = \Theta(n^2)`, r`Per trovare i vicini bisogna leggere tutta la riga.`],
        ], r`Se il grafo è denso le due cose coincidono. Se è sparso, le liste sono molto più veloci.`),
        q(r`Una rete sociale con un milione di utenti e in media 200 amici a testa. Come la rappresenti?`, [r`Matrice, l’accesso è $O(1)$`, r`Liste di adiacenza`, r`È indifferente`], 1, r`La matrice avrebbe $10^{12}$ celle, quasi tutte zero. Le liste hanno circa $2 \cdot 10^8$ nodi, cinquemila volte meno.`),
      ],
    },
  ],
  cards: [
    [r`Quanto vale la somma dei gradi in un grafo non orientato?`, r`$2m$, perché ogni arco conta per i suoi due estremi.`],
    [r`Numero massimo di archi, grafo non orientato con $n$ vertici`, r`$\dfrac{n(n-1)}{2}$. Se orientato, $n(n-1)$.`],
    [r`Spazio di matrice e liste di adiacenza`, r`Matrice $\Theta(n^2)$, liste $\Theta(n + m)$.`],
    [r`Costo di sapere se $(u,v)$ è un arco`, r`Matrice $O(1)$, liste $O(\delta(u))$.`],
    [r`Fortemente connesso vuol dire…`, r`Per ogni coppia $u, v$ esiste un cammino orientato da $u$ a $v$ **e** uno da $v$ a $u$.`],
    [r`Quanti archi ha un albero con $n$ vertici?`, r`$n - 1$. È connesso e senza cicli.`],
    [r`Grafo denso e grafo sparso`, r`È denso se $m = \Theta(n^2)$, sparso se $m = O(n)$.`],
  ],
}
