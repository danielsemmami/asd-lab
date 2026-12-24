import { distinctInts } from '../../../lib/rng'
import type { Rng } from '../../../lib/types'
import type { Famiglia, Svolgimento } from '../../../scritto/tipi'
import { elenco, mescola, progetto, q, riempi } from './comune'

const p0 = { punti: 0 }
const ordina = (a: number[]) => [...a].sort((x, y) => x - y)
const COSTI = ['n', 'n log log n', 'n log n', 'n√n', 'n²', 'n² log n', 'n³']

/** Gli ordini di grandezza che può avere un parametro, con quello che se ne ricava. */
interface Caso {
  nome: string // in TeX
  v: string // il costo, fra quelli di COSTI
  vince: string
  perche: string
}
function confronto(r: Rng, x: { titolo: string; testo: string; codice?: string[]; prima: import('../../../scritto/tipi').Passo[]; casi: Caso[]; nomeCosto: string; chi: string[]; aiuto: string; racconto: string }): Svolgimento {
  const casi = x.casi
  return {
    titolo: x.titolo,
    testo: x.testo,
    codice: x.codice,
    passi: [
      ...x.prima,
      { k: 'celle', t: `Semplifica il costo ${x.nomeCosto} in ogni caso. Scegli il $\\Theta$, o l’$O$, più preciso.`, angolo: 'caso', righe: casi.map((c) => ({ nome: `$${c.nome}$`, ok: [c.v] })), opz: COSTI, punti: 3, aiuto: x.aiuto, perche: casi.map((c) => c.perche).join(' ') },
      { k: 'celle', t: 'Quindi quale conviene?', angolo: 'caso', righe: casi.map((c) => ({ nome: `$${c.nome}$`, ok: [c.vince] })), opz: r.shuffle(x.chi), punti: 2, perche: 'Si confrontano i costi appena trovati con $\\Theta(n \\log n)$, che è quello di MergeSort in ogni caso.' },
    ],
    soluzione: `${x.racconto}\n\n${casi.map((c) => `- Con $${c.nome}$. ${c.perche} ${c.vince === 'equivalenti' ? 'I due algoritmi sono equivalenti.' : `Conviene ${c.vince}.`}`).join('\n')}`,
  }
}

