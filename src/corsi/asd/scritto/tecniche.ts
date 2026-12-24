import { distinctInts, ints } from '../../../lib/rng'
import type { Rng } from '../../../lib/types'
import type { Famiglia, Passo, Svolgimento } from '../../../scritto/tipi'
import { heapTree } from '../algorithms/heap'
import { huffmanCodes } from '../algorithms/techniques'
import { elenco, mescola, progetto, q, riempi } from './comune'

const p0 = { punti: 0 }
const ordina = (a: number[]) => [...a].sort((x, y) => x - y)
const virg = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',')

/* ================================================= divide et impera */
const LOGN = ['$O(\\log n)$', '$\\Theta(n)$', '$O(n \\log n)$', '$O(1)$']
const divide: ((r: Rng) => Svolgimento)[] = [
  // contare in un array ordinato: dentro, fuori, uguali
  (r) => {
    const v = r.pick(['dentro', 'fuori', 'uguali'] as const)
    const A = v === 'uguali' ? ordina([...ints(r, 4, 1, 9), ...Array(4).fill(r.int(3, 7))]) : ordina(ints(r, 9, -12, 20))
    const x = v === 'uguali' ? A.find((z) => A.filter((w) => w === z).length >= 4)! : 0
    const [i, j] = r.sample([1, 2, 3, 4, 5, 6, 7], 2).sort((a, b) => a - b)
    const [lo, hi] = v === 'uguali' ? [x, x] : [A[i], Math.max(A[j], A[i] + 1)]
    const dentro = A.filter((z) => z >= lo && z <= hi).length
    const ris = v === 'fuori' ? A.length - dentro : dentro
    const chi = { dentro: 'compresi fra $a$ e $b$, estremi inclusi', fuori: 'strettamente minori di $a$ oppure strettamente maggiori di $b$', uguali: 'uguali a $v$' }[v]
    const par = v === 'uguali' ? 'v' : 'a, b'
    const tutti = { dentro: 'A[i] ≥ a and A[j] ≤ b', fuori: 'A[i] > b or A[j] < a', uguali: 'A[i] == v and A[j] == v' }[v]
    const nessuno = { dentro: 'A[i] > b or A[j] < a', fuori: 'A[i] ≥ a and A[j] ≤ b', uguali: 'A[i] > v or A[j] < v' }[v]
    const falso = { dentro: 'A[i] ≤ a and A[j] ≥ b', fuori: 'A[i] < a and A[j] > b', uguali: 'A[i] == v or A[j] == v' }[v]
    return progetto(r, {
      titolo: { dentro: 'Quanti valori cadono in un intervallo', fuori: 'Quanti valori restano fuori', uguali: 'Quante volte compare un valore' }[v],
      testo: `Dato un array $A[1..n]$ di numeri ordinati in modo **non decrescente** ${v === 'uguali' ? 'e un numero $v$' : 'e due numeri $a \\le b$'}, progetta un algoritmo di costo $O(\\log n)$ che restituisce quanti elementi di $A$ sono ${chi}.`,
      idea: { t: 'Quando si può rispondere su un pezzo $A[i..j]$ senza guardarci dentro?', opz: ['Quando gli estremi $A[i]$ e $A[j]$ dicono già che vanno contati tutti, oppure nessuno', 'Quando il pezzo ha lunghezza pari', 'Mai, bisogna guardare ogni elemento', 'Solo quando $i = j$'], perche: 'L’array è ordinato, quindi tutti gli elementi del pezzo stanno fra $A[i]$ e $A[j]$. Basta guardare i due estremi.' },
      prove: [{ k: 'numero', t: `Prova con $A = ${q(A)}$ e ${v === 'uguali' ? `$v = ${x}$` : `$a = ${lo}$, $b = ${hi}$`}. Quanto deve restituire?`, ok: ris, ...p0, perche: `Sono ${ris}.` }],
      righe: [`function conta(Array A[1..n], ${par.replace('a, b', 'Real a, Real b').replace('v', 'Real v')}, Int i, Int j) → Int`, '  if i > j then', '    return 0', '  else if [[0]] then', '    return [[1]]', '  else if [[2]] then', '    return 0', '  else', '    m = ⌊(i + j)/2⌋', `    return conta(A, ${par}, [[3]]) + conta(A, ${par}, [[4]])`],
      buchi: [[tutti, nessuno, falso], ['j − i + 1', 'j − i', '1'], [nessuno, tutti, falso], ['i, m', 'i, m − 1', '1, m'], ['m + 1, j', 'm, j', 'm + 1, n']],
      spiega: 'Il primo controllo riconosce i pezzi in cui vanno contati tutti, il secondo quelli in cui non va contato nessuno. Solo se il pezzo è misto si divide a metà. L’elemento in posizione $m$ deve finire in una sola delle due parti.',
      costi: [
        { t: 'Quante chiamate si dividono ancora, al massimo, a ogni livello della ricorsione?', opz: ['2, quelle con dentro un punto di confine', 'Tutte, quindi raddoppiano sempre', '1', '$\\log n$'], perche: `Un pezzo è misto solo se contiene un punto in cui si passa da valori da contare a valori da non contare. Questi punti sono al massimo due, quindi a ogni livello al più 2 chiamate si dividono e al più 4 vengono eseguite.` },
        { t: 'Quindi quanto costa in tutto?', opz: LOGN, perche: 'I pezzi si dimezzano, quindi i livelli sono $O(\\log n)$. Con al più 4 chiamate di costo costante per livello si ha $T(n) = O(\\log n)$.' },
      ],
      racconto: `Si procede con divide et impera su un pezzo $A[i..j]$, partendo da $i = 1$ e $j = n$. Visto che l’array è ordinato, i due estremi bastano per capire se nel pezzo vanno contati tutti gli elementi, e allora sono $j - i + 1$, oppure nessuno. Se non si può decidere si divide il pezzo a metà e si sommano i risultati.`,
    })
  },
  // il più piccolo ≥ K
  (r) => {
    const min = r.next() < 0.6
    const A = distinctInts(r, 9, -20, 50).sort((a, b) => a - b)
    const K = r.next() < 0.15 ? (min ? A.at(-1)! + 3 : A[0] - 3) : r.int(A[1], A[7])
    const visti: number[] = []
    const cerca = (i: number, j: number): number => {
      if (i > j) return min ? Infinity : -Infinity
      const m = Math.floor((i + j) / 2)
      visti.push(A[m - 1])
      if (min) return A[m - 1] >= K && (m === 1 || A[m - 2] < K) ? A[m - 1] : A[m - 1] < K ? cerca(m + 1, j) : cerca(i, m - 1)
      return A[m - 1] <= K && (m === 9 || A[m] > K) ? A[m - 1] : A[m - 1] > K ? cerca(i, m - 1) : cerca(m + 1, j)
    }
    const ris = cerca(1, 9)
    return progetto(r, {
      titolo: min ? 'Il più piccolo che arriva a K' : 'Il più grande che non supera K',
      testo: `Dato un array $A[1..n]$ di numeri tutti diversi in ordine **crescente** e un numero $K$, progetta un algoritmo che restituisce il ${min ? 'più piccolo numero di $A$ maggiore o uguale a $K$, oppure $\\infty$ se sono tutti minori di $K$' : 'più grande numero di $A$ minore o uguale a $K$, oppure $-\\infty$ se sono tutti maggiori di $K$'}.\n\nPer esempio, con $A = [-10, 7, 15, 29, 33]$ e $K = 13$ la risposta è ${min ? 15 : 7}.`,
      idea: { t: `Come si riconosce che $A[m]$ è proprio il numero cercato?`, opz: min ? ['$A[m] \\ge K$ e quello prima, se c’è, è minore di $K$', '$A[m] = K$', '$A[m] \\ge K$', '$A[m] < K$ e quello dopo è maggiore'] : ['$A[m] \\le K$ e quello dopo, se c’è, è maggiore di $K$', '$A[m] = K$', '$A[m] \\le K$', '$A[m] > K$ e quello prima è minore'], perche: min ? 'Deve arrivare a $K$, e non ce ne deve essere uno più piccolo che ci arriva. Basta guardare il vicino di sinistra, perché l’array è ordinato.' : 'Non deve superare $K$, e non ce ne deve essere uno più grande che va bene. Basta guardare il vicino di destra, perché l’array è ordinato.' },
      prove: [{ k: 'fila', t: `Prova con $A = ${q(A)}$ e $K = ${K}$. Quali valori $A[m]$ guarda l’algoritmo, in ordine?`, ok: visti, ...p0, aiuto: 'Come nella ricerca binaria, $m = \\lfloor (i + j)/2 \\rfloor$ con indici da 1.', perche: `Guarda ${elenco(visti)} e restituisce ${Number.isFinite(ris) ? ris : min ? '∞' : '−∞'}.` }],
      righe: ['function cerca(Array A[1..n], Real K, Int i, Int j) → Real', '  if i > j then', '    return [[0]]', '  m = ⌊(i + j)/2⌋', min ? '  if A[m] ≥ K and (m == 1 or [[1]]) then' : '  if A[m] ≤ K and (m == n or [[1]]) then', '    return A[m]', min ? '  else if A[m] < K then' : '  else if A[m] > K then', '    return cerca(A, K, [[2]])', '  else', '    return cerca(A, K, [[3]])'],
      buchi: min ? [['∞', '−∞', 'A[i]'], ['A[m − 1] < K', 'A[m − 1] ≥ K', 'A[m + 1] > K'], ['m + 1, j', 'i, m − 1', 'm, j'], ['i, m − 1', 'm + 1, j', 'i, m']] : [['−∞', '∞', 'A[j]'], ['A[m + 1] > K', 'A[m + 1] ≤ K', 'A[m − 1] < K'], ['i, m − 1', 'm + 1, j', 'm, j'], ['m + 1, j', 'i, m − 1', 'i, m']],
      spiega: 'Il controllo sul bordo va fatto prima di leggere il vicino, altrimenti si uscirebbe dall’array. Se il pezzo si svuota nessun elemento va bene.',
      costi: [{ t: 'Quanto costa?', opz: LOGN, perche: 'Ogni chiamata ne fa al più un’altra su metà del pezzo, con lavoro costante. $T(n) = T(n/2) + \\Theta(1) = O(\\log n)$.' }],
      racconto: `È una ricerca binaria con una condizione diversa. Nel punto medio $m$ si controlla se $A[m]$ è il numero cercato, guardando anche il suo vicino. Se $A[m]$ è troppo ${min ? 'piccolo si continua a destra. Se va bene ma ce n’è uno migliore prima, si continua a sinistra' : 'grande si continua a sinistra. Se va bene ma ce n’è uno migliore dopo, si continua a destra'}. Si invoca con \`cerca(A, K, 1, n)\`.`,
    })
  },
  // punto fisso
  (r) => {
    const fisso = r.int(3, 7)
    const A: number[] = []
    A[fisso - 1] = fisso
    for (let i = fisso; i < 9; i++) A[i] = A[i - 1] + r.int(1, 3) + (i === fisso ? 1 : 0)
    for (let i = fisso - 2; i >= 0; i--) A[i] = A[i + 1] - r.int(1, 3) - (i === fisso - 2 ? 1 : 0)
    const visti: number[] = []
    let [i, j] = [1, 9]
    for (;;) {
      const m = Math.floor((i + j) / 2)
      visti.push(m)
      if (A[m - 1] === m) break
      if (A[m - 1] > m) j = m - 1
      else i = m + 1
    }
    return progetto(r, {
      titolo: 'Un elemento uguale alla sua posizione',
      testo: 'Un array $A[1..n]$ contiene interi, anche negativi, tutti **distinti** e in ordine crescente. Progetta un algoritmo efficiente che trova un indice $i$ con $A[i] = i$, se esiste, oppure restituisce $-1$. Se ce n’è più di uno ne basta uno qualsiasi.',
      idea: { t: 'Se $A[m] > m$, che cosa si sa degli elementi a destra di $m$?', opz: ['Anche per loro il valore supera l’indice, quindi si possono scartare', 'Niente, possono essere uguali al loro indice', 'Sono tutti uguali ad $A[m]$', 'Sono minori del loro indice'], perche: 'I valori sono interi distinti e crescono almeno di 1 a ogni passo, mentre gli indici crescono esattamente di 1. Se in $m$ il valore è già avanti, lo resta per sempre.' },
      prove: [{ k: 'fila', t: `Prova con $A = ${q(A)}$. Quali posizioni $m$ controlla l’algoritmo?`, ok: visti, ...p0, aiuto: '$m = \\lfloor (i + j)/2 \\rfloor$ con indici da 1.', perche: `Controlla ${elenco(visti)}, e in posizione ${fisso} trova proprio ${fisso}.` }],
      righe: ['function puntoFisso(Array A[1..n], Int i, Int j) → Int', '  if i > j then', '    return −1', '  m = ⌊(i + j)/2⌋', '  if [[0]] then', '    return m', '  else if [[1]] then', '    return puntoFisso(A, i, m − 1)', '  else', '    return puntoFisso(A, [[2]])'],
      buchi: [['A[m] == m', 'A[m] == A[i]', 'm == j'], ['A[m] > m', 'A[m] < m', 'A[m] > A[j]'], ['m + 1, j', 'i, m − 1', 'm, j']],
      spiega: 'Con $A[m] > m$ si scarta la metà destra, con $A[m] < m$ quella sinistra.',
      costi: [
        { t: 'Quanto costa?', opz: LOGN, perche: 'Si dimezza il pezzo a ogni chiamata, come nella ricerca binaria, quindi $O(\\log n)$.' },
        { t: 'E se i valori potessero ripetersi?', opz: ['L’algoritmo non sarebbe più corretto', 'Non cambierebbe niente', 'Costerebbe $O(\\log^2 n)$', 'Restituirebbe sempre $-1$'], perche: 'Con dei doppioni i valori possono crescere più piano degli indici, quindi non si può più scartare una metà.' },
      ],
      racconto: 'I valori sono interi distinti in ordine crescente, quindi passando da una posizione alla successiva aumentano almeno di 1. Se $A[m] > m$ allora $A[k] > k$ per ogni $k > m$, e la metà destra si scarta. Se $A[m] < m$, per lo stesso motivo si scarta la sinistra. È una ricerca binaria, e si invoca con `puntoFisso(A, 1, n)`.',
    })
  },
  // un punto in cui l'array sale
  (r) => {
    let A: number[]
    let visti: number[]
    do {
      A = ints(r, 9, 1, 30)
      visti = []
      if (A[0] >= A[8]) continue
      let [s, e] = [1, 9]
      for (;;) {
        const m = Math.floor((s + e) / 2)
        visti.push(m)
        if (A[m - 1] < A[m]) break
        if (A[s - 1] < A[m - 1]) e = m
        else s = m
      }
    } while (A[0] >= A[8] || visti.length < 2)
    return progetto(r, {
      titolo: 'Un punto in cui l’array sale',
      testo: 'Un array $A[1..n]$ non è ordinato, ma il primo valore è minore dell’ultimo, $A[1] < A[n]$. Allora esiste di sicuro un indice $i$ con $A[i] < A[i+1]$. Progetta un algoritmo **divide et impera** che ne trova uno.',
      idea: { t: 'Se $A[m] \\ge A[m+1]$, in quale metà conviene continuare?', opz: ['In quella dove il primo valore è ancora minore dell’ultimo', 'Sempre in quella di sinistra', 'In tutte e due', 'In quella più lunga'], perche: 'La proprietà che garantisce la soluzione è «il primo è minore dell’ultimo». Bisogna scegliere una metà in cui vale ancora, e una c’è sempre.' },
      prove: [{ k: 'fila', t: `Prova con $A = ${q(A)}$. Quali posizioni $m$ controlla l’algoritmo qui sotto?`, ok: visti, ...p0, aiuto: '$m = \\lfloor (s + e)/2 \\rfloor$ con indici da 1. Le due metà condividono la posizione $m$.', perche: `Controlla ${elenco(visti)}, e si ferma su ${visti.at(-1)} perché $${A[visti.at(-1)! - 1]} < ${A[visti.at(-1)!]}$.` }],
      righe: ['function cerca(Array A[1..n], Int s, Int e) → Int', '  m = ⌊(s + e)/2⌋', '  if [[0]] then', '    return m', '  else if [[1]] then', '    return cerca(A, [[2]])', '  else', '    return cerca(A, [[3]])'],
      buchi: [['A[m] < A[m + 1]', 'A[m] > A[m + 1]', 'A[s] < A[e]'], ['A[s] < A[m]', 'A[s] > A[m]', 'A[m] < A[e]'], ['s, m', 'm, e', 's, m − 1'], ['m, e', 's, m', 'm + 1, e']],
      spiega: 'Se $A[s] < A[m]$ la metà sinistra, che va da $s$ a $m$, ha ancora la proprietà. Altrimenti $A[m] \\le A[s] < A[e]$, quindi ce l’ha la destra, da $m$ a $e$. La posizione $m$ va tenuta in tutte e due.',
      costi: [
        { t: 'Quanto costa nel caso pessimo?', opz: LOGN, perche: 'Ogni chiamata dimezza il pezzo e ne fa al più un’altra, quindi $O(\\log n)$.' },
        { t: 'E nel caso ottimo?', opz: ['$O(1)$', '$O(\\log n)$', '$\\Theta(n)$', '$\\Theta(\\sqrt n)$'], perche: 'Se la posizione di mezzo va già bene si risponde subito, in $O(1)$.' },
      ],
      racconto: 'Si lavora su un pezzo $A[s..e]$ in cui vale sempre $A[s] < A[e]$. Si guarda la posizione di mezzo $m$. Se $A[m] < A[m+1]$ si è finito. Altrimenti, se $A[s] < A[m]$ la proprietà vale nella prima metà e si continua lì. Se invece $A[m] \\le A[s]$, da $A[s] < A[e]$ segue $A[m] < A[e]$, quindi la proprietà vale nella seconda metà. Si invoca con `cerca(A, 1, n)`.',
    })
  },
  // elemento in comune fra due array ordinati
  (r) => {
    const A = distinctInts(r, 6, 1, 30).sort((a, b) => a - b)
    const B0 = distinctInts(r, 5, 1, 30).filter((x) => !A.includes(x))
    const B = ordina(r.next() < 0.6 ? [...B0, r.pick(A.slice(2))] : B0)
    let [i, j, c] = [0, 0, 0]
    let si = false
    while (i < A.length && j < B.length) {
      c++
      if (A[i] === B[j]) {
        si = true
        break
      }
      if (A[i] < B[j]) i++
      else j++
    }
    return progetto(r, {
      titolo: 'Un numero in comune fra due array',
      testo: 'Dati due array di numeri $A[1..n]$ e $B[1..m]$, tutti e due ordinati in modo **non decrescente**, progetta un algoritmo che restituisce `true` se c’è un numero che compare in entrambi, `false` altrimenti.',
      idea: { t: 'Quale idea porta al costo migliore quando $n$ e $m$ sono simili?', opz: ['Scorrerli insieme come nella Merge, avanzando dove c’è il valore più piccolo', 'Per ogni elemento di $A$ scorrere tutto $B$', 'Per ogni elemento di $A$ fare una ricerca binaria in $B$', 'Unirli in un solo array e ordinarlo'], perche: 'Scorrendoli insieme si guarda ogni elemento al più una volta, in $O(n + m)$. Le ricerche binarie costano $O(n \\log m)$, meglio solo se $n$ è molto più piccolo di $m$.' },
      prove: [{ k: 'numero', t: `Prova con $A = ${q(A)}$ e $B = ${q(B)}$. Quante coppie si confrontano prima di rispondere?`, ok: c, ...p0, aiuto: 'A ogni confronto o si trovano uguali, o avanza un solo indice.', perche: `Dopo ${c} confronti ${si ? `si trova ${A[i]} in tutti e due` : 'uno dei due array finisce, e la risposta è no'}.` }],
      righe: ['function comune(Array A[1..n], Array B[1..m]) → Bool', '  i = 1; j = 1', '  while [[0]] do', '    if A[i] == B[j] then', '      return true', '    else if A[i] < B[j] then', '      [[1]]', '    else', '      [[2]]', '  return [[3]]'],
      buchi: [['i ≤ n and j ≤ m', 'i ≤ n or j ≤ m', 'i ≤ n'], ['i = i + 1', 'j = j + 1', 'i = i + 1; j = j + 1'], ['j = j + 1', 'i = i + 1', 'i = i + 1; j = j + 1'], ['false', 'true']],
      spiega: 'Se $A[i] < B[j]$, $A[i]$ è minore anche di tutto quello che resta in $B$, quindi si può lasciare indietro. Quando uno dei due array finisce non ci possono più essere uguaglianze.',
      costi: [{ t: 'Quanto costa nel caso pessimo?', opz: ['$O(n + m)$', '$O(n \\cdot m)$', '$O(\\log n + \\log m)$', '$O(\\min(n, m))$'], perche: 'A ogni giro avanza almeno un indice, quindi i giri sono al più $n + m$ e il costo è $O(n + m)$, che si può scrivere anche $O(\\max\\{n, m\\})$.' }],
      racconto: 'I due array sono ordinati, quindi si leggono insieme come nella Merge, partendo dal primo elemento di ognuno. Se i due valori sono uguali la risposta è sì. Altrimenti il più piccolo dei due non può comparire nel resto dell’altro array, e si passa al suo successivo. Se uno dei due array finisce la risposta è no.',
    })
  },
]

