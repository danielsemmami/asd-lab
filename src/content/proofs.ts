import { LESSONS } from './lessons'

/*
  Dimostrazioni a pezzi: i passi vengono dalle lezioni, qui ci sono solo i
  passi falsi (con il motivo) e i gruppi di passi che si possono scambiare.
*/
export interface Proof {
  id: string
  ch: number
  title: string
  t: string // enunciato
  steps: string[]
  free: number[][] // gruppi di passi consecutivi in ordine libero
  fakes: [string, string][] // [passo falso, perché è falso]
}

interface Spec {
  ch: number
  name: string
  title?: string
  t?: string
  take?: [number, number]
  free?: number[][]
  fakes: [string, string][]
}
const r = String.raw

const SPECS: Spec[] = [
  { ch: 1, name: 'Θ è la somma di O e Ω', fakes: [[r`Con $n_0 = \min(n_0', n_0'')$ valgono tutte e due le disuguaglianze insieme.`, r`Serve il **massimo**. Sotto al più grande dei due valori una delle disuguaglianze può ancora fallire.`]] },
  {
    ch: 2,
    name: 'Master Theorem, versione semplificata',
    title: 'Master Theorem',
    free: [[2, 3, 4]],
    fakes: [
      [r`Al livello $i$ ci sono $b^i$ nodi, ognuno con input $n/a^i$.`, r`$a$ è il numero di chiamate e $b$ quanto si riduce l’input, quindi sono $a^i$ nodi di dimensione $n/b^i$.`],
      [r`Se $\alpha > \beta$ allora $\rho < 1$, quindi vince la radice.`, r`$\rho = b^{\alpha - \beta}$, e con $\alpha > \beta$ la ragione è maggiore di $1$ e il costo cresce verso le foglie.`],
    ],
  },
  {
    ch: 3,
    name: 'Limite inferiore',
    title: 'Limite inferiore degli ordinamenti per confronto',
    fakes: [
      [r`Un albero binario di altezza $h$ ha al più $h^2$ foglie, quindi $h \ge \sqrt{n!}$.`, r`A ogni livello i nodi al più raddoppiano, quindi le foglie sono al più $2^h$.`],
      [r`Il cammino più corto dalla radice a una foglia è il numero di confronti nel caso pessimo.`, r`Il più corto è il caso ottimo. Il caso pessimo è il cammino più **lungo**, cioè l’altezza.`],
    ],
  },
  { ch: 4, name: 'Push su array dinamico', fakes: [[r`Il raddoppio avviene a ogni push, quindi le copie sono $1 + 2 + \dots + n = \Theta(n^2)$.`, r`Si raddoppia solo quando l’array è pieno, cioè alle potenze di $2$. È il motivo per cui conviene raddoppiare e non aggiungere una cella.`]] },
  { ch: 6, name: 'Nodi di un albero di Fibonacci', fakes: [[r`Nel **passo** $T_h$ ha due sottoalberi di altezza $h-1$, quindi $n_h = 1 + 2n_{h-1}$.`, r`Quello è l’albero perfetto, che ha più nodi. Il più sbilanciato ha un figlio alto $h-1$ e uno alto $h-2$.`]] },
  { ch: 6, name: 'Le rotazioni conservano l’ordine', fakes: [[r`Dopo, $T_2$ resta figlio di $v$, che così ha tre figli.`, r`$v$ prende $u$ come figlio destro, e $T_2$ passa a $u$, a sinistra. L’albero resta binario.`]] },
  { ch: 6, name: 'Un inserimento, una correzione', fakes: [[r`La rotazione lascia il sottoalbero più basso di quanto era prima dell’inserimento, quindi bisogna continuare a risalire.`, r`Questo può succedere con la **cancellazione**. Con l’inserimento l’altezza torna quella di prima.`]] },
  { ch: 7, name: 'Ricerca con concatenamento', free: [[1, 2]], fakes: [[r`Con hashing uniforme ogni slot contiene **al più** $\alpha$ chiavi.`, r`$\alpha$ è la lunghezza **media**. Nel caso pessimo tutte le chiavi finiscono nello stesso slot.`]] },
  { ch: 8, name: 'Altezza di un d-heap', fakes: [[r`Un d-heap è un albero perfetto, quindi $n = \dfrac{d^{h+1} - 1}{d - 1}$.`, r`L’ultimo livello può essere incompleto. Si sa solo che $n$ è **maggiore** dei nodi fino al livello $h-1$.`]] },
  {
    ch: 9,
    name: 'Il rango è logaritmico',
    free: [[2, 3]],
    fakes: [
      [r`Dopo ogni union il rango della radice aumenta di $1$.`, r`Aumenta solo quando i due ranghi sono uguali.`],
      [r`Se $\text{rank}(x) = \text{rank}(y)$ allora $|A| = |B|$.`, r`Due alberi dello stesso rango possono avere un numero di nodi diverso. Basta che ne abbiano **almeno** $2^{\text{rank}}$ ciascuno.`],
    ],
  },
  { ch: 10, name: 'Shortest Job First', free: [[2, 3]], fakes: [[r`Anche i job in $z$ aspettano $t_A - t_B$ in meno, perché ora hanno davanti meno lavoro.`, r`Davanti a $z$ ci sono gli stessi job di prima, solo in un altro ordine, e la somma non cambia.`]] },
  { ch: 10, name: 'Scelta greedy', title: 'La scelta greedy di Huffman', fakes: [[r`Poiché $x$ è il meno frequente, in **ogni** albero ottimo sta a profondità massima.`, r`Con frequenze uguali ci sono alberi ottimi in cui non è vero. Si dimostra che **ne esiste uno** fatto così.`]] },
  { ch: 12, name: 'Distanze nella BFS', fakes: [[r`Se si trova una strada più corta verso un vertice già marcato, la sua distanza si aggiorna.`, r`Questo è il rilassamento, che serve a Dijkstra. Nella BFS la prima distanza è già quella minima.`]] },
  { ch: 12, name: 'Parentesi', title: 'Teorema delle parentesi', fakes: [[r`Se c’è un arco tra $u$ e $v$, i due intervalli sono sempre uno dentro l’altro.`, r`Non se l’arco è di attraversamento. In quel caso $v$ era già finito e gli intervalli sono disgiunti.`]] },
  { ch: 12, name: 'Cicli', title: 'Cicli e archi all’indietro', fakes: [[r`Se la DFS trova un arco verso un vertice **nero**, quell’arco chiude un ciclo.`, r`Un vertice nero è già finito, e da lì non si torna indietro. L’arco è in avanti o di attraversamento.`]] },
  {
    ch: 13,
    name: 'Correttezza di taglio e ciclo',
    title: 'La regola del taglio',
    t: r`Se esiste un MST $T^*$ che contiene tutti gli archi blu e nessun rosso, ne esiste uno anche dopo aver applicato la **regola del taglio**.`,
    take: [1, 4],
    fakes: [
      [r`$w(f) \le w(e)$, perché $f$ stava già nell’albero ottimo.`, r`È il contrario, $e$ è l’arco più leggero che attraversa il taglio, quindi $w(e) \le w(f)$.`],
      [r`Da $T^* \cup \{e\}$ si toglie l’arco blu più pesante del ciclo.`, r`Un arco blu non si toglie mai, perché l’invariante li vuole tutti dentro. Si toglie $f$, che attraversa il taglio e non è colorato.`],
    ],
  },
  { ch: 14, name: 'Cammini minimi semplici', fakes: [[r`Un cammino con un ciclo può costare meno, quindi vanno considerati anche i cammini infiniti.`, r`Costerebbe meno solo con un ciclo negativo, e per ipotesi non ce ne sono.`]] },
  { ch: 14, name: 'Correttezza di Bellman-Ford', fakes: [[r`Dopo $k$ iterazioni $D[v]$ è **esattamente** il costo minimo con $k$ archi, mai di meno.`, r`Può essere già più basso, perché un arco può usare un valore aggiornato nella stessa iterazione. Per questo l’enunciato dice “al più”.`]] },
  { ch: 14, name: 'Dijkstra', title: 'Il lemma di Dijkstra', fakes: [[r`Il tratto $\pi_{yv}$ può avere costo negativo, quindi il cammino può costare meno di $d_{sx} + w(x, y)$.`, r`Per ipotesi i pesi non sono negativi. È proprio il punto in cui la dimostrazione usa quell’ipotesi.`]] },
  { ch: 14, name: 'Ricorrenza di Floyd-Warshall', free: [[1, 2]], fakes: [[r`Se $k$ compare in $\pi$ più di una volta, si sommano tutti i tratti, $D^{k-1}_{xk} + D^{k-1}_{kk} + D^{k-1}_{ky}$.`, r`Senza cicli negativi il cammino minimo si può prendere semplice, quindi $k$ compare al più una volta.`]] },
]

export const PROOFS: Proof[] = SPECS.map((s) => {
  const b = LESSONS[s.ch].sections.flatMap((x) => x.blocks).find((x) => x.k === 'thm' && x.name === s.name)
  if (!b || b.k !== 'thm' || !b.proof) throw new Error(`Dimostrazione non trovata: ${s.ch} ${s.name}`)
  const title = s.title ?? s.name
  return {
    id: `${s.ch}-${title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    ch: s.ch,
    title,
    t: s.t ?? b.t,
    steps: s.take ? b.proof.slice(...s.take) : b.proof,
    free: s.free ?? [],
    fakes: s.fakes,
  }
})
export const proofById = Object.fromEntries(PROOFS.map((x) => [x.id, x])) as Record<string, Proof>

/** Quali passi possono venire dopo quelli già messi. */
export function nextSteps(p: Proof, placed: number[]): number[] {
  const i = placed.length
  if (i >= p.steps.length) return []
  const g = p.free.find((x) => x.includes(i))
  if (!g) return [i]
  return g.filter((x) => !placed.includes(x))
}