const esercizi: ((r: Rng) => Svolgimento)[] = [
  // counting sort contro merge sort
  (r) => {
    const tutti: Caso[] = [
      { nome: 'k = O(1)', v: 'n', vince: 'CountingSort', perche: '$n + O(1)$ è $\\Theta(n)$.' },
      { nome: 'k = \\Theta(\\log n)', v: 'n', vince: 'CountingSort', perche: '$n + \\log n$ è $\\Theta(n)$, perché il logaritmo cresce meno.' },
      { nome: 'k = \\Theta(n)', v: 'n', vince: 'CountingSort', perche: '$n + n = 2n$ è $\\Theta(n)$.' },
      { nome: 'k = \\Theta(n \\log n)', v: 'n log n', vince: 'equivalenti', perche: '$n + n \\log n$ è $\\Theta(n \\log n)$, come MergeSort.' },
      { nome: 'k = \\Theta(n^2)', v: 'n²', vince: 'MergeSort', perche: '$n + n^2$ è $\\Theta(n^2)$, peggio di $n \\log n$.' },
    ]
    const casi = [...r.sample(tutti.slice(0, 3), 1), tutti[3], tutti[4]]
    return confronto(r, {
      titolo: 'Ordinare interi in un intervallo',
      testo: `Un array $A$ contiene $n$ interi compresi fra 1 e $k$. Indica il costo pessimo di InsertionSort, MergeSort e CountingSort su $A$. Poi scegli l’algoritmo più efficiente nei casi ${casi.map((c) => `$${c.nome}$`).join(', ')}.`,
      prima: [
        { k: 'scelta', t: 'Quale dei tre algoritmi ha un costo che dipende da $k$?', ...mescola(r, ['Solo CountingSort, che costa $\\Theta(n + k)$', 'Tutti e tre', 'Solo InsertionSort, che costa $\\Theta(n \\cdot k)$', 'Nessuno']), punti: 1.5, perche: 'InsertionSort e MergeSort confrontano gli elementi, e quanto sono grandi non conta. Costano $\\Theta(n^2)$ e $\\Theta(n \\log n)$ nel caso pessimo. CountingSort deve scorrere un contatore per ogni valore possibile.' },
        { k: 'scelta', t: 'Perché CountingSort può andare sotto $n \\log n$?', ...mescola(r, ['Perché non ordina confrontando gli elementi', 'Perché usa meno memoria', 'Perché l’array è già quasi ordinato', 'Perché è ricorsivo']), punti: 1.5, perche: 'Il limite $\\Omega(n \\log n)$ vale solo per chi ordina per confronti. CountingSort conta quante volte compare ogni valore.' },
      ],
      casi,
      nomeCosto: '$\\Theta(n + k)$ di CountingSort',
      chi: ['CountingSort', 'MergeSort', 'equivalenti'],
      aiuto: 'Nella somma $n + k$ conta solo il termine che cresce di più.',
      racconto: 'InsertionSort costa $\\Theta(n^2)$ nel caso pessimo e MergeSort $\\Theta(n \\log n)$ sempre, qualunque sia $k$. CountingSort costa $\\Theta(n + k)$, quindi conviene finché $k$ non cresce troppo.',
    })
  },
  // array quasi ordinato
  (r) => {
    const tutti: Caso[] = [
      { nome: 'k = O(1)', v: 'n', vince: 'InsertionSort', perche: 'Con $k$ costante $k \\cdot n$ è $O(n)$.' },
      { nome: 'k = \\Theta(\\log n)', v: 'n log n', vince: 'equivalenti', perche: '$k \\cdot n = n \\log n$, come MergeSort.' },
      { nome: 'k = \\Theta(\\sqrt n)', v: 'n√n', vince: 'MergeSort', perche: '$k \\cdot n = n\\sqrt n = n^{3/2}$, e $\\sqrt n$ cresce più di $\\log n$.' },
      { nome: 'k = \\Theta(n)', v: 'n²', vince: 'MergeSort', perche: '$k \\cdot n = n^2$.' },
    ]
    const casi = [tutti[0], tutti[1], r.pick([tutti[2], tutti[2], tutti[3]])]
    const n = 7
    const A = ordina(distinctInts(r, n, 1, 40))
    const fuori = r.int(3, n - 1)
    const [x] = A.splice(fuori, 1)
    const dove = r.int(0, fuori - 2)
    A.splice(dove, 0, x)
    let sposta = 0
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (A[j] > A[i]) sposta++
    return confronto(r, {
      titolo: 'Un array quasi in ordine',
      testo: `Un array di $n$ interi ha solo $k$ elementi **fuori posto**. Togliendo quelli, gli altri sono già in ordine crescente. Confronta il costo pessimo di MergeSort e InsertionSort su un array così, nei casi ${casi.map((c) => `$${c.nome}$`).join(', ')}.`,
      prima: [
        { k: 'numero', t: `Prova con $A = ${q(A)}$. Quante volte InsertionSort sposta un elemento di una posizione?`, ok: sposta, punti: 1.5, aiuto: 'Conta le coppie fuori ordine, cioè quante volte un elemento più grande sta prima di uno più piccolo.', perche: `Le coppie fuori ordine sono ${sposta}, una per spostamento.` },
        { k: 'scelta', t: 'Se solo $k$ elementi sono fuori posto, quanto costa InsertionSort nel caso pessimo?', ...mescola(r, ['$O(n + k \\cdot n)$, perché ognuno di quei $k$ può scorrere tutto l’array', '$O(k)$', '$O(n^2)$ sempre', '$O(n \\log k)$']), punti: 1.5, perche: 'Ognuno dei $k$ elementi fuori posto può essere spostato indietro fino a $n$ volte. Gli altri possono scavalcare solo quelli, quindi si spostano al più $k$ volte ciascuno. In tutto sono $O(k \\cdot n)$ spostamenti, più $n$ confronti.' },
      ],
      casi,
      nomeCosto: '$O(k \\cdot n)$ di InsertionSort',
      chi: ['InsertionSort', 'MergeSort', 'equivalenti'],
      aiuto: 'Sostituisci $k$ nel prodotto $k \\cdot n$.',
      racconto: 'MergeSort non guarda se l’array è già in ordine, quindi costa $\\Theta(n \\log n)$ in tutti i casi. InsertionSort sposta un elemento a sinistra finché trova qualcuno più grande. I $k$ elementi fuori posto si spostano al più $n$ volte ciascuno, gli altri al più $k$ volte, quindi in tutto $O(n + k \\cdot n)$.\n\nA volte $k$ si definisce contando gli elementi minori di quello che li precede. Preso alla lettera non basterebbe, perché $[4, 5, 6, 1, 2, 3]$ ne ha uno solo e gli spostamenti sono comunque $\\frac{n}{2} \\cdot \\frac{n}{2}$. Si intende sempre che gli elementi da rimettere a posto siano $k$, e la risposta è la stessa.',
    })
  },
  // contare le ripetizioni con una tabella hash
  (r) => {
    const casi: Caso[] = [
      { nome: 'N = \\Theta(\\log n)', v: 'n', vince: 'repsort', perche: '$N \\log N = \\log n \\cdot \\log \\log n$, che cresce meno di $n$. Resta $\\Theta(n)$.' },
      { nome: 'N = \\Theta(\\sqrt n)', v: 'n', vince: 'repsort', perche: '$N \\log N = \\sqrt n \\cdot \\log \\sqrt n$, che cresce meno di $n$. Resta $\\Theta(n)$.' },
      { nome: 'N = \\Theta(n)', v: 'n log n', vince: 'equivalenti', perche: '$N \\log N = n \\log n$, come ordinare tutto. In pratica repsort è più lento, perché gestisce anche la tabella.' },
    ]
    const val = distinctInts(r, 3, 1, 9)
    const A = r.shuffle([...val, ...Array.from({ length: 5 }, () => r.pick(val))])
    const righe = ['function repsort(Array A[1..n], Int N)', '  B = array di N posti; H = tabella hash vuota; k = 1', '  for i = 1, …, n do', '    c = search(H, A[i])', '    if c ≠ NIL then', '      insert(H, A[i], [[0]])', '    else', '      B[k] = A[i]; k = k + 1', '      insert(H, A[i], [[1]])', '  mergesort([[2]])', '  k = 1', '  for i = 1, …, N do', '    for j = 1, …, [[3]] do', '      A[k] = B[i]; k = k + 1']
    const buchi = [['c + 1', '1', 'c'], ['1', '0', 'A[i]'], ['B, 1, N', 'A, 1, n', 'H, 1, N'], ['search(H, B[i])', 'N', 'B[i]']].map((b) => mescola(r, b))
    const completa = r.next() < 0.5
    const s = confronto(r, {
      titolo: 'Ordinare quando i valori si ripetono',
      testo: `Di un array $A$ con $n$ interi si sa già che i valori **distinti** sono solo $N$. Per esempio $${q(A)}$ ha $n = ${A.length}$ e $N = ${val.length}$. L’algoritmo \`repsort\` sfrutta questa informazione. Mette i valori distinti in un array $B$ e le loro ripetizioni in una tabella hash $H$, ordina $B$ con MergeSort, poi ricostruisce $A$.\n\nQuanto costa **nel caso medio**, e quando conviene rispetto a MergeSort?`,
      codice: completa ? undefined : riempi(righe, buchi),
      prima: [
        completa
          ? { k: 'codice', t: 'Completa lo pseudocodice.', righe, buchi, punti: 2, perche: 'La prima volta che si vede un valore il suo conteggio è 1, poi cresce. Si ordina solo $B$, che è più corto. Ogni valore va riscritto tante volte quante compariva.' }
          : { k: 'fila', t: `Su $A = ${q(A)}$, che cosa contiene $B$ subito **prima** di MergeSort?`, ok: [...new Set(A)], punti: 2, perche: 'I valori distinti entrano in $B$ nell’ordine in cui si incontrano la prima volta.' },
        { k: 'scelta', t: 'Quanto costa nel caso medio?', ...mescola(r, ['$\\Theta(n + N \\log N)$', '$\\Theta(n \\cdot N)$', '$\\Theta(n \\log n)$ sempre', '$\\Theta(n^2)$']), punti: 1, aiuto: 'Nel caso medio `search` e `insert` su una tabella hash costano $O(1)$.', perche: 'Il primo ciclo fa $n$ operazioni di costo medio $O(1)$. MergeSort lavora su $N$ elementi, in $\\Theta(N \\log N)$. I due cicli finali scrivono in tutto $n$ valori.' },
      ],
      casi,
      nomeCosto: '$\\Theta(n + N \\log N)$',
      chi: ['repsort', 'MergeSort', 'equivalenti'],
      aiuto: 'Calcola $N \\log N$ in ogni caso e confrontalo con $n$.',
      racconto: 'Il primo ciclo scorre $A$ e fa per ogni elemento un numero fisso di `search` e `insert`, che nel caso medio costano $O(1)$. In tutto $\\Theta(n)$. MergeSort ordina gli $N$ valori distinti in $\\Theta(N \\log N)$. Gli ultimi due cicli scrivono $n$ valori, in $\\Theta(n)$. Il costo medio è $\\Theta(n + N \\log N)$, contro $\\Theta(n \\log n)$ di MergeSort su tutto l’array.',
    })
    return completa ? { ...s, soluzione: `${s.soluzione}\n\n\`\`\`\n${riempi(righe, buchi).join('\n')}\n\`\`\`` } : s
  },
  // prima parte ordinata, seconda no
  (r) => {
    const casi: Caso[] = [
      { nome: 'n = O(1)', v: 'm', vince: '', perche: 'Con $n$ costante resta solo la Merge, $\\Theta(m)$.' },
      { nome: 'n = O(\\log m)', v: 'm', vince: '', perche: '$\\log m \\cdot \\log\\log m$ cresce meno di $m$, quindi $\\Theta(m)$.' },
      { nome: 'n = \\Theta(m)', v: 'm log m', vince: '', perche: '$m \\log m$ domina, quindi $\\Theta(m \\log m)$.' },
    ]
    const testa = ordina(distinctInts(r, 5, 1, 40))
    const coda = r.shuffle(distinctInts(r, 3, 1, 40).filter((x) => !testa.includes(x)))
    const s = progetto(r, {
      titolo: 'Ordinare un array già ordinato a metà',
      testo: `Un array contiene $m + n$ numeri, e solo i **primi $m$** sono già in ordine crescente. Scrivi un algoritmo di ordinamento che nel caso pessimo costi meno di $O((m+n)\\log(m+n))$, quando $n$ è piccolo rispetto a $m$. Analizza i casi ${casi.map((c) => `$${c.nome}$`).join(', ')}.`,
      idea: { t: 'Come si usa quello che si sa già?', opz: ['Si ordinano solo gli ultimi $n$, poi si fondono le due parti con la Merge', 'Si riordina tutto con MergeSort', 'Si inserisce ogni elemento con InsertionSort', 'Si scambiano le due parti e poi si ordina'], perche: 'La prima parte è già ordinata, non serve toccarla. Fondere due sequenze ordinate costa quanto la loro lunghezza.' },
      prove: [{ k: 'fila', t: `Prova con $A = ${q([...testa, ...coda])}$, dove $m = ${testa.length}$. Com’è l’array appena prima della Merge?`, ok: [...testa, ...ordina(coda)], ...p0, perche: `Sono ordinati solo gli ultimi ${coda.length}, quindi $${q([...testa, ...ordina(coda)])}$.` }],
      righe: ['function ordina(Array A[1..m + n], Int m)', '  mergesort(A, [[0]], [[1]])', '  merge(A, 1, [[2]], m + n)'],
      buchi: [['m + 1', '1', 'm'], ['m + n', 'm', 'n'], ['m', 'm + 1', 'n']],
      spiega: 'La Merge riceve l’inizio, l’ultima posizione della prima parte e la fine.',
      costi: [
        { t: 'Quanto costa in funzione di $m$ e $n$?', opz: ['$\\Theta(n \\log n + m)$', '$\\Theta(m \\log m + n)$', '$\\Theta((m + n) \\log (m + n))$', '$\\Theta(m \\cdot n)$'], perche: 'MergeSort su $n$ elementi costa $\\Theta(n \\log n)$ e la Merge $\\Theta(m + n)$, in tutto $\\Theta(n \\log n + m)$.' },
      ],
      racconto: `Si ordinano con MergeSort solo gli ultimi $n$ elementi e poi si fondono le due parti, che a quel punto sono entrambe ordinate.\n\n${casi.map((c) => `- Con $${c.nome}$. ${c.perche}`).join('\n')}`,
    })
    s.passi.push({ k: 'celle', t: 'Semplifica il costo $\\Theta(n \\log n + m)$ nei tre casi.', angolo: 'caso', righe: casi.map((c) => ({ nome: `$${c.nome}$`, ok: [c.v] })), opz: ['1', 'log m', 'm', 'm log m', 'm²'], punti: 1.5, perche: casi.map((c) => c.perche).join(' ') })
    s.passi[0].punti = 1
    return s
  },
  // i k più grandi
  (r) => {
    const casi: Caso[] = [
      { nome: 'k = O(1)', v: 'n', vince: 'le k ricerche', perche: 'Con $k$ costante $k \\cdot n$ è $\\Theta(n)$.' },
      { nome: 'k = \\Theta(\\log n)', v: 'n log n', vince: 'equivalenti', perche: '$k \\cdot n = n \\log n$, come ordinare.' },
      { nome: 'k = \\Theta(n)', v: 'n²', vince: 'MergeSort', perche: '$k \\cdot n = n^2$, peggio di ordinare.' },
    ]
    const A = distinctInts(r, 7, 1, 50)
    const k = 3
    const B = [...A]
    for (let i = 0; i < k; i++) {
      const j = B.indexOf(Math.max(...B.slice(i)))
      ;[B[i], B[j]] = [B[j], B[i]]
    }
    return confronto(r, {
      titolo: 'Portare davanti i k più grandi',
      testo: `Bisogna spostare i $k$ valori più grandi di un array di $n$ numeri nelle prime $k$ posizioni, in un ordine qualsiasi. Un primo algoritmo ordina tutto l’array in senso decrescente con MergeSort. Un secondo cerca per $k$ volte il massimo e lo scambia al posto giusto. Quale conviene nei casi ${casi.map((c) => `$${c.nome}$`).join(', ')}?`,
      codice: ['function topk(Array A[1..n], Int k)', '  for i = 1, …, k do', '    j = posizione del massimo in A[i..n]', '    Swap(A, i, j)'],
      prima: [
        { k: 'fila', t: `Esegui \`topk\` su $A = ${q(A)}$ con $k = ${k}$. Com’è l’array alla fine?`, ok: B, punti: 1.5, aiuto: 'È un SelectionSort al contrario, fermato dopo $k$ giri.', perche: `Alla fine l’array è $${q(B)}$.` },
        { k: 'scelta', t: 'Quanto costa `topk` nel caso pessimo?', ...mescola(r, ['$O(k \\cdot n)$', '$O(k + n)$', '$O(n \\log k)$', '$O(k \\log n)$']), punti: 1.5, perche: 'Ogni ricerca del massimo scorre la parte che resta, lunga al più $n$, e se ne fanno $k$.' },
      ],
      casi,
      nomeCosto: '$O(k \\cdot n)$ di `topk`',
      chi: ['le k ricerche', 'MergeSort', 'equivalenti'],
      aiuto: 'Sostituisci $k$ nel prodotto $k \\cdot n$.',
      racconto: 'MergeSort costa $\\Theta(n \\log n)$ qualunque sia $k$. La seconda soluzione fa $k$ ricerche del massimo su pezzi lunghi $n, n-1, \\dots, n-k+1$, quindi costa $O(k \\cdot n)$. Una terza possibilità, buona per tutti i $k$ piccoli, è costruire un max-heap in $\\Theta(n)$ ed estrarre $k$ volte, in $O(n + k \\log n)$.',
    })
  },
  // two sum
  (r) => {
    const A = distinctInts(r, 6, 1, 20)
    const S = ordina(A)
    const si = r.next() < 0.6
    let k = 0
    do k = si ? r.sample(A, 2).reduce((a, b) => a + b) : r.int(12, 32)
    while (!si && A.some((x, i) => A.some((y, j) => i < j && x + y === k)))
    let [i, j, giri] = [0, S.length - 1, 0]
    while (i < j) {
      giri++
      if (S[i] + S[j] === k) break
      if (S[i] + S[j] < k) i++
      else j--
    }
    return progetto(r, {
      titolo: 'Due numeri con una somma data',
      testo: 'Dato un array $A[1..n]$ di interi e un intero $k$, bisogna dire se esistono **due** elementi, in posizioni diverse, che sommati fanno esattamente $k$. Un algoritmo che prova tutte le coppie costa $\\Theta(n^2)$ nel caso pessimo e medio. Progettane uno più efficiente nel caso pessimo.',
      idea: { t: 'Dopo aver ordinato $A$, come si trovano i due numeri in una sola passata?', opz: ['Si guardano il primo e l’ultimo. Se la somma è troppo piccola si avanza a sinistra, se è troppo grande si arretra a destra', 'Si sommano gli elementi vicini, a due a due', 'Si cerca $k/2$ con una ricerca binaria', 'Si sommano tutti gli elementi e si divide per $n$'], perche: 'Se $A[i] + A[j] < k$, allora $A[i]$ è troppo piccolo anche con il compagno più grande rimasto, quindi si può scartare. Dall’altra parte vale lo stesso ragionamento.' },
      prove: [{ k: 'numero', t: `Prova con $A = ${q(A)}$ e $k = ${k}$. Dopo aver ordinato, quante coppie controlla il ciclo?`, ok: giri, ...p0, aiuto: `Ordinato, l’array è $${q(S)}$. Parti da ${S[0]} e ${S.at(-1)}.`, perche: `${i < j ? `Trova ${S[i]} + ${S[j]} = ${k} dopo ${giri} ${giri === 1 ? 'coppia' : 'coppie'}.` : `Dopo ${giri} coppie i due indici si incontrano e la risposta è no.`}` }],
      righe: ['function dueCheSommano(Array A[1..n], Int k) → Bool', '  mergesort(A, 1, n)', '  i = 1; j = n', '  while [[0]] do', '    if A[i] + A[j] == k then', '      return true', '    else if A[i] + A[j] < k then', '      [[1]]', '    else', '      [[2]]', '  return false'],
      buchi: [['i < j', 'i ≤ j', 'i ≠ n'], ['i = i + 1', 'j = j − 1', 'i = i − 1'], ['j = j − 1', 'i = i + 1', 'j = j + 1']],
      spiega: 'I due elementi devono stare in posizioni diverse, quindi ci si ferma quando gli indici si incontrano.',
      costi: [
        { t: 'Quanto costa nel caso pessimo?', opz: ['$\\Theta(n \\log n)$', '$\\Theta(n)$', '$\\Theta(n^2)$', '$\\Theta(\\log n)$'], perche: 'L’ordinamento costa $\\Theta(n \\log n)$ e il ciclo $O(n)$, perché a ogni giro i due indici si avvicinano di 1. Domina l’ordinamento.' },
        { t: 'Un’altra soluzione scorre $A$ e per ogni elemento cerca $k - A[i]$ in una tabella hash con quelli già visti. Quanto costa?', opz: ['$O(n)$ nel caso medio, $\\Theta(n^2)$ nel pessimo', '$O(n)$ in ogni caso', '$\\Theta(n \\log n)$ in ogni caso', '$O(1)$ nel caso medio'], perche: 'Con la tabella hash si fanno $n$ ricerche e $n$ inserimenti, che costano $O(1)$ in media ma $O(n)$ nel caso pessimo.' },
      ],
      racconto: 'Si ordina l’array e si tengono due indici, uno all’inizio e uno alla fine. Se la somma dei due elementi è $k$ si è finito. Se è minore di $k$ il più piccolo dei due non può far parte di nessuna soluzione, perché è già accoppiato con il più grande disponibile, e si avanza a sinistra. Se è maggiore si arretra a destra.',
    })
  },
  // quicksort su valori distribuiti in modo uniforme
  (r) => {
    const n = 8
    const A = r.shuffle(Array.from({ length: n }, (_, i) => i * 4 + r.int(1, 3)))
    const [a, b] = [Math.min(...A), Math.max(...A)]
    const qq = (a + b) / 2
    const sin = A.filter((x) => x <= qq)
    return {
      titolo: 'QuickSort su valori ben distribuiti',
      testo: `I valori di un array $A$ stanno in un intervallo $[a, b]$ e sono distribuiti in modo uniforme. Con $q = (a+b)/2$, circa metà degli elementi è $\\le q$ e l’altra metà è $> q$, e lo stesso vale dentro $[a, q]$, dentro $[q, b]$ e così via.\n\nSpiega come modificare QuickSort per sfruttare questa proprietà. Poi confronta il costo pessimo della versione modificata con quello di QuickSort.`,
      passi: [
        { k: 'scelta', t: 'Che cosa conviene usare come pivot?', ...mescola(r, ['Il punto medio $q = (\\min A + \\max A)/2$, anche se non è un elemento dell’array', 'L’ultimo elemento, come al solito', 'Il massimo dell’array', 'L’elemento in posizione $n/2$']), punti: 2, perche: 'Per ipotesi $q$ divide sempre gli elementi in due metà. La posizione nell’array invece non dice niente sui valori.' },
        { k: 'numero', t: `Prova con $A = ${q(A)}$. Quanto vale $q$?`, ok: qq, punti: 1, perche: `$(${a} + ${b})/2 = ${String(qq).replace('.', '{,}')}$.` },
        { k: 'numero', t: 'Quanti elementi finiscono nella parte sinistra, quella dei valori $\\le q$?', ok: sin.length, punti: 1, perche: `Sono ${elenco(ordina(sin))}.` },
        { k: 'scelta', t: 'Quanto costa in più trovare il minimo e il massimo di ogni pezzo?', ...mescola(r, ['$\\Theta(n)$ per pezzo, quanto la Partition, quindi l’ordine non cambia', '$\\Theta(n \\log n)$, quindi l’algoritmo peggiora', '$O(1)$, perché sono agli estremi dell’array', '$\\Theta(n^2)$']), punti: 1, perche: 'Basta una scansione, e si può fare durante la Partition.' },
        { k: 'ricorrenza', t: 'Scrivi la ricorrenza della versione modificata.', nome: 'T', ok: ['2', 'n/2', 'n'], argomenti: ['n/2', 'n/4', 'n − 1', 'n'], resti: ['1', 'log n', 'n', 'n log n', 'n²'], punti: 1.5, perche: 'I pezzi sono sempre due metà, e dividere costa $\\Theta(n)$.' },
        { k: 'scelta', t: 'Quindi com’è il confronto nel caso pessimo?', ...mescola(r, ['$\\Theta(n \\log n)$ la versione modificata, $\\Theta(n^2)$ quella di partenza', '$\\Theta(n \\log n)$ tutte e due', '$\\Theta(n^2)$ tutte e due', '$\\Theta(n)$ la versione modificata, $\\Theta(n \\log n)$ quella di partenza']), punti: 1.5, perche: 'Con $a = 2$, $b = 2$ e $\\beta = 1$ si ha $\\alpha = \\beta = 1$, quindi $\\Theta(n \\log n)$. QuickSort con l’ultimo elemento come pivot può invece dividere in modo sbilanciato a ogni passo.' },
      ],
      soluzione: `**La modifica.** Invece di un elemento dell’array si usa come pivot il valore $q = (a + b)/2$, dove $a$ e $b$ sono il minimo e il massimo del pezzo da ordinare. La Partition mette a sinistra gli elementi $\\le q$ e a destra quelli $> q$. Minimo e massimo si calcolano a ogni chiamata in tempo lineare, anche durante la Partition stessa.\n\n**Il costo.** Per l’ipotesi sulla distribuzione le due parti sono sempre bilanciate. La ricorrenza è $T(n) = 2T(n/2) + \\Theta(n)$, e per il Master Theorem con $\\alpha = \\beta = 1$ si ha $T(n) = \\Theta(n \\log n)$ in ogni caso.\n\nIl QuickSort di partenza costa $\\Theta(n^2)$ nel caso pessimo, che per esempio si verifica quando il pivot è sempre il massimo. La versione modificata è ottima fra gli ordinamenti per confronti.`,
    }
  },
  // merge sort in tre parti
  (r) => {
    return {
      titolo: 'MergeSort in tre parti',
      testo: 'Questa variante di MergeSort divide l’array in **tre** parti uguali $A_1, A_2, A_3$, le ordina ricorsivamente, poi fonde $A_1$ con $A_2$ e infine fonde il risultato con $A_3$. È più o meno efficiente di MergeSort?',
      passi: [
        { k: 'scelta', t: 'Quanti elementi elabora la prima Merge, quella fra $A_1$ e $A_2$?', ...mescola(r, ['$\\frac{2}{3}n$', '$\\frac{1}{3}n$', '$n$', '$\\frac{1}{2}n$']), punti: 1.5, perche: 'Ognuna delle due parti è lunga $n/3$.' },
        { k: 'scelta', t: 'E la seconda, con $A_3$?', ...mescola(r, ['$n$', '$\\frac{2}{3}n$', '$\\frac{1}{3}n$', '$\\frac{4}{3}n$']), punti: 1.5, perche: 'Fonde una sequenza lunga $\\frac{2}{3}n$ con una lunga $\\frac{1}{3}n$.' },
        { k: 'ricorrenza', t: 'Scrivi la ricorrenza.', nome: 'T', ok: ['3', 'n/3', 'n'], argomenti: ['n/2', 'n/3', '2n/3', 'n − 1', 'n'], resti: ['1', 'log n', 'n', 'n log n', 'n²'], punti: 2, perche: 'Tre chiamate su un terzo dell’array, più $\\frac{2}{3}n + n = \\frac{5}{3}n = \\Theta(n)$ per le due Merge.' },
        { k: 'scelta', t: 'Quindi com’è rispetto a MergeSort?', ...mescola(r, ['Costa $\\Theta(n \\log n)$ come lui, con una costante più grande', 'È più veloce, perché l’albero di ricorsione è più basso', 'È più lenta, costa $\\Theta(n^{\\log_2 3})$', 'Costa $\\Theta(n)$']), punti: 3, perche: 'Con $a = 3$ e $b = 3$ si ha $\\alpha = \\log_3 3 = 1 = \\beta$, quindi $\\Theta(n \\log n)$. I livelli sono $\\log_3 n$ invece di $\\log_2 n$, ma ognuno costa $\\frac{5}{3}n$ invece di $n$, e $\\frac{5}{3}\\log_3 n > \\log_2 n$.' },
      ],
      soluzione: 'La prima Merge elabora $\\frac{1}{3}n + \\frac{1}{3}n = \\frac{2}{3}n$ elementi, la seconda $\\frac{2}{3}n + \\frac{1}{3}n = n$. Insieme fanno $\\frac{5}{3}n = \\Theta(n)$.\n\nLa ricorrenza è $T(n) = 3T(n/3) + \\Theta(n)$. Per il Master Theorem $\\alpha = \\log_3 3 = 1 = \\beta$, quindi $T(n) = \\Theta(n \\log n)$.\n\nLa variante è equivalente a MergeSort dal punto di vista asintotico. In pratica è un po’ più lenta, perché $\\frac{5}{3} \\log_3 n \\approx 1{,}05 \\log_2 n$.',
    }
  },
  // quickselect
  (r) => {
    const A = r.shuffle(distinctInts(r, 7, 1, 40))
    const k = r.int(2, 6)
    const S = ordina(A)
    const x = A.at(-1)!
    const i = S.indexOf(x) + 1
    return progetto(r, {
      titolo: 'Il k-esimo elemento senza ordinare',
      testo: 'Dato un array non ordinato $A[1..n]$ e un indice $k$ con $1 \\le k \\le n$, progetta un algoritmo che restituisce il $k$-esimo elemento più piccolo, con costo **medio** $O(n)$. Analizza anche il caso ottimo e quello pessimo.',
      idea: { t: 'Quale procedura già nota mette un elemento nella sua posizione definitiva?', opz: ['La Partition di QuickSort', 'La Merge di MergeSort', 'La FixHeap', 'La ricerca binaria'], perche: 'Dopo la Partition il pivot è in posizione $q$ e a sinistra ci sono solo elementi minori o uguali. Se $q = k$ è lui, altrimenti si sa da che parte cercare.' },
      prove: [
        { k: 'numero', t: `Prova con $A = ${q(A)}$. Usando come pivot l’ultimo elemento, in che posizione finisce dopo la prima Partition?`, ok: i, ...p0, perche: `Gli elementi $\\le ${x}$, lui compreso, sono ${i}.` },
        { k: 'scelta', t: `Se si cerca l’elemento numero $k = ${k}$, dove si continua?`, ...mescola(r, i === k ? ['Da nessuna parte, è proprio il pivot', 'Nella parte sinistra', 'Nella parte destra'] : i > k ? ['Nella parte sinistra', 'Nella parte destra', 'Da nessuna parte, è proprio il pivot'] : ['Nella parte destra', 'Nella parte sinistra', 'Da nessuna parte, è proprio il pivot']), ...p0, perche: `Il pivot è in posizione ${i} e si cerca la ${k}.` },
      ],
      righe: ['function seleziona(Array A[1..n], Int k, Int p, Int r) → Int', '  q = partition(A, p, r)', '  if [[0]] then', '    return A[q]', '  else if q < k then', '    return seleziona(A, k, [[1]])', '  else', '    return seleziona(A, k, [[2]])'],
      buchi: [['q == k', 'p == r', 'A[q] == k'], ['q + 1, r', 'p, q − 1', 'q, r'], ['p, q − 1', 'q + 1, r', 'p, q']],
      spiega: 'La posizione $k$ è quella nell’array intero, quindi non va cambiata quando si passa a destra. La ricorsione lavora su un lato solo.',
      costi: [
        { t: 'Quanto costa nel caso pessimo?', opz: ['$\\Theta(n^2)$', '$\\Theta(n \\log n)$', '$\\Theta(n)$', '$\\Theta(\\log n)$'], perche: 'Se la partizione è sempre sbilanciata $T(n) = T(n-1) + \\Theta(n) = \\Theta(n^2)$.' },
        { t: 'E nel caso ottimo?', opz: ['$\\Theta(n)$', '$O(1)$', '$\\Theta(\\log n)$', '$\\Theta(n \\log n)$'], perche: 'Anche se il pivot è subito quello giusto la prima Partition costa $\\Theta(n)$. Con partizioni bilanciate $T(n) = T(n/2) + \\Theta(n)$, che fa ancora $\\Theta(n)$, ed è anche il costo medio.' },
      ],
      racconto: 'Si usa la Partition di QuickSort, che mette il pivot nella posizione $q$ che avrebbe nell’array ordinato. Se $q = k$ si è trovato l’elemento. Se $q < k$ si continua solo nella parte destra, altrimenti solo nella sinistra. A differenza di QuickSort si lavora su un lato solo.',
    })
  },
]
export const famiglieOrdinamento: Famiglia[] = [{ id: 'ordinamento', tipo: 2, nome: 'Quale ordinamento conviene', cap: [3, 7], varianti: esercizi }]