/* ================================================= programmazione dinamica */
interface Oggetti {
  storia: string // la consegna
  titolo: string
  cosa: string // «navicelle», «sacchetti»
  P: string // nome del limite, in TeX
  p: string // nome del vettore dei pesi
  v?: string // nome del vettore dei valori
}
type Modo = 'valore' | 'esiste' | 'massimo' | 'minimo'
const STORIE: Record<Modo, Oggetti[]> = {
  valore: [
    { titolo: 'Zaini pieni di quaderni', storia: 'In una cartoleria ci sono $n$ confezioni di quaderni. La confezione $i$ costa $c[i]$ e contiene $q[i]$ quaderni. Con un budget $D$ si vogliono comprare più quaderni possibile, e di ogni confezione ce n’è una sola. Progetta un algoritmo che, dati $D$ e i vettori di interi $c[1..n]$ e $q[1..n]$, restituisce il massimo numero di quaderni che si possono comprare.', cosa: 'confezioni', P: 'D', p: 'c', v: 'q' },
    { titolo: 'La torre di casse acustiche', storia: 'Per un concerto si impilano casse acustiche una sopra l’altra. La cassa $i$ è alta $h[i]$ e ha potenza $w[i]$. La pila non può superare l’altezza $H$ e deve avere la potenza totale più grande possibile. Progetta un algoritmo che, dati $H$ e i vettori di interi $h[1..n]$ e $w[1..n]$, restituisce la potenza massima.', cosa: 'casse', P: 'H', p: 'h', v: 'w' },
    { titolo: 'Vaccinazioni a domicilio', storia: 'Un’infermiera ha a disposizione $H$ ore. Andando nella scuola $i$ impiega $h[i]$ ore e vaccina $b[i]$ bambini. Vuole vaccinarne il più possibile. Progetta un algoritmo che, dati $H$ e i vettori di interi $h[1..n]$ e $b[1..n]$, restituisce il massimo numero di bambini vaccinati.', cosa: 'scuole', P: 'H', p: 'h', v: 'b' },
    { titolo: 'Il furgone delle bottiglie', storia: 'Un furgone porta al massimo un peso $K$. Ci sono $n$ casse d’acqua, e la cassa $i$ pesa $p[i]$ e contiene $b[i]$ bottiglie. Fra peso e bottiglie non c’è una relazione precisa. Progetta un algoritmo che, dati $K$ e i vettori di interi $p[1..n]$ e $b[1..n]$, restituisce il massimo numero di bottiglie che si possono caricare.', cosa: 'casse', P: 'K', p: 'p', v: 'b' },
  ],
  esiste: [
    { titolo: 'Capsule di salvataggio', storia: 'Da una stazione orbitante devono scappare $n$ persone. Ci sono $k$ capsule, e la capsula $i$ parte solo se ha a bordo **esattamente** $N[i]$ persone. Progetta un algoritmo che, dati $n$ e il vettore di interi $N[1..k]$, dice se si possono scegliere delle capsule in modo da far partire esattamente tutti.', cosa: 'capsule', P: 'n', p: 'N' },
    { titolo: 'Il peso esatto', storia: 'Una cava deve consegnare **esattamente** $K$ chili di pietre. Ha $n$ pietre, che non si possono spaccare, e la pietra $i$ pesa $A[i]$. Progetta un algoritmo che, dati $K$ e il vettore di interi $A[1..n]$, dice se la consegna è possibile.', cosa: 'pietre', P: 'K', p: 'A' },
  ],
  massimo: [{ titolo: 'Più numeri possibile, somma esatta', storia: 'Dato un array $A[1..n]$ di interi positivi e un intero $K$, si vuole il **massimo** numero di elementi di $A$, in posizioni diverse, che sommati fanno esattamente $K$. Se non esistono, il risultato è $-\\infty$. Progetta un algoritmo che lo calcola.', cosa: 'numeri', P: 'K', p: 'A' }],
  minimo: [{ titolo: 'Meno numeri possibile, somma esatta', storia: 'Dato un array $A[1..n]$ di interi positivi e un intero $K \\ge 0$, si vuole il **minimo** numero di elementi di $A$, in posizioni diverse, che sommati fanno esattamente $K$. Se non esistono, il risultato è $\\infty$. Progetta un algoritmo che lo calcola con la programmazione dinamica.', cosa: 'numeri', P: 'K', p: 'A' }],
}
const segno = (x: number | boolean) => (typeof x === 'boolean' ? (x ? 'V' : 'F') : x === Infinity ? '∞' : x === -Infinity ? '−∞' : String(x))
/** La tabella dei sottoproblemi, riga per riga. */
export function tabella(modo: Modo, p: number[], v: number[], K: number): (number | boolean)[][] {
  const nullo = { valore: 0, esiste: false, massimo: -Infinity, minimo: Infinity }[modo]
  const T: (number | boolean)[][] = []
  p.forEach((w, i) => {
    T.push(
      Array.from({ length: K + 1 }, (_, j) => {
        const sopra = i ? T[i - 1][j] : j === 0 && modo !== 'valore' ? (modo === 'esiste' ? true : 0) : nullo
        if (w > j) return sopra
        const prima = i ? T[i - 1][j - w] : j - w === 0 && modo !== 'valore' ? (modo === 'esiste' ? true : 0) : nullo
        if (modo === 'esiste') return !!sopra || !!prima
        const con = Number(prima) + (modo === 'valore' ? v[i] : 1)
        return modo === 'minimo' ? Math.min(Number(sopra), con) : Math.max(Number(sopra), con)
      }),
    )
  })
  return T
}
function zainoLike(r: Rng): Svolgimento {
  const modo = r.pick<Modo>(['valore', 'valore', 'valore', 'esiste', 'esiste', 'massimo', 'minimo'])
  const s = r.pick(STORIE[modo])
  const [n, m] = s.P === 'n' ? ['k', 'n'] : ['n', s.P]
  let p: number[]
  let T: (number | boolean)[][]
  const K = r.int(7, 9)
  let v: number[] = []
  do {
    p = modo === 'valore' ? ints(r, 3, 2, 6) : ints(r, 4, 1, 6)
    v = ints(r, p.length, 1, 9)
    T = tabella(modo, p, v, K)
  } while (new Set(T.at(-1)!.map(String)).size < (modo === 'esiste' ? 2 : 3) || new Set(p).size < 3 || (modo === 'valore' && (p.reduce((a, b) => a + b) <= K || T.at(-1)![K] === T[0][K])))
  const op = { valore: 'max', esiste: 'or', massimo: 'max', minimo: 'min' }[modo]
  const agg = modo === 'valore' ? `${s.v}[i] + ` : modo === 'esiste' ? '' : '1 + '
  const f = (x: string) => (modo === 'esiste' ? `P(i-1, j) \\lor P(${x})` : `\\${op}\\{P(i-1, j),\\; ${agg}P(${x})\\}`)
  const def = {
    valore: `$P(i, j)$ è il risultato migliore usando solo le prime $i$ ${s.cosa} e un limite $j$`,
    esiste: `$P(i, j)$ dice se con alcune delle prime $i$ ${s.cosa} si arriva esattamente a $j$`,
    massimo: '$P(i, j)$ è il massimo numero di elementi, presi fra i primi $i$, con somma esattamente $j$',
    minimo: '$P(i, j)$ è il minimo numero di elementi, presi fra i primi $i$, con somma esattamente $j$',
  }[modo]
  const base = { valore: `${s.v}[1]`, esiste: 'true', massimo: '1', minimo: '1' }[modo]
  const zero = { valore: '0', esiste: 'false', massimo: '−∞', minimo: '∞' }[modo]
  const cod = { valore: `max(T[i − 1, j], ${s.v}[i] + T[i − 1, j − ${s.p}[i]])`, esiste: `T[i − 1, j] or T[i − 1, j − ${s.p}[i]]`, massimo: `max(T[i − 1, j], 1 + T[i − 1, j − ${s.p}[i]])`, minimo: `min(T[i − 1, j], 1 + T[i − 1, j − ${s.p}[i]])` }[modo]
  const esatto = modo !== 'valore'
  const righe = [
    `function ${modo === 'valore' ? 'migliore' : modo === 'esiste' ? 'siPuò' : 'quanti'}(Int ${m}, Int ${s.p}[1..${n}]${s.v ? `, Int ${s.v}[1..${n}]` : ''}) → ${modo === 'esiste' ? 'Bool' : 'Int'}`,
    `  T = tabella [1..${n}, 0..${m}]`,
    ...(esatto ? [`  for i = 1, …, ${n} do T[i, 0] = [[0]]`, `  for j = 1, …, ${m} do`, `    if ${s.p}[1] == j then T[1, j] = ${base} else T[1, j] = [[1]]`] : [`  for j = 0, …, ${m} do`, `    if [[0]] then T[1, j] = 0 else T[1, j] = [[1]]`]),
    `  for i = 2, …, ${n} do`,
    `    for j = ${esatto ? 1 : 0}, …, ${m} do`,
    `      if ${s.p}[i] > j then`,
    '        T[i, j] = [[2]]',
    '      else',
    '        T[i, j] = [[3]]',
    '  return [[4]]',
  ]
  const buchi = [
    esatto ? [modo === 'esiste' ? 'true' : '0', modo === 'esiste' ? 'false' : zero, ...(modo === 'esiste' ? [] : ['1'])] : [`j < ${s.p}[1]`, `j > ${s.p}[1]`, `j < ${s.v}[1]`],
    esatto ? [zero, ...(modo === 'esiste' ? ['true'] : ['0', '1'])] : [base, '0', `${s.p}[1]`],
    ['T[i − 1, j]', `T[i, j − ${s.p}[i]]`, zero === '0' ? 'j' : zero],
    [cod, cod.replace(`T[i − 1, j − ${s.p}[i]]`, `T[i, j − ${s.p}[i]]`), cod.replace(modo === 'esiste' ? ' or ' : op, modo === 'esiste' ? ' and ' : op === 'max' ? 'min' : 'max')],
    [`T[${n}, ${m}]`, `T[1, ${m}]`, `T[${n}, 0]`],
  ].map((b) => mescola(r, b))
  const datiV = s.v ? ` e $${s.v} = ${q(v)}$` : ''
  const TeX = `P(i, j) = \\begin{cases} ${esatto ? `${modo === 'esiste' ? '\\text{true}' : '0'} & \\text{se } j = 0 \\\\ ${modo === 'esiste' ? '\\text{true}' : '1'} & \\text{se } i = 1,\\ j > 0,\\ ${s.p}[1] = j \\\\ ${modo === 'esiste' ? '\\text{false}' : zero.replace('∞', '\\infty').replace('−', '-')} & \\text{se } i = 1,\\ j > 0,\\ ${s.p}[1] \\ne j` : `0 & \\text{se } i = 1,\\ j < ${s.p}[1] \\\\ ${s.v}[1] & \\text{se } i = 1,\\ j \\ge ${s.p}[1]`} \\\\ P(i-1, j) & \\text{se } i > 1,\\ ${s.p}[i] > j \\\\ ${f(`i-1, j-${s.p}[i]`)} & \\text{altrimenti} \\end{cases}`
  return {
    titolo: s.titolo,
    testo: s.storia,
    passi: [
      { k: 'scelta', t: `Un’idea veloce sarebbe prendere sempre ${modo === 'valore' ? 'chi ha il rapporto migliore' : 'il numero più grande che ci sta'}. Funziona?`, ...mescola(r, ['No, può perdere la soluzione migliore. Serve la programmazione dinamica', 'Sì, basta ordinare prima', 'Sì, se i numeri sono interi', 'No, l’unica strada è provare tutti i sottoinsiemi']), punti: 1, perche: 'La scelta golosa non torna mai indietro e qui può sbagliare. Provare tutti i sottoinsiemi costa $\\Theta(2^n)$. La programmazione dinamica risolve ogni sottoproblema una volta sola.' },
      { k: 'scelta', t: 'Quali sottoproblemi conviene definire?', ...mescola(r, [def, `$P(i)$ è il risultato migliore che usa $${s.p}[i]$`, `$P(j)$ è il risultato usando una sola delle ${n} ${s.cosa}`, `$P(i, j)$ è il risultato usando $${s.p}[i]$ e $${s.p}[j]$`]), punti: 1, aiuto: 'Servono due informazioni, fino a dove si è scelto e quanto limite resta.', perche: `Con questa definizione la risposta al problema è $P(${n}, ${m})$.` },
      { k: 'scelta', t: `Quando $i > 1$ e $${s.p}[i] \\le j$, quanto vale $P(i, j)$?`, ...mescola(r, [`$${f(`i-1, j-${s.p}[i]`)}$`, `$${f(`i, j-${s.p}[i]`)}$`, `$${agg}P(i-1, j-${s.p}[i])$`.replace(/^\$P/, '$P'), `$${f('i-1, j-1')}$`]), punti: 1, aiuto: `Le possibilità sono due, non prendere l’elemento $i$ oppure prenderlo. Se lo prendi, quanto limite resta agli altri?`, perche: `O non si prende l’elemento $i$, e resta $P(i-1, j)$. Oppure lo si prende, e agli altri $i-1$ resta $j - ${s.p}[i]$. Con $P(i, \\dots)$ al posto di $P(i-1, \\dots)$ lo stesso elemento si potrebbe usare più volte.` },
      { k: 'celle', t: `Riempi la tabella con $${m} = ${K}$, $${s.p} = ${q(p)}$${datiV}. La prima riga c’è già.${modo === 'esiste' ? ' Scrivi V per vero e F per falso.' : ''}`, angolo: '$i \\backslash j$', colonne: Array.from({ length: K + 1 }, (_, j) => String(j)), righe: T.map((x, i) => ({ nome: `$${i + 1}$`, ok: x.map(segno), dati: i === 0 ? x.map(() => true) : undefined })), tasti: modo === 'esiste' ? ['V', 'F'] : modo === 'massimo' ? ['−∞'] : modo === 'minimo' ? ['∞'] : undefined, punti: 2, aiuto: `Per la riga $i$, finché $j < ${s.p}[i]$ si copia la riga sopra. Da lì in poi si confronta la cella sopra con quella ${s.p}[i] posti più a sinistra nella riga sopra.`, perche: `La risposta sta nell’ultima cella, $P(${p.length}, ${K}) = ${segno(T.at(-1)![K]).replace('∞', '\\infty').replace('V', '\\text{vero}').replace('F', '\\text{falso}')}$.` },
      { k: 'codice', t: 'Completa lo pseudocodice.', righe, buchi, punti: 2, perche: 'La tabella si riempie una riga alla volta, perché ogni riga usa solo quella sopra. La risposta è nell’ultima cella.' },
      { k: 'scelta', t: 'Quanto costa?', ...mescola(r, [`$\\Theta(${n} \\cdot ${m})$`, `$\\Theta(${n} + ${m})$`, `$\\Theta(${n} \\log ${m})$`, `$\\Theta(2^{${n}})$`]), punti: 1, perche: `La tabella ha $${n} \\times (${m} + 1)$ celle e ognuna si riempie in tempo costante, quindi $\\Theta(${n} \\cdot ${m})$.` },
    ],
    soluzione: `Si usa la programmazione dinamica. ${def}.\n\nLa soluzione del problema è $P(${n}, ${m})$. I sottoproblemi si risolvono in ordine di $i$.\n\n$$${TeX}$$\n\nL’algoritmo salva le soluzioni in una tabella.\n\n\`\`\`\n${riempi(righe, buchi).join('\n')}\n\`\`\`\n\nLe celle sono $${n} \\times (${m} + 1)$ e ognuna richiede tempo costante, quindi il costo è $\\Theta(${n} \\cdot ${m})$.`,
  }
}

/** Lo zaino eseguito a mano, con le due tabelle. */
function zainoTabella(r: Rng): Svolgimento {
  let p: number[]
  let v: number[]
  let T: number[][]
  let B: boolean[][]
  const K = r.int(8, 10)
  const n = 4
  do {
    p = r.shuffle(distinctInts(r, n, 1, 7))
    v = Array.from({ length: n }, () => r.int(2, 40) / (r.next() < 0.5 ? 1 : 2))
    T = tabella('valore', p, v, K) as number[][]
    B = T.map((x, i) => x.map((y, j) => (i ? y !== T[i - 1][j] : j >= p[0])))
  } while (p.reduce((a, b) => a + b) <= K || T[3][K] === T[0][K] || new Set(T[3]).size < 5 || T[3][K] === T[1][K])
  const strada: { i: number; c: number; b: boolean }[] = []
  let c = K
  for (let i = n; i > 0; i--) {
    strada.push({ i, c, b: B[i - 1][c] })
    if (B[i - 1][c]) c -= p[i - 1]
  }
  const scelti = strada.filter((x) => x.b).map((x) => x.i).reverse()
  const tab = (M: string[][]) => `| $i \\backslash j$ | ${M[0].map((_, j) => j).join(' | ')} |\n|${'---|'.repeat(K + 2)}\n${M.map((x, i) => `| ${i + 1} | ${x.join(' | ')} |`).join('\n')}`
  return {
    titolo: 'Lo zaino riempito a mano',
    testo: `Uno zaino ha capienza **${K}**. Ci sono ${n} oggetti.\n\n| oggetto | ${p.map((_, i) => i + 1).join(' | ')} |\n|${'---|'.repeat(n + 1)}\n| peso | ${p.join(' | ')} |\n| valore | ${v.map(virg).join(' | ')} |\n\nMostra come la programmazione dinamica trova il valore massimo di un insieme di oggetti che pesa al più ${K}. Riempi la matrice dei valori e spiega a che cosa serve la matrice booleana.`,
    passi: [
      { k: 'scelta', t: 'Che cosa contiene $V[i, j]$?', ...mescola(r, ['Il valore massimo con i primi $i$ oggetti e uno zaino di capienza $j$', 'Il valore dell’oggetto $i$ se pesa $j$', 'Il peso massimo con $i$ oggetti di valore $j$', 'Il valore massimo usando esattamente $i$ oggetti']), punti: 1, perche: `La risposta è $V[${n}, ${K}]$, con tutti gli oggetti e tutta la capienza.` },
      { k: 'celle', t: 'Riempi la matrice dei valori. La prima riga c’è già.', angolo: '$i \\backslash j$', colonne: Array.from({ length: K + 1 }, (_, j) => String(j)), righe: T.map((x, i) => ({ nome: `$${i + 1}$`, ok: x.map(virg), dati: i === 0 ? x.map(() => true) : undefined })), punti: 4, aiuto: `$V[i, j] = \\max\\{V[i-1, j],\\; v_i + V[i-1, j - p_i]\\}$ quando $j \\ge p_i$. Altrimenti si copia la cella sopra.`, perche: `Il valore massimo è ${virg(T[3][K])}.` },
      { k: 'scelta', t: 'A che cosa serve la matrice booleana $B$?', ...mescola(r, ['$B[i, j]$ dice se l’oggetto $i$ è stato preso nella soluzione di $V[i, j]$, e serve a ricostruire quali oggetti prendere', '$B[i, j]$ dice se la cella $V[i, j]$ è già stata calcolata', '$B[i, j]$ dice se l’oggetto $i$ pesa meno di $j$', '$B[i, j]$ dice se lo zaino è pieno']), punti: 1, perche: 'La matrice dei valori dà solo il numero. Per sapere quali oggetti prendere si torna indietro lungo $B$.' },
      { k: 'celle', t: `Torna indietro da $B[${n}, ${K}]$. Per ogni oggetto scrivi quanta capienza resta quando lo si controlla e se viene preso, con V o F.`, angolo: 'oggetto', colonne: strada.map((x) => String(x.i)), righe: [{ nome: 'capienza', ok: strada.map((x) => String(x.c)) }, { nome: 'preso', ok: strada.map((x) => segno(x.b)) }], tasti: ['V', 'F'], punti: 2, aiuto: 'Un oggetto è preso se la sua cella è diversa da quella subito sopra. In quel caso la capienza cala del suo peso.', perche: `Si prendono gli oggetti ${elenco(scelti)}, che pesano ${scelti.reduce((a, i) => a + p[i - 1], 0)} e valgono ${virg(scelti.reduce((a, i) => a + v[i - 1], 0))}.` },
    ],
    soluzione: `Si considerano i sottoproblemi $P(i, j)$, cioè il valore massimo che si può ottenere con i primi $i$ oggetti e uno zaino di capienza $j$.\n\n$$P(i, j) = \\begin{cases} 0 & \\text{se } i = 1,\\ j < p_1 \\\\ v_1 & \\text{se } i = 1,\\ j \\ge p_1 \\\\ P(i-1, j) & \\text{se } i > 1,\\ j < p_i \\\\ \\max\\{P(i-1, j),\\; v_i + P(i-1, j-p_i)\\} & \\text{se } i > 1,\\ j \\ge p_i \\end{cases}$$\n\nLa matrice dei valori si riempie riga per riga.\n\n${tab(T.map((x) => x.map(virg)))}\n\nLa matrice booleana ricorda se l’oggetto $i$ è stato preso.\n\n${tab(B.map((x) => x.map(segno)))}\n\nIl valore massimo è ${virg(T[3][K])}. Per sapere quali oggetti prendere si parte da $B[${n}, ${K}]$. Se vale vero l’oggetto si prende e la capienza cala del suo peso, poi si sale di una riga. Si prendono gli oggetti ${elenco(scelti)}.`,
  }
}

/* altri problemi di programmazione dinamica, con una struttura diversa dallo zaino */
const dinamica: ((r: Rng) => Svolgimento)[] = [
  // due limiti insieme
  (r) => {
    const n = 4
    const [H, P] = [r.int(7, 10), r.int(7, 10)]
    const h = ints(r, n, 2, 6)
    const p = ints(r, n, 2, 6)
    let best = 0
    for (let s = 0; s < 1 << n; s++) {
      const c = Array.from({ length: n }, (_, i) => i).filter((i) => (s >> i) & 1)
      if (c.reduce((a, i) => a + h[i], 0) <= H && c.reduce((a, i) => a + p[i], 0) <= P) best = Math.max(best, c.length)
    }
    return progetto(r, {
      titolo: 'Una pila con due limiti',
      testo: 'Si vogliono impilare più oggetti possibile, scegliendoli fra $n$. L’oggetto $i$ è alto $h[i]$ e pesa $p[i]$. La pila non può superare né l’altezza $H$ né il peso $P$. Progetta un algoritmo che, dati i vettori di interi $h[1..n]$ e $p[1..n]$ e gli interi $H$ e $P$, restituisce il massimo numero di oggetti.',
      idea: { t: 'Quali sottoproblemi servono?', opz: ['$T(i, j, k)$, il massimo numero di oggetti presi fra i primi $i$, con altezza al più $j$ e peso al più $k$', '$T(i, j)$, il massimo con i primi $i$ oggetti e altezza al più $j$', '$T(j, k)$, il massimo con altezza $j$ e peso $k$', 'Due problemi separati, uno per l’altezza e uno per il peso'], perche: 'I limiti sono due e vanno rispettati insieme, quindi servono due indici oltre a quello degli oggetti. La risposta è $T(n, H, P)$.', aiuto: 'È uno zaino con due capienze.' },
      prove: [{ k: 'numero', t: `Prova con $h = ${q(h)}$, $p = ${q(p)}$, $H = ${H}$ e $P = ${P}$. Quanti oggetti si possono impilare al massimo?`, ok: best, ...p0, perche: `Al massimo ${best}.` }],
      righe: ['function impila(Int h[1..n], Int p[1..n], Int H, Int P) → Int', '  T = tabella [1..n, 0..H, 0..P]', '  for j = 0, …, H do', '    for k = 0, …, P do', '      if h[1] > j [[0]] p[1] > k then T[1, j, k] = 0', '      else T[1, j, k] = [[1]]', '  for i = 2, …, n do', '    for j = 0, …, H do', '      for k = 0, …, P do', '        if h[i] > j [[0]] p[i] > k then', '          T[i, j, k] = T[i − 1, j, k]', '        else', '          T[i, j, k] = max(T[i − 1, j, k], [[2]])', '  return T[n, H, P]'],
      buchi: [['or', 'and'], ['1', '0', 'h[1]'], ['1 + T[i − 1, j − h[i], k − p[i]]', '1 + T[i − 1, j − h[i], k]', '1 + T[i, j − h[i], k − p[i]]']],
      spiega: 'Basta che un solo limite sia superato perché l’oggetto non entri, quindi serve `or`. Se entra, consuma insieme altezza e peso.',
      costi: [{ t: 'Quanto costa?', opz: ['$\\Theta(n \\cdot H \\cdot P)$', '$\\Theta(n \\cdot (H + P))$', '$\\Theta(n \\cdot H)$', '$\\Theta(2^n)$'], perche: 'La tabella ha $n \\times (H+1) \\times (P+1)$ celle, ognuna riempita in tempo costante, quindi $\\Theta(n \\cdot H \\cdot P)$.' }],
      racconto: 'Si usa la programmazione dinamica con i sottoproblemi $T(i, j, k)$, il massimo numero di oggetti scelti fra i primi $i$ con altezza totale al più $j$ e peso totale al più $k$. Con il solo primo oggetto il risultato è 1 se ci sta, 0 altrimenti. Per $i > 1$, se l’oggetto non rispetta uno dei due limiti si ha $T(i, j, k) = T(i-1, j, k)$. Altrimenti si sceglie il meglio fra lasciarlo e prenderlo, $\\max\\{T(i-1, j, k),\\; 1 + T(i-1, j - h[i], k - p[i])\\}$.',
    })
  },
  // pezzi illimitati
  (r) => {
    const minimo = r.next() < 0.6
    const v = r.pick([[4, 3], [5, 2], [5, 3, 2], [4, 3, 2], [6, 4, 1]])
    const K = r.int(8, 11)
    const T: number[][] = []
    v.forEach((w, i) => T.push(Array.from({ length: K + 1 }, () => 0)) && T[i].forEach((_, j) => {
      const nullo = minimo ? Infinity : -Infinity
      const sopra = i ? T[i - 1][j] : j === 0 ? 0 : nullo
      const con = j >= w ? 1 + T[i][j - w] : nullo
      T[i][j] = minimo ? Math.min(sopra, con) : Math.max(sopra, con)
    }))
    const n = v.length
    const inf = minimo ? '∞' : '−∞'
    return {
      titolo: minimo ? 'Il resto con meno monete' : 'Riempire con più pezzi possibile',
      testo: minimo ? 'Bisogna dare un resto $R$ usando il **minor numero** di monete. I tagli disponibili sono $T[1..n]$, tutti interi positivi, e di ogni taglio ci sono monete a volontà. Il sistema può non essere canonico. Progetta un algoritmo che restituisce il minimo numero di monete, oppure $\\infty$ se il resto non si può comporre.' : 'Per proteggere un oggetto fragile bisogna riempire **esattamente** un volume $R$ con pezzi di polistirolo. I formati disponibili hanno volumi $T[1..n]$, interi positivi, e di ognuno ci sono pezzi a volontà. Progetta un algoritmo che restituisce il **massimo** numero di pezzi che si possono usare, oppure $-\\infty$ se quel volume non si può comporre.',
      passi: [
        { k: 'scelta', t: 'Che differenza c’è con lo zaino classico?', ...mescola(r, ['Lo stesso pezzo si può usare più volte', 'I pezzi vanno presi in ordine', 'Il limite si può superare', 'Non serve una tabella']), punti: 1.5, perche: 'Nello zaino ogni oggetto si prende al più una volta. Qui dopo aver preso un pezzo se ne può prendere un altro uguale.' },
        { k: 'scelta', t: 'Quando $T[i] \\le j$, quanto vale $P(i, j)$?', ...mescola(r, [`$\\${minimo ? 'min' : 'max'}\\{P(i-1, j),\\; 1 + P(i, j-T[i])\\}$`, `$\\${minimo ? 'min' : 'max'}\\{P(i-1, j),\\; 1 + P(i-1, j-T[i])\\}$`, '$1 + P(i, j-T[i])$', `$\\${minimo ? 'min' : 'max'}\\{P(i-1, j),\\; T[i] + P(i, j-T[i])\\}$`]), punti: 1.5, aiuto: 'Dopo aver preso un pezzo di tipo $i$, quel tipo è ancora disponibile?', perche: 'Se si prende un pezzo di tipo $i$ resta da comporre $j - T[i]$, e il tipo $i$ si può usare ancora. Per questo si resta sulla riga $i$.' },
        { k: 'celle', t: `Riempi la tabella con $T = ${q(v)}$ e $R = ${K}$. La prima riga c’è già.`, angolo: '$i \\backslash j$', colonne: Array.from({ length: K + 1 }, (_, j) => String(j)), righe: T.map((x, i) => ({ nome: `$${i + 1}$`, ok: x.map(segno), dati: i === 0 ? x.map(() => true) : undefined })), tasti: [inf], punti: 2, aiuto: 'Nella prima riga c’è un numero solo dove $j$ è multiplo del primo taglio. Nelle altre si guarda la cella sopra e quella $T[i]$ posti a sinistra nella **stessa** riga.', perche: `La risposta è ${segno(T[n - 1][K])}.` },
        { k: 'codice', t: 'Completa lo pseudocodice.', righe: ['function pezzi(Int R, Int T[1..n]) → Int', '  M = tabella [1..n, 0..R]', '  for j = 0, …, R do', '    if [[0]] then M[1, j] = j/T[1] else M[1, j] = [[1]]', '  for i = 2, …, n do', '    for j = 0, …, R do', '      if T[i] > j then', '        M[i, j] = M[i − 1, j]', '      else', `        M[i, j] = ${minimo ? 'min' : 'max'}(M[i − 1, j], [[2]])`, '  return M[n, R]'], buchi: [['j mod T[1] == 0', 'j == T[1]', 'j ≥ T[1]'], [inf, '0', 'j'], ['1 + M[i, j − T[i]]', '1 + M[i − 1, j − T[i]]', 'T[i] + M[i, j − T[i]]']].map((b) => mescola(r, b)), punti: 2, perche: 'Con un solo taglio si compongono solo i suoi multipli. Le colonne vanno riempite da sinistra a destra, perché serve la cella $M[i, j - T[i]]$ della stessa riga.' },
        { k: 'scelta', t: 'Quanto costa?', ...mescola(r, ['$\\Theta(n \\cdot R)$', '$\\Theta(n + R)$', '$\\Theta(n \\cdot R^2)$', '$\\Theta(n \\log R)$']), punti: 1, perche: 'Ogni cella si riempie in tempo costante, anche se i pezzi sono illimitati. Le celle sono $n \\times (R + 1)$.' },
      ],
      soluzione: `Si usa la programmazione dinamica. $P(i, j)$ è il ${minimo ? 'minimo' : 'massimo'} numero di pezzi dei primi $i$ tipi con cui si compone esattamente $j$, oppure $${minimo ? '' : '-'}\\infty$ se non si può. La risposta è $P(n, R)$.\n\n$$P(i, j) = \\begin{cases} j/T[1] & \\text{se } i = 1 \\text{ e } T[1] \\text{ divide } j \\\\ ${minimo ? '' : '-'}\\infty & \\text{se } i = 1 \\text{ e non lo divide} \\\\ P(i-1, j) & \\text{se } i > 1,\\ T[i] > j \\\\ \\${minimo ? 'min' : 'max'}\\{P(i-1, j),\\; 1 + P(i, j-T[i])\\} & \\text{altrimenti} \\end{cases}$$\n\nNell’ultimo caso si resta sulla riga $i$, perché lo stesso tipo di pezzo si può usare ancora.\n\n\`\`\`\nfunction pezzi(Int R, Int T[1..n]) → Int\n  M = tabella [1..n, 0..R]\n  for j = 0, …, R do\n    if j mod T[1] == 0 then M[1, j] = j/T[1] else M[1, j] = ${inf}\n  for i = 2, …, n do\n    for j = 0, …, R do\n      if T[i] > j then\n        M[i, j] = M[i − 1, j]\n      else\n        M[i, j] = ${minimo ? 'min' : 'max'}(M[i − 1, j], 1 + M[i, j − T[i]])\n  return M[n, R]\n\`\`\`\n\nLe celle sono $n \\times (R + 1)$ e ognuna richiede tempo costante, quindi il costo è $\\Theta(n \\cdot R)$.`,
    }
  },
  // somma dentro un intervallo
  (r) => {
    let A: number[]
    let lo: number
    let hi: number
    const S = (a: number[], t: number, s = a.length): number => (t <= 0 ? 0 : s === 0 ? Infinity : Math.min(S(a, t, s - 1), a[s - 1] + S(a, t - a[s - 1], s - 1)))
    do {
      A = distinctInts(r, 4, 2, 12)
      lo = r.int(8, 18)
      hi = lo + r.int(0, 2)
    } while (S(A, lo) === Infinity)
    const best = S(A, lo)
    return progetto(r, {
      titolo: 'Una somma dentro un intervallo',
      testo: 'Dato un array $A[1..n]$ di numeri naturali positivi e due naturali $min \\le max$, progetta un algoritmo che dice se si possono scegliere alcuni elementi di $A$, in posizioni diverse, la cui somma stia fra $min$ e $max$, estremi compresi.',
      idea: { t: 'Quale quantità basta calcolare per rispondere?', opz: ['La più piccola somma che arriva almeno a $min$, e poi confrontarla con $max$', 'La somma di tutti gli elementi', 'Il numero di sottoinsiemi con somma $max$', 'La più grande somma che non supera $min$'], perche: 'Se la più piccola somma $\\ge min$ supera già $max$, nessun’altra può stare nell’intervallo. Se non lo supera, è lei la soluzione.' },
      prove: [{ k: 'numero', t: `Prova con $A = ${q(A)}$ e $min = ${lo}$. Qual è la più piccola somma che arriva almeno a $${lo}$?`, ok: best, ...p0, perche: `È ${best}, quindi con $max = ${hi}$ la risposta è ${best <= hi ? 'sì' : 'no'}.` }],
      righe: ['function sommaInIntervallo(Int A[1..n], Int min, Int max) → Bool', '  if min == 0 then', '    return [[0]]', '  S = tabella [1..n, 1..min]     ▷ S[s, t] è la minima somma ≥ t con i primi s', '  for t = 1, …, min do', '    if [[1]] then S[1, t] = A[1] else S[1, t] = ∞', '  for s = 2, …, n do', '    for t = 1, …, min do', '      if A[s] ≥ t then', '        S[s, t] = min(S[s − 1, t], [[2]])', '      else', '        S[s, t] = min(S[s − 1, t], [[3]])', '  return [[4]]'],
      buchi: [['true', 'false'], ['A[1] ≥ t', 'A[1] == t', 'A[1] ≤ t'], ['A[s]', '0', 't'], ['A[s] + S[s − 1, t − A[s]]', 'A[s] + S[s, t − A[s]]', 'S[s − 1, t − A[s]]'], ['S[n, min] ≤ max', 'S[n, min] == max', 'S[n, min] ≥ min']],
      spiega: 'Se $min = 0$ basta non scegliere niente. Quando $A[s] \\ge t$ l’elemento da solo arriva già al limite, quindi non serve aggiungere altro.',
      costi: [{ t: 'Quanto costa, se $min > 0$?', opz: ['$\\Theta(n \\cdot min)$', '$\\Theta(n \\cdot max)$', '$\\Theta(n \\log min)$', '$\\Theta(max - min)$'], perche: 'La tabella ha $n \\times min$ celle, ognuna riempita in tempo costante. Se $min = 0$ si risponde subito, in $O(1)$.' }],
      racconto: 'Si calcola la più piccola somma maggiore o uguale a $min$ e poi si controlla se supera $max$. I sottoproblemi sono $P(s, t)$, la minima somma $\\ge t$ che si ottiene scegliendo fra i primi $s$ elementi, oppure $\\infty$ se non ci si arriva. Con il solo primo elemento vale $A[1]$ se $A[1] \\ge t$. Per $s > 1$ si confronta $P(s-1, t)$, in cui $A[s]$ non si usa, con la scelta di usarlo. In quel caso, se $A[s] \\ge t$ la somma è $A[s]$, altrimenti è $A[s] + P(s-1, t - A[s])$.',
    })
  },
  // sottosequenza più lunga
  (r) => {
    const sale = r.next() < 0.6
    const V = ints(r, 7, 1, 20)
    const L: number[] = []
    V.forEach((x, i) => L.push(1 + Math.max(0, ...L.filter((_, j) => j < i && (sale ? V[j] <= x : V[j] >= x)))))
    const best = Math.max(...L)
    const op = sale ? '≤' : '≥'
    return progetto(r, {
      titolo: sale ? 'Panini sempre più pesanti' : 'La discesa più lunga',
      testo: sale ? 'A una fiera ci sono $n$ banchi in fila, e il banco $i$ vende un panino che pesa $V[i]$. Si cammina dal primo all’ultimo senza tornare indietro, e a ogni banco si può comprare oppure no. Ogni panino comprato deve pesare **almeno** quanto quello comprato prima. Progetta un algoritmo che, dato $V[1..n]$, restituisce il massimo numero di panini.' : 'Dato un array di numeri $V[1..n]$, si vuole la lunghezza della più lunga sottosequenza **non crescente**, cioè di indici $j_1 < j_2 < \\dots < j_k$ con $V[j_1] \\ge V[j_2] \\ge \\dots \\ge V[j_k]$. Gli indici possono non essere vicini. Progetta un algoritmo che la calcola.',
      idea: { t: 'Quale sottoproblema permette di aggiungere un elemento alla volta?', opz: ['$P(i)$, la lunghezza della più lunga sequenza valida che **termina** in posizione $i$', '$P(i)$, la lunghezza della più lunga sequenza nei primi $i$ elementi', '$P(i)$, il numero di elementi minori di $V[i]$', '$P(i, j)$, la somma degli elementi fra $i$ e $j$'], perche: 'Per sapere se $V[i]$ si può aggiungere bisogna conoscere l’ultimo elemento della sequenza. Fissando che termina in $i$ lo si conosce.' },
      prove: [{ k: 'celle', t: `Calcola $P(i)$ per $V = ${q(V)}$.`, angolo: '$i$', colonne: V.map((_, i) => String(i + 1)), righe: [{ nome: '$V[i]$', ok: V.map(String), dati: V.map(() => true) }, { nome: '$P(i)$', ok: L.map(String) }], ...p0, aiuto: `$P(i)$ è 1 più il massimo $P(j)$ fra gli indici $j < i$ con $V[j] ${sale ? '\\le' : '\\ge'} V[i]$. Se non ce ne sono vale 1.`, perche: `La risposta è il massimo della riga, ${best}.` }],
      righe: ['function sequenza(Int V[1..n]) → Int', '  P = array [1..n]; migliore = 0', '  for i = 1, …, n do', '    P[i] = [[0]]', '    for j = 1, …, [[1]] do', '      if [[2]] and P[j] + 1 > P[i] then', '        P[i] = P[j] + 1', '    migliore = max(migliore, P[i])', '  return [[3]]'],
      buchi: [['1', '0', 'P[i − 1]'], ['i − 1', 'n', 'i'], [`V[j] ${op} V[i]`, `V[j] ${sale ? '>' : '<'} V[i]`, 'V[j] == V[i]'], ['migliore', 'P[n]', 'n']],
      spiega: 'Una sequenza con il solo elemento $i$ è lunga 1. La sequenza più lunga può finire in qualsiasi posizione, quindi la risposta è il massimo e non $P[n]$.',
      costi: [{ t: 'Quanto costa?', opz: ['$\\Theta(n^2)$', '$\\Theta(n)$', '$\\Theta(n \\log n)$', '$\\Theta(2^n)$'], perche: 'Il ciclo interno fa $0 + 1 + \\dots + (n-1) = \\frac{n(n-1)}{2}$ giri, quindi $\\Theta(n^2)$.' }],
      racconto: `Si usa la programmazione dinamica con i sottoproblemi $P(i)$, la lunghezza della più lunga sequenza valida che termina in posizione $i$. L’ultimo elemento è $V[i]$, quindi quello prima può essere qualsiasi $V[j]$ con $j < i$ e $V[j] ${sale ? '\\le' : '\\ge'} V[i]$. Allora $P(i) = 1 + \\max\\{P(j) \\mid j < i,\\ V[j] ${sale ? '\\le' : '\\ge'} V[i]\\}$, e vale 1 se non c’è nessun $j$ adatto. La risposta è il massimo dei $P(i)$. Per stampare anche la sequenza si ricorda, per ogni $i$, quale $j$ ha dato il massimo.`,
    })
  },
]

/* ================================================= heap */
export function sistema(a: number[], c: number, i: number, su?: (i: number, j: number) => void) {
  for (;;) {
    let m = 2 * i + 1
    if (m >= c) return
    if (m + 1 < c && a[m + 1] > a[m]) m++
    if (a[i] >= a[m]) return
    ;[a[i], a[m]] = [a[m], a[i]]
    su?.(i, m)
    i = m
  }
}
export function togliMassimo(a: number[]) {
  const x = a.pop()!
  if (a.length) {
    a[0] = x
    sistema(a, a.length, 0)
  }
}
export function inserisci(a: number[], k: number) {
  a.push(k)
  for (let i = a.length - 1; i > 0; ) {
    const p = Math.floor((i - 1) / 2)
    if (a[p] >= a[i]) return
    ;[a[p], a[i]] = [a[i], a[p]]
    i = p
  }
}
const vistaHeap = (a: number[]) => heapTree(a.map((v, i) => ({ id: `h${i}`, v })), a.length)
const rigaH = (nome: string, a: number[], n = a.length) => ({ nome, ok: Array.from({ length: n }, (_, i) => (i < a.length ? String(a[i]) : '')) })
const indici = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1))
const heap: ((r: Rng) => Svolgimento)[] = [
  // heapify a mano
  (r) => {
    for (;;) {
      const A = r.shuffle(distinctInts(r, 7, 1, 40))
      const a = [...A]
      const scambi: [number, number][] = []
      const nota = (i: number, j: number) => void scambi.push([a[j], a[i]]) // valore che scende, valore che sale
      sistema(a, 7, 1, nota)
      sistema(a, 7, 2, nota)
      const meta = [...a]
      const prima = scambi.length
      sistema(a, 7, 0, nota)
      if (prima < 1 || scambi.length < prima + 2 || meta.join() === A.join()) continue
      const primo = A[1] < Math.max(A[3], A[4])
      return {
        titolo: 'Da un array qualsiasi a un max-heap',
        testo: `Considera l’array\n\n$${q(A)}$\n\nDescrivi come lo modifica la funzione \`heapify\`, che lo trasforma in un **max-heap** binario.`,
        figura: vistaHeap(A),
        passi: [
          { k: 'scelta', t: 'In che ordine lavora `heapify`?', ...mescola(r, ['Prima rende heap i due sottoalberi della radice, poi sistema la radice', 'Parte dalla radice e scende', 'Inserisce gli elementi uno alla volta', 'Ordina l’array in senso decrescente']), punti: 1.5, perche: '`fixHeap` funziona solo se i due sottoalberi sono già heap. Per questo si lavora dal basso.' },
          { k: 'numero', t: `Nel sottoalbero sinistro la radice è ${A[1]} e i figli sono ${A[3]} e ${A[4]}. Quale valore sta in posizione 2 dopo averlo sistemato?`, ok: meta[1], punti: 1, perche: primo ? `${A[1]} è più piccolo, quindi si scambia con il figlio **maggiore**, ${meta[1]}.` : `${A[1]} è già il più grande dei tre, quindi non si muove.` },
          { k: 'celle', t: 'Scrivi l’array quando tutti e due i sottoalberi della radice sono heap, prima di sistemare la radice.', colonne: indici(7), righe: [rigaH('', meta)], punti: 2, perche: `L’array è $${q(meta)}$.` },
          { k: 'celle', t: `Ora \`fixHeap\` sulla radice ${A[0]}. Scrivi l’array finale.`, colonne: indici(7), righe: [rigaH('', a)], punti: 2.5, aiuto: 'La radice scende scambiandosi ogni volta con il figlio maggiore, finché è più piccola di lui.', perche: `L’array finale è $${q(a)}$.` },
          { k: 'scelta', t: 'Quanto costa `heapify` su $n$ elementi?', ...mescola(r, ['$\\Theta(n)$', '$\\Theta(n \\log n)$', '$O(\\log n)$', '$\\Theta(n^2)$']), punti: 1, perche: 'La ricorrenza è $T(n) = 2T(n/2) + O(\\log n)$, che per il Master Theorem fa $\\Theta(n)$.' },
        ],
        soluzione: `\`heapify\` rende heap prima i due sottoalberi della radice e poi applica \`fixHeap\` alla radice, che scende scambiandosi con il figlio maggiore finché serve. L’array si legge come un albero, in cui i figli della posizione $i$ sono in $2i$ e $2i + 1$.\n\nGli scambi, in ordine, sono\n\n${scambi.map(([giu, su], i) => `${i + 1}. ${giu} scende e ${su} sale`).join('\n')}\n\nDopo aver sistemato i due sottoalberi l’array è $${q(meta)}$. Alla fine è $${q(a)}$.`,
      }
    }
  },
  // due deleteMax, oppure insert e deleteMax alternate
  (r) => {
    const due = r.next() < 0.55
    const n = due ? 9 : r.int(8, 10)
    const A = distinctInts(r, n, 1, 40)
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) sistema(A, n, i)
    const a = [...A]
    const ops = due ? ['deleteMax()', 'deleteMax()'] : r.pick([['deleteMax()', 'insert', 'insert', 'deleteMax()'], ['insert', 'deleteMax()', 'insert', 'deleteMax()']])
    const fatti = ops.map((o) => {
      if (o !== 'insert') {
        togliMassimo(a)
        return { nome: 'deleteMax()', dopo: [...a] }
      }
      let k = 0
      do k = r.int(5, 45)
      while (a.includes(k))
      inserisci(a, k)
      return { nome: `insert(${k})`, dopo: [...a] }
    })
    const max = Math.max(n, ...fatti.map((x) => x.dopo.length))
    return {
      titolo: due ? 'Due estrazioni da un max-heap' : 'Operazioni su un max-heap',
      testo: `Un max-heap binario è memorizzato nell’array\n\n$${q(A)}$\n\nSi eseguono in ordine ${fatti.map((x) => `\`${x.nome}\``).join(', ')}. Mostra come cambia l’array dopo ogni operazione.`,
      figura: vistaHeap(A),
      passi: [
        { k: 'scelta', t: 'Che cosa fa `deleteMax`?', ...mescola(r, ['Mette l’ultimo elemento al posto della radice e lo fa scendere', 'Toglie la radice e fa salire ogni volta il figlio maggiore, lasciando un buco in fondo', 'Toglie l’ultimo elemento dell’array', 'Sposta tutti gli elementi di un posto a sinistra']), punti: 1.5, perche: 'Così l’albero resta quasi completo e l’array senza buchi. Poi `fixHeap` rimette in ordine.' },
        ...fatti.map((x, i): Passo => ({ k: 'celle', t: `${i ? 'Poi' : 'Dopo'} \`${x.nome}\`, com’è l’array? Lascia vuote le posizioni in più.`, colonne: indici(max), righe: [rigaH('', x.dopo, max)], punti: (due ? 4.5 : 5.5) / fatti.length, aiuto: x.nome.startsWith('d') ? 'L’ultimo elemento va in posizione 1, poi scende scambiandosi con il figlio maggiore.' : 'Il nuovo elemento va in fondo, poi sale finché il padre è più piccolo. Il padre di $i$ è in $\\lfloor i/2 \\rfloor$.', perche: `L’array diventa $${q(x.dopo)}$.` })),
        { k: 'scelta', t: 'Quanto costa ognuna di queste operazioni su un heap di $n$ elementi?', ...mescola(r, ['$O(\\log n)$', '$O(1)$', '$\\Theta(n)$', '$O(n \\log n)$']), punti: due ? 2 : 1, perche: 'Un elemento si sposta al più lungo un cammino fra la radice e una foglia, e l’altezza è $\\Theta(\\log n)$.' },
      ],
      soluzione: `Nell’array i figli della posizione $i$ sono in $2i$ e $2i + 1$. \`deleteMax\` porta l’ultimo elemento nella radice e lo fa scendere scambiandolo con il figlio maggiore. ${due ? '' : '`insert` aggiunge l’elemento in fondo e lo fa salire finché il padre è più piccolo. '}\n\n${fatti.map((x) => `- Dopo \`${x.nome}\` l’array è $${q(x.dopo)}$.`).join('\n')}\n\nOgni operazione costa $O(\\log n)$.`,
    }
  },
  // gli m più grandi
  (r) => {
    const A = r.shuffle(distinctInts(r, 7, 1, 40))
    const log = r.next() < 0.5
    const [quanti, lim] = log ? ['i $\\lceil \\log_2 n \\rceil$ valori più grandi, in un nuovo array', '\\log n'] : ['gli $m$ numeri più grandi', 'm']
    const h = [...A]
    for (let i = 2; i >= 0; i--) sistema(h, 7, i)
    return progetto(r, {
      titolo: log ? 'I log n valori più grandi' : 'Gli m numeri più grandi',
      testo: `Dato un array di numeri $A[1..n]$${log ? '' : ' e un naturale $m$'}, progetta un algoritmo che ${log ? 'restituisce' : 'stampa'} ${quanti}. ${log ? 'Il costo deve essere migliore di $\\Theta(n \\log n)$.' : 'Deve essere efficiente quando $m$ è piccolo. In particolare, se $m < \\frac{n}{\\log n}$ il costo deve essere $O(n)$.'}`,
      idea: { t: 'Quale struttura dati conviene usare?', opz: ['Un max-heap costruito con `heapify`, da cui si estrae il massimo più volte', 'Un albero AVL in cui inserire tutti gli elementi', 'Un array ordinato con MergeSort', 'Una tabella hash con i valori come chiavi'], perche: 'Ordinare tutto, o inserire $n$ chiavi in un AVL, costa già $\\Theta(n \\log n)$. `heapify` costa solo $\\Theta(n)$, e dopo si paga solo per i massimi che servono davvero.' },
      prove: [{ k: 'celle', t: `Prova con $A = ${q(A)}$. Com’è l’array dopo \`heapify\`?`, colonne: indici(7), righe: [rigaH('', h)], ...p0, aiuto: 'Sistema prima la posizione 3, poi la 2, poi la 1.', perche: `Diventa $${q(h)}$, e il primo estratto è ${h[0]}.` }],
      righe: log ? ['function massimi(Array A[1..n]) → Array', '  M = array [1..⌈log n⌉]', '  [[0]]', '  for i = 1, …, [[1]] do', '    M[i] = [[2]]', '    [[3]]', '  return M'] : ['function massimi(Array A[1..n], Int m)', '  [[0]]', '  for i = 1, …, [[1]] do', '    print([[2]])', '    [[3]]'],
      buchi: [['heapify(A)', 'mergesort(A, 1, n)', 'fixHeap(A, n, 1)'], [log ? '⌈log n⌉' : 'm', 'n', log ? 'n/2' : 'm − 1'], ['findMax(A)', 'A[i]', 'deleteMax(A)'], ['deleteMax(A)', 'heapify(A)', 'i = i + 1']],
      spiega: 'Dopo aver letto il massimo bisogna toglierlo, e `deleteMax` rimette a posto l’heap. Richiamare `heapify` a ogni giro costerebbe ogni volta $\\Theta(n)$.',
      costi: [
        { t: `Quanto costa in tutto?`, opz: log ? ['$O(n + \\log^2 n)$', '$O(n \\log n)$', '$O(\\log^2 n)$', '$O(n \\log \\log n)$'] : ['$O(n + m \\log n)$', '$O(m \\cdot n)$', '$O(m \\log n)$', '$O(n \\log m)$'], perche: `\`heapify\` costa $\\Theta(n)$ e ognuna delle $${lim}$ \`deleteMax\` costa $O(\\log n)$, quindi in tutto $O(n + ${log ? '\\log^2 n' : 'm \\log n'})$.` },
        { t: log ? 'A quanto si semplifica?' : 'E se $m < \\frac{n}{\\log n}$?', opz: ['$O(n)$', '$O(n \\log n)$', '$O(\\log n)$', '$O(n^2)$'], perche: log ? '$\\log^2 n$ cresce meno di $n$, quindi resta $O(n)$.' : '$m \\log n < \\frac{n}{\\log n} \\cdot \\log n = n$, quindi in tutto $O(n)$.' },
      ],
      racconto: `Si trasforma l’array in un max-heap con \`heapify\`, che costa $\\Theta(n)$. Poi per $${log ? '\\lceil \\log n \\rceil' : 'm'}$ volte si legge il massimo, che sta nella radice, e lo si toglie con \`deleteMax\`.`,
    })
  },
]

/* ================================================= codifica di Huffman */
function huffman(r: Rng): Svolgimento {
  for (;;) {
    const n = r.int(5, 6)
    const car = r.pick(['abcdefgh', 'ijkxyzuv', 'mnopqrst']).slice(0, n).split('')
    const tagli = distinctInts(r, n - 1, 1, 24).map((x) => x * 4).sort((a, b) => a - b)
    const f = [...tagli, 100].map((x, i) => x - (tagli[i - 1] ?? 0)).map((x, i, a) => (i < n - 1 ? x + r.int(-1, 1) : x) && a[i])
    if (Math.min(...f) < 4 || Math.max(...f) > 45 || new Set(f).size < n) continue
    const { codes, merges } = huffmanCodes(car, f)
    // niente pareggi, altrimenti gli alberi possibili sarebbero più di uno
    const vivi = [...f]
    let pari = false
    for (const [a, b] of merges) {
      const o = ordina(vivi)
      if (o[0] === o[1] || o[1] === o[2]) pari = true
      vivi.splice(vivi.indexOf(a.f), 1)
      vivi.splice(vivi.indexOf(b.f), 1)
      vivi.push(a.f + b.f)
    }
    const lung = car.map((c) => codes[c].length)
    if (pari || new Set(lung).size < 2) continue
    const nome = (x: { f: number; c?: string }) => x.c || String(x.f)
    const medio = lung.reduce((t, l, i) => t + l * f[i], 0) / 100
    const fisso = Math.ceil(Math.log2(n))
    return {
      titolo: 'La codifica di Huffman passo per passo',
      testo: `Un documento contiene solo le lettere ${elenco(car)}, con queste frequenze.\n\n| lettera | ${car.join(' | ')} |\n|${'---|'.repeat(n + 1)}\n| frequenza | ${f.map((x) => `${x}%`).join(' | ')} |\n\nDescrivi come l’algoritmo di Huffman costruisce l’albero binario della codifica, e scrivi il codice di ogni lettera.`,
      passi: [
        { k: 'fila', t: 'Quali sono le prime due lettere che si uniscono?', ok: [merges[0][0].c!, merges[0][1].c!], insieme: true, punti: 1.5, perche: `Sono le due con frequenza più bassa, ${merges[0][0].c} e ${merges[0][1].c}.` },
        { k: 'fila', t: 'Scrivi in ordine le frequenze dei nodi che nascono, uno per ogni fusione.', ok: merges.map(([a, b]) => a.f + b.f), punti: 2.5, aiuto: 'Ogni nuovo nodo torna nella coda di priorità con la somma delle due frequenze, e può essere scelto di nuovo.', perche: merges.map(([a, b]) => `${nome(a)} e ${nome(b)} danno ${a.f + b.f}`).join(', ') + '.' },
        { k: 'celle', t: 'Scrivi il codice di ogni lettera. Il primo nodo estratto va a sinistra. Andando a sinistra si scrive 0, a destra 1.', colonne: car, righe: [{ nome: 'codice', ok: car.map((c) => codes[c]) }], allaLettera: true, punti: 2.5, aiuto: 'Conviene disegnare l’albero dall’alto. La radice è l’ultima fusione, e il figlio sinistro è quello con la frequenza più bassa.', perche: 'Il codice è il cammino dalla radice alla foglia. Le lettere rare stanno più in basso e hanno codici più lunghi.' },
        { k: 'numero', t: 'Quanti bit servono in media per ogni lettera?', ok: Math.round(medio * 100) / 100, punti: 1.5, aiuto: 'Moltiplica ogni frequenza per la lunghezza del suo codice e somma. Il 20% vale 0,20.', perche: `La media è ${virg(medio)} bit. Con codici tutti lunghi uguali ne servirebbero ${fisso}.` },
      ],
      soluzione: `Ogni lettera parte come un albero con un solo nodo, che ha come chiave la sua frequenza. A ogni passo si estraggono dalla coda di priorità i due alberi con frequenza minima e si uniscono sotto un nuovo nodo, con la somma delle frequenze.\n\n${merges.map(([a, b], i) => `${i + 1}. Si uniscono ${nome(a)} (${a.f}) e ${nome(b)} (${b.f}) in un nodo da ${a.f + b.f}.`).join('\n')}\n\nCon 0 verso sinistra e 1 verso destra i codici sono\n\n| lettera | ${car.join(' | ')} |\n|${'---|'.repeat(n + 1)}\n| codice | ${car.map((c) => codes[c]).join(' | ')} |\n\nIn media servono ${virg(medio)} bit per lettera. L’algoritmo costa $O(n \\log n)$ con una coda di priorità realizzata con un heap.`,
    }
  }
}

/* ================================================= algoritmi greedy */
const greedy: ((r: Rng) => Svolgimento)[] = [
  // rifornimenti
  (r) => {
    const max = r.int(8, 12)
    const d = Array.from({ length: 7 }, () => r.int(2, max - 1))
    let [res, f] = [max, 0]
    for (const x of d) {
      if (res < x) {
        res = max
        f++
      }
      res -= x
    }
    return progetto(r, {
      titolo: 'Fermarsi il meno possibile',
      testo: 'Un’auto fa $K$ chilometri con un litro e ha un serbatoio da $C$ litri. Lungo la strada ci sono le aree di sosta $0, 1, \\dots, n$, e fra l’area $i$ e la $i+1$ ci sono $d[i]$ chilometri. In tutte si può fare il pieno. L’auto parte dall’area 0 con il pieno e deve arrivare alla $n$. Progetta un algoritmo che calcola il minimo numero di soste, oppure $-1$ se è impossibile arrivare.',
      idea: { t: 'Quando conviene fermarsi?', opz: ['Solo quando con il carburante rimasto non si arriva all’area successiva', 'In ogni area di sosta', 'Quando il serbatoio è a metà', 'Nell’area più vicina a metà strada'], perche: 'Rimandare la sosta non fa mai danno. Più tardi ci si ferma, più strada si copre con il pieno successivo.' },
      prove: [{ k: 'numero', t: `Con un pieno si fanno ${max} km e le distanze sono $d = ${q(d)}$. Quante soste servono?`, ok: f, ...p0, perche: `Ne servono ${f}.` }],
      righe: ['function minSoste(Real d[0..n − 1], Real K, Real C) → Int', '  res = K · C          ▷ chilometri che si possono ancora fare', '  f = 0', '  for i = 0, …, n − 1 do', '    if [[0]] then', '      res = [[1]]', '      f = f + 1', '    res = [[2]]', '    if [[3]] then', '      return −1', '  return f'],
      buchi: [['res < d[i]', 'res > d[i]', 'res < K · C'], ['K · C', 'C', 'res + K · C'], ['res − d[i]', 'res − 1', 'd[i]'], ['res < 0', 'res == 0', 'res < d[i]']],
      spiega: 'Se anche con il pieno i chilometri rimasti diventano negativi, quel tratto è più lungo dell’autonomia e non c’è niente da fare.',
      costi: [{ t: 'Quanto costa?', opz: ['$\\Theta(n)$', '$\\Theta(n \\log n)$', '$\\Theta(n^2)$', '$O(\\log n)$'], perche: 'Un ciclo con $n$ giri di costo costante, quindi $\\Theta(n)$ quando la destinazione è raggiungibile.' }],
      racconto: 'Si usa una scelta greedy, fare il pieno solo quando non se ne può fare a meno. Una variabile tiene i chilometri che si possono ancora percorrere, all’inizio $K \\cdot C$. A ogni area si controlla se bastano per arrivare alla successiva. Se non bastano si fa il pieno e si conta una sosta. Se neanche con il pieno si arriva, il viaggio è impossibile.',
    })
  },
  // il maggior numero di pezzi
  (r) => {
    const T = ints(r, 7, 2, 12)
    const L = r.int(14, 26)
    const S = ordina(T)
    let [i, res] = [0, L]
    while (i < S.length && res >= S[i]) res -= S[i++]
    return progetto(r, {
      titolo: 'Il maggior numero di tagli',
      testo: 'Da una barra lunga $L$ si vogliono ricavare più pezzi possibile. Le lunghezze richieste sono $T[1..n]$, e ogni taglio accorcia la barra della lunghezza del pezzo. Progetta un algoritmo che restituisce il massimo numero di pezzi che si possono ottenere.',
      idea: { t: 'Quali pezzi conviene tagliare per primi?', opz: ['I più corti', 'I più lunghi', 'Quelli nell’ordine dato', 'Quelli di lunghezza media'], perche: 'Conta solo il numero di pezzi. In qualsiasi soluzione si può sostituire un pezzo con uno più corto non ancora usato, senza peggiorare.' },
      prove: [{ k: 'numero', t: `Prova con $L = ${L}$ e $T = ${q(T)}$. Quanti pezzi si ottengono?`, ok: i, ...p0, perche: `Tagliando in ordine ${elenco(S.slice(0, i))} si usano ${L - res} su ${L}.` }],
      righe: ['function maxPezzi(Int L, Int T[1..n]) → Int', '  [[0]]', '  i = 1', '  while [[1]] do', '    L = [[2]]', '    i = i + 1', '  return [[3]]'],
      buchi: [['ordina T in modo crescente', 'ordina T in modo decrescente', 'heapify(T)'], ['i ≤ n and L ≥ T[i]', 'L > 0', 'i ≤ n or L ≥ T[i]'], ['L − T[i]', 'L − 1', 'T[i]'], ['i − 1', 'i', 'n']],
      spiega: 'All’uscita dal ciclo `i` indica il primo pezzo che non ci sta, quindi quelli tagliati sono `i − 1`.',
      costi: [{ t: 'Quanto costa?', opz: ['$\\Theta(n \\log n)$', '$\\Theta(n)$', '$\\Theta(n \\cdot L)$', '$\\Theta(n^2)$'], perche: 'Domina l’ordinamento, $\\Theta(n \\log n)$. Il ciclo costa $O(n)$. Con un min-heap si pagano solo i pezzi estratti, $O(n + q \\log n)$ se se ne usano $q$.' }],
      racconto: 'Si ordinano le lunghezze in modo crescente e si tagliano i pezzi partendo dal più corto, finché quello che resta della barra basta per il successivo. È una scelta greedy corretta, perché scambiando un pezzo con uno più corto il numero di pezzi non cala mai.',
    })
  },
  // intervalli compatibili
  (r) => {
    const I = Array.from({ length: 6 }, () => {
      const s = r.int(1, 14)
      return [s, s + r.int(2, 6)] as [number, number]
    })
    const S = [...I].sort((a, b) => a[1] - b[1] || a[0] - b[0])
    const presi: [number, number][] = []
    for (const x of S) if (!presi.length || x[0] > presi.at(-1)![1]) presi.push(x)
    return progetto(r, {
      titolo: 'Più programmi possibile in un giorno',
      testo: 'Si vogliono guardare più programmi televisivi possibile nella stessa giornata. Il programma $i$ comincia all’istante $s_i$ e finisce a $e_i$, con $s_i < e_i$. Due programmi si possono vedere entrambi solo se uno comincia **dopo** che l’altro è finito. Progetta un algoritmo che, dato l’array degli intervalli, restituisce il massimo numero di programmi.',
      idea: { t: 'In che ordine conviene considerare i programmi?', opz: ['Dal primo che finisce', 'Dal primo che comincia', 'Dal più corto', 'Da quello che si sovrappone di meno'], perche: 'Chi finisce prima lascia più tempo libero per gli altri. Partendo da chi comincia prima, un programma lunghissimo potrebbe occupare tutta la giornata. Anche il più corto può mettersi in mezzo a due buoni.' },
      prove: [{ k: 'numero', t: `Prova con ${I.map((x) => `$[${x[0]}, ${x[1]}]$`).join(', ')}. Quanti se ne possono vedere?`, ok: presi.length, ...p0, aiuto: `In ordine di fine sono ${S.map((x) => `$[${x[0]}, ${x[1]}]$`).join(', ')}.`, perche: `Si scelgono ${presi.map((x) => `$[${x[0]}, ${x[1]}]$`).join(', ')}.` }],
      righe: ['function programmi(Array T[1..n]) → Int', '  ordina T per [[0]]', '  quanti = 0; fine = −∞', '  for i = 1, …, n do', '    if [[1]] then', '      quanti = quanti + 1', '      fine = [[2]]', '  return quanti'],
      buchi: [['istante di fine crescente', 'istante di inizio crescente', 'durata crescente'], ['T[i].inizio > fine', 'T[i].fine > fine', 'T[i].inizio < fine'], ['T[i].fine', 'T[i].inizio', 'fine + 1']],
      spiega: 'Un programma si sceglie solo se comincia dopo la fine dell’ultimo scelto.',
      costi: [{ t: 'Quanto costa?', opz: ['$\\Theta(n \\log n)$', '$\\Theta(n)$', '$\\Theta(n^2)$', '$\\Theta(2^n)$'], perche: 'Domina l’ordinamento, $\\Theta(n \\log n)$. Poi basta una scansione in $\\Theta(n)$.' }],
      racconto: 'Si ordinano i programmi per istante di fine e si scorrono in quell’ordine. Si sceglie un programma ogni volta che comincia dopo la fine dell’ultimo scelto. La scelta greedy è corretta perché, fra tutti i programmi che si possono vedere adesso, quello che finisce prima lascia il maggior tempo libero.',
    })
  },
  // abbinamenti lungo una linea
  (r) => {
    const n = 4
    const B = r.shuffle([...Array(n).fill(true), ...Array(n).fill(false)]) as boolean[]
    const a = B.flatMap((x, i) => (x ? [i + 1] : []))
    const b = B.flatMap((x, i) => (x ? [] : [i + 1]))
    const tot = a.reduce((t, x, i) => t + Math.abs(x - b[i]), 0)
    return progetto(r, {
      titolo: 'Coppie lungo una linea',
      testo: 'Su una linea ci sono $2n$ punti a distanza 1 uno dall’altro, $n$ bianchi e $n$ neri. Ogni punto bianco va collegato con un filo a un punto nero diverso. L’array di booleani $B[1..2n]$ dice quali sono bianchi. Progetta un algoritmo che calcola la quantità minima di filo necessaria.',
      idea: { t: 'Come conviene accoppiarli?', opz: ['Il primo bianco con il primo nero, il secondo con il secondo e così via', 'Ogni bianco con il nero più vicino ancora libero', 'Il primo bianco con l’ultimo nero', 'In qualsiasi modo, la somma non cambia'], perche: 'Se due fili si incrociassero, scambiando gli estremi la lunghezza totale non aumenterebbe. Accoppiandoli in ordine non ci sono incroci.' },
      prove: [{ k: 'numero', t: `Prova con ${B.map((x) => (x ? 'B' : 'N')).join(' ')}. Quanto filo serve?`, ok: tot, ...p0, perche: `I bianchi sono in ${elenco(a)} e i neri in ${elenco(b)}. La somma delle differenze è ${tot}.` }],
      righe: ['function filo(Bool B[1..2n]) → Int', '  Queue bianchi, neri', '  for j = 1, …, 2n do', '    if B[j] then bianchi.enqueue([[0]])', '    else neri.enqueue([[0]])', '  tot = 0', '  for j = 1, …, [[1]] do', '    tot = tot + [[2]]', '  return tot'],
      buchi: [['j', 'B[j]', '1'], ['n', '2n', 'n/2'], ['|bianchi.dequeue() − neri.dequeue()|', 'bianchi.dequeue() + neri.dequeue()', 'bianchi.dequeue() − neri.dequeue()']],
      spiega: 'Nelle code si mettono le posizioni. Il primo a entrare è il primo a uscire, quindi le coppie si formano in ordine. La distanza va presa in valore assoluto.',
      costi: [{ t: 'Quanto costa?', opz: ['$\\Theta(n)$', '$\\Theta(n \\log n)$', '$\\Theta(n^2)$', '$O(\\log n)$'], perche: 'Le operazioni sulle code costano $O(1)$, e i due cicli fanno $2n$ e $n$ giri.' }],
      racconto: 'Si accoppia l’$i$-esimo punto bianco con l’$i$-esimo nero, da sinistra a destra. Le posizioni dei due colori si mettono in due code FIFO. Poi si estraggono a due a due e si sommano le distanze.',
    })
  },
]

export const famiglieTecniche: Famiglia[] = [
  { id: 'dinamica', tipo: 3, nome: 'Programmazione dinamica', cap: [10], algo: 'knapsack', varianti: [zainoLike, ...dinamica] },
  { id: 'heap', tipo: 3, nome: 'Heap', cap: [8], algo: 'heapify', varianti: heap },
  { id: 'divide', tipo: 3, nome: 'Divide et impera', cap: [10, 2], algo: 'binary-search', varianti: divide },
  { id: 'zaino', tipo: 3, nome: 'Zaino a mano', cap: [10], algo: 'knapsack', varianti: [zainoTabella] },
  { id: 'huffman', tipo: 3, nome: 'Codifica di Huffman', cap: [10], algo: 'huffman', varianti: [huffman] },
  { id: 'greedy', tipo: 3, nome: 'Algoritmi greedy', cap: [10], algo: 'resto', varianti: greedy },
]
