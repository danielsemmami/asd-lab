import { distinctInts, ints } from '../../../lib/rng'
import type { Rng, TreeView } from '../../../lib/types'
import { inord, pre } from '../../../scritto/correggi'
import type { Famiglia, Nodo, Svolgimento } from '../../../scritto/tipi'
import { BST } from '../algorithms/trees'
import { alto, daBst, elenco, forma, mescola, progetto, q, quanti, vista } from './comune'

const p0 = { punti: 0 } // i punti delle prove li divide `progetto`
const ordina = (a: number[]) => [...a].sort((x, y) => x - y)

/* ================================================= algoritmi su liste */
const liste: ((r: Rng) => Svolgimento)[] = [
  // togliere da L1 le chiavi di L2, liste in disordine
  (r) => {
    const B = distinctInts(r, 2, 1, 9)
    const A = r.shuffle([...B, r.pick(B), ...ints(r, 3, 1, 12)])
    const C = A.filter((x) => !B.includes(x))
    return progetto(r, {
      titolo: 'Togliere da una lista le chiavi di un’altra',
      testo: `Progetta un algoritmo **ricorsivo** che, date due liste concatenate semplici $L_1$ e $L_2$ con chiavi intere in un ordine qualsiasi, tolga da $L_1$ tutte le chiavi che compaiono in $L_2$, senza modificare $L_2$. Analizza il costo nel caso ottimo e nel caso pessimo.`,
      idea: { t: 'Che cosa deve restituire la funzione ricorsiva?', opz: ['La testa della lista già ripulita, che può essere cambiata', 'Il numero di chiavi tolte', '`true` se la testa va tolta', 'Niente, basta modificare la lista'], perche: 'Se sparisce proprio il primo nodo, la lista ha una testa nuova. Restituendola, chi chiama può scrivere `L1.head = togli(L1.head, L2.head)`.' },
      prove: [{ k: 'fila', t: `Prova con $L_1 = ${q(A)}$ e $L_2 = ${q(B)}$. Che cosa resta in $L_1$?`, ok: C, segnaposto: 'separati da una virgola', ...p0, perche: `Restano solo le chiavi che non stanno in $L_2$, cioè $${q(C)}$.` }],
      righe: ['function togli(Node L1, Node L2) → Node', '  if L1 == NIL then', '    return NIL', '  else if cerca(L2, L1.key) then', '    return [[0]]', '  else', '    L1.next = [[1]]', '    return [[2]]', '', 'function cerca(Node L, Int x) → Bool', '  while L ≠ NIL and [[3]] do', '    L = L.next', '  return L ≠ NIL'],
      buchi: [['togli(L1.next, L2)', 'L1.next', 'togli(L1, L2.next)', 'NIL'], ['togli(L1.next, L2)', 'L1.next.next', 'togli(L1.next, L2.next)'], ['L1', 'L1.next', 'L2'], ['L.key ≠ x', 'L.key == x', 'L.next ≠ NIL']],
      spiega: 'Se la testa va tolta si restituisce il resto già ripulito, e il nodo sparisce perché nessuno lo punta più. Altrimenti il nodo resta e ci si riattacca dietro il resto ripulito. $L_2$ va sempre percorsa dall’inizio, perché non è ordinata.',
      costi: [
        { t: 'Con $|L_1| = m$ e $|L_2| = n$, quanto costa nel caso pessimo?', opz: ['$\\Theta(m \\cdot n)$', '$\\Theta(m + n)$', '$\\Theta(m)$', '$\\Theta(m \\log n)$'], perche: 'Se le due liste non hanno chiavi in comune ogni ricerca percorre tutta $L_2$, quindi $\\Theta(m \\cdot n)$.' },
        { t: 'E nel caso ottimo?', opz: ['$\\Theta(m)$', '$\\Theta(1)$', '$\\Theta(m \\cdot n)$', '$\\Theta(n)$'], perche: 'Nel caso ottimo $L_1$ contiene una sola chiave ripetuta, che sta in testa a $L_2$. Ogni ricerca costa $O(1)$ ma $L_1$ si percorre tutta, quindi $\\Theta(m)$.' },
      ],
      racconto: 'Le liste non sono ordinate, quindi per sapere se una chiave sta in $L_2$ bisogna cercarla dall’inizio. La funzione scorre $L_1$. Se la chiave del nodo corrente sta in $L_2$ restituisce il resto della lista già ripulito, e così salta il nodo. Altrimenti riattacca al nodo il resto ripulito e restituisce il nodo. Si invoca con `L1.head = togli(L1.head, L2.head)`, perché la testa può cambiare.',
    })
  },
  // liste ordinate, contare le chiavi di L1 che non stanno in L2
  (r) => {
    const conta = r.next() < 0.5
    const B = ordina(ints(r, 4, 1, 9))
    const A = ordina([...ints(r, 4, 1, 9), r.pick(B), r.pick(B)])
    const C = A.filter((x) => !B.includes(x))
    return progetto(r, {
      titolo: conta ? 'Quante chiavi mancano nell’altra lista' : 'Differenza fra due liste ordinate',
      testo: conta ? 'Progetta un algoritmo che, date due liste concatenate semplici $L_1$ e $L_2$ con interi in ordine **crescente**, restituisca il numero di elementi di $L_1$ che non compaiono in $L_2$, senza modificare le liste. Le ripetizioni si contano tutte. Il costo pessimo deve essere lineare nel numero totale di nodi.' : 'Progetta un algoritmo che, date due liste concatenate semplici $L_1$ e $L_2$ con interi in ordine **crescente**, tolga da $L_1$ tutti gli elementi che compaiono in $L_2$, senza modificare $L_2$. Il costo pessimo deve essere lineare nel numero totale di nodi.',
      idea: { t: 'Come si sfrutta il fatto che le liste sono ordinate?', opz: ['Si scorrono insieme, avanzando ogni volta in quella con la chiave più piccola', 'Per ogni nodo di $L_1$ si fa una ricerca binaria in $L_2$', 'Per ogni nodo di $L_1$ si scorre $L_2$ dall’inizio', 'Si uniscono le liste e si riordina tutto'], perche: 'È la stessa idea della Merge. La ricerca binaria non si può fare in una lista, perché per arrivare a metà bisogna passare da tutti i nodi prima.' },
      prove: [conta ? { k: 'numero', t: `Prova con $L_1 = ${q(A)}$ e $L_2 = ${q(B)}$. Che cosa restituisce?`, ok: C.length, ...p0, perche: `Le chiavi di $L_1$ che non stanno in $L_2$ sono ${C.length ? elenco(C) : 'nessuna'}.` } : { k: 'fila', t: `Prova con $L_1 = ${q(A)}$ e $L_2 = ${q(B)}$. Che cosa resta in $L_1$? Se non resta niente scrivi una barra.`, ok: C.length ? C : ['/'], ...p0, perche: C.length ? `Restano ${elenco(C)}.` : 'Tutte le chiavi compaiono anche in $L_2$.' }],
      righe: conta
        ? ['function conta(Node L1, Node L2) → Int', '  if L1 == NIL then', '    return 0', '  else if L2 == NIL or [[0]] then', '    return [[1]]', '  else if L1.key > L2.key then', '    return [[2]]', '  else', '    return [[3]]']
        : ['function togli(Node L1, Node L2) → Node', '  if L1 == NIL or L2 == NIL then', '    return [[0]]', '  else if L1.key == L2.key then', '    return [[1]]', '  else if L1.key > L2.key then', '    return [[2]]', '  else', '    L1.next = [[3]]', '    return L1'],
      buchi: conta
        ? [['L1.key < L2.key', 'L1.key > L2.key', 'L1.key == L2.key'], ['1 + conta(L1.next, L2)', 'conta(L1.next, L2)', '1 + conta(L1.next, L2.next)'], ['conta(L1, L2.next)', 'conta(L1.next, L2)', '1 + conta(L1, L2.next)'], ['conta(L1.next, L2)', 'conta(L1.next, L2.next)', '1 + conta(L1.next, L2)']]
        : [['L1', 'NIL', 'L2'], ['togli(L1.next, L2)', 'togli(L1.next, L2.next)', 'L1'], ['togli(L1, L2.next)', 'togli(L1.next, L2)', 'L1'], ['togli(L1.next, L2)', 'togli(L1, L2.next)', 'L1.next.next']],
      spiega: conta ? 'Se la chiave di $L_1$ è più piccola, in $L_2$ non può più comparire, quindi si conta. Con chiavi uguali si avanza solo in $L_1$, perché la stessa chiave può ripetersi.' : 'Se $L_2$ finisce, il resto di $L_1$ va bene così com’è. Con chiavi uguali si salta il nodo e si avanza solo in $L_1$, perché la stessa chiave può ripetersi.',
      costi: [
        { t: 'Con $|L_1| = m$ e $|L_2| = n$, quanto costa nel caso pessimo?', opz: ['$\\Theta(m + n)$', '$\\Theta(m \\cdot n)$', '$\\Theta(m \\log n)$', '$\\Theta(\\max(m, n) \\log n)$'], perche: 'Ogni chiamata avanza di un nodo in una delle due liste, quindi le chiamate sono al più $m + n$. Con chiavi alternate, come $1, 3, 5$ e $0, 2, 4$, si visitano davvero tutti i nodi e il costo è $\\Theta(m + n)$.' },
      ],
      racconto: `Le due liste sono ordinate, quindi si possono scorrere insieme come nella Merge. ${conta ? 'Se la chiave corrente di $L_1$ è minore di quella di $L_2$, non può comparire più avanti in $L_2$. Si conta e si avanza in $L_1$. Se è maggiore si avanza in $L_2$. Se sono uguali la chiave di $L_1$ non va contata e si avanza solo in $L_1$, perché potrebbe ripetersi.' : 'Se la chiave corrente di $L_1$ è maggiore di quella di $L_2$ si avanza in $L_2$. Se è minore il nodo resta e si avanza in $L_1$. Se sono uguali il nodo di $L_1$ si salta, restando fermi in $L_2$ perché la chiave potrebbe ripetersi.'}`,
    })
  },
  // palindroma
  (r) => {
    const [si, no] = [r.pick(['radar', 'anna', 'ossesso', 'kayak', 'ingegni', 'otto']), r.pick(['radio', 'antenna', 'canoa', 'banana', 'casse'])]
    const w = r.next() < 0.5 ? si : no
    let c = 0
    for (let i = 0, j = w.length - 1; ; i++, j--) {
      c++
      if (w[i] !== w[j] || i === j || i + 1 === j) break
    }
    return progetto(r, {
      titolo: 'Una parola palindroma in una lista',
      testo: 'Una lista **doppiamente concatenata** contiene una stringa, un carattere per nodo nel campo `char`, con i puntatori `next` e `prev`. Progetta un algoritmo che dice se la stringa è palindroma, cioè se si legge uguale nei due versi. La stringa vuota lo è. Analizza il costo ottimo e pessimo.',
      idea: { t: 'Come conviene procedere?', opz: ['Un puntatore parte dalla testa e uno dalla coda, e si vengono incontro', 'Si confronta ogni carattere con tutti gli altri', 'Si contano le lettere uguali', 'Si ordina la lista e si confrontano i vicini'], perche: 'Il primo carattere va confrontato con l’ultimo, il secondo con il penultimo e così via. Con `prev` si può tornare indietro.' },
      prove: [{ k: 'numero', t: `Prova con la parola «${w}». Quante coppie di caratteri si confrontano prima di avere la risposta?`, ok: c, ...p0, aiuto: 'Ci si ferma alla prima coppia diversa, oppure quando i puntatori si incontrano. Con un numero dispari di lettere quella centrale si confronta con sé stessa.', perche: w === si ? `Le coppie sono tutte uguali e ci si ferma quando i puntatori si incontrano, dopo ${c} confronti.` : `La prima coppia diversa arriva al confronto numero ${c}, e la risposta è no.` }],
      righe: ['function palindroma(List L) → Bool', '  if L.head == NIL then', '    return true', '  coda = L.head', '  while [[0]] do', '    coda = coda.next', '  return controlla(L.head, coda)', '', 'function controlla(Node a, Node b) → Bool', '  if a.char ≠ b.char then', '    return false', '  else if a == b or [[1]] then', '    return true', '  else', '    return [[2]]'],
      buchi: [['coda.next ≠ NIL', 'coda ≠ NIL', 'coda.prev ≠ NIL'], ['a.next == b', 'a.next == NIL', 'a.char == b.char'], ['controlla(a.next, b.prev)', 'controlla(a.next, b.next)', 'controlla(a.next, b)']],
      spiega: 'Il ciclo si ferma sull’ultimo nodo, non dopo. La ricorsione finisce quando i due puntatori sono sullo stesso nodo, con un numero dispari di caratteri, oppure su due nodi vicini.',
      costi: [
        { t: 'Quanto costa `palindroma` nel caso pessimo?', opz: ['$\\Theta(n)$', '$\\Theta(n^2)$', '$\\Theta(\\log n)$', '$\\Theta(1)$'], perche: 'Se la stringa è palindroma si percorre la lista una volta per trovare la coda e una per i confronti, quindi $\\Theta(n)$.' },
        { t: 'E nel caso ottimo, quando il primo e l’ultimo carattere sono già diversi?', opz: ['$\\Theta(n)$', '$\\Theta(1)$', '$\\Theta(\\log n)$', '$\\Theta(n/2)$ perché si fa metà lista, quindi meno di $\\Theta(n)$'], perche: 'I confronti finiscono subito, ma per trovare l’ultimo nodo bisogna comunque percorrere tutta la lista. Anche il caso ottimo è $\\Theta(n)$.' },
      ],
      racconto: 'Si cerca prima l’ultimo nodo, scorrendo la lista. Poi una funzione ausiliaria riceve un puntatore alla testa e uno alla coda. Se i caratteri sono diversi la risposta è no. Se i puntatori coincidono o sono su nodi vicini, tutte le coppie sono state controllate e la risposta è sì. Altrimenti si continua con il nodo successivo da una parte e quello precedente dall’altra.',
    })
  },
  // togliere i pari
  (r) => {
    const A = r.shuffle([...ints(r, 3, 1, 6).map((x) => 2 * x), ...ints(r, 3, 0, 6).map((x) => 2 * x + 1)])
    const doppia = r.next() < 0.5
    let n = 0
    const C = A.flatMap((x) => (x % 2 === 0 ? (n++, []) : doppia ? Array(n + 1).fill(x) : [x])) as number[]
    return progetto(r, {
      titolo: doppia ? 'Via i pari, e i dispari si moltiplicano' : 'Togliere i pari da una lista',
      testo: doppia ? 'Progetta un algoritmo **ricorsivo** che modifica una lista concatenata semplice di interi. Ogni elemento pari va eliminato, e ogni dispari va replicato tante volte quanti sono i pari che lo precedono, oltre a restare lui stesso.\n\nPer esempio $[4, 6, 7, 3, 2, 5]$ diventa $[7, 7, 7, 3, 3, 3, 5, 5, 5, 5]$.' : 'Progetta un algoritmo **ricorsivo** che modifica una lista concatenata semplice di interi eliminando ogni elemento pari.\n\nPer esempio $[4, 6, 7, 3, 2, 5]$ diventa $[7, 3, 5]$.',
      idea: { t: doppia ? 'Che informazione deve passare da una chiamata all’altra?' : 'Che cosa restituisce la chiamata su un nodo pari?', opz: doppia ? ['Quanti pari si sono incontrati finora', 'La lunghezza della lista', 'L’ultimo dispari incontrato', 'La somma dei pari'] : ['La lista che comincia dal nodo dopo, già ripulita', 'Il nodo stesso', '`NIL`', 'Il nodo precedente'], perche: doppia ? 'Per sapere quante copie fare serve il numero di pari già passati. È un parametro che cresce scendendo.' : 'Restituendo il resto già ripulito il nodo pari viene saltato, perché chi chiama non lo collega più.' },
      prove: [{ k: 'fila', t: `Prova con $${q(A)}$. Che lista si ottiene?`, ok: C, ...p0, perche: `Si ottiene $${q(C)}$.` }],
      righe: doppia
        ? ['function f(Node L, Int pari) → Node', '  if L == NIL then', '    return NIL', '  else if L.key mod 2 == 0 then', '    return [[0]]', '  else', '    L.next = [[1]]', '    while pari > 0 do', '      tmp = Node(L.key)', '      tmp.next = [[2]]', '      L = tmp', '      pari = pari − 1', '    return L']
        : ['function togliPari(Node L) → Node', '  if L == NIL then', '    return [[0]]', '  else if L.key mod 2 == 0 then', '    return [[1]]', '  else', '    L.next = [[2]]', '    return L'],
      buchi: doppia ? [['f(L.next, pari + 1)', 'f(L.next, pari)', 'L.next'], ['f(L.next, pari)', 'f(L.next, pari + 1)', 'f(L.next, 0)'], ['L', 'L.next', 'NIL']] : [['NIL', 'L.next', '0'], ['togliPari(L.next)', 'L.next', 'togliPari(L)'], ['togliPari(L.next)', 'L.next.next', 'L']],
      spiega: doppia ? 'Il contatore cresce solo sui pari. Le copie si inseriscono in testa, davanti al nodo, e la testa della lista diventa ogni volta la copia nuova.' : 'Sul pari si restituisce il resto ripulito. Sul dispari il nodo resta, e dietro di lui si attacca il resto ripulito.',
      costi: doppia
        ? [{ t: 'Quanto costa nel caso pessimo, con $n$ nodi?', opz: ['$\\Theta(n^2)$', '$\\Theta(n)$', '$\\Theta(n \\log n)$', '$\\Theta(2^n)$'], perche: 'Se la prima metà è tutta pari e la seconda tutta dispari, ognuno degli $n/2$ dispari viene copiato $n/2$ volte. Sono $\\Theta(n^2)$ nodi nuovi, e più di così non si può.' }, { t: 'E nel caso ottimo?', opz: ['$\\Theta(n)$', '$\\Theta(1)$', '$\\Theta(\\log n)$', '$\\Theta(n^2)$'], perche: 'La lista si percorre sempre tutta. Senza pari, oppure senza dispari, non si fanno copie e resta $\\Theta(n)$.' }]
        : [{ t: 'Qual è il costo, con $n$ nodi?', opz: ['$\\Theta(n)$ in ogni caso', '$O(1)$ nel caso ottimo e $\\Theta(n)$ nel pessimo', '$\\Theta(n^2)$ nel caso pessimo', '$\\Theta(\\log n)$'], perche: 'Ogni nodo si visita una volta sola e con lavoro costante. $T(n) = T(n-1) + \\Theta(1) = \\Theta(n)$ in ogni caso.' }],
      racconto: doppia ? 'La funzione riceve anche il numero di pari incontrati finora. Su un nodo pari restituisce il resto della lista, elaborato con il contatore aumentato di 1. Su un dispari elabora prima il resto, poi inserisce davanti al nodo tante copie quanti sono i pari già passati, e restituisce la nuova testa. Si invoca con `L.head = f(L.head, 0)`.' : 'Se la lista è vuota non c’è niente da fare. Se il primo nodo è pari si restituisce il resto della lista già ripulito. Se è dispari, si riattacca al nodo il resto ripulito e si restituisce il nodo. Si invoca con `L.head = togliPari(L.head)`, perché la testa può cambiare.',
    })
  },
  // il nodo in mezzo
  (r) => {
    const n = r.int(6, 9)
    const A = distinctInts(r, n, 1, 40)
    const m = Math.floor(n / 2)
    return progetto(r, {
      titolo: 'Il nodo in mezzo alla lista',
      testo: 'Progetta un algoritmo che toglie il nodo in mezzo a una lista concatenata **semplice**, percorrendola **una volta sola**. Se i nodi sono $n$ e $n$ è pari si può togliere uno qualsiasi dei due centrali.',
      idea: { t: 'Come si trova la metà senza contare prima i nodi?', opz: ['Con due puntatori, uno che avanza di un nodo e uno di due', 'Con una ricerca binaria sulla lista', 'Tornando indietro dalla coda', 'Dimezzando il numero di nodi'], perche: 'Quando il puntatore veloce arriva in fondo, quello lento ha fatto metà strada.' },
      prove: [{ k: 'numero', t: `Prova con $${q(A)}$ e l’algoritmo qui sotto. Quale chiave viene tolta?`, ok: A[m], ...p0, aiuto: 'I due puntatori partono insieme dalla testa. Il ciclo continua finché quello veloce può fare un salto da due.', perche: `Il puntatore lento fa ${m} passi e si ferma su ${A[m]}.` }],
      righe: ['function togliMezzo(List L)', '  if L.head == NIL or L.head.next == NIL then', '    L.head = NIL', '  else', '    prec = NIL', '    lento = L.head', '    veloce = L.head', '    while [[0]] do', '      prec = [[1]]', '      lento = lento.next', '      veloce = [[2]]', '    [[3]]'],
      buchi: [['veloce ≠ NIL and veloce.next ≠ NIL', 'veloce ≠ NIL', 'lento ≠ NIL'], ['lento', 'veloce', 'prec.next'], ['veloce.next.next', 'veloce.next', 'lento.next.next'], ['prec.next = lento.next', 'prec = lento.next', 'lento.next = prec']],
      spiega: 'Bisogna controllare sia `veloce` sia `veloce.next`, altrimenti con un numero pari di nodi si salta oltre la fine. In una lista semplice non si torna indietro, quindi il nodo precedente va ricordato.',
      costi: [{ t: 'Quanto costa?', opz: ['$\\Theta(n)$', '$\\Theta(n/2)$, meno di $\\Theta(n)$', '$\\Theta(\\log n)$', '$\\Theta(n^2)$'], perche: 'Il ciclo fa circa $n/2$ giri di costo costante, cioè $\\Theta(n)$. Le costanti non cambiano l’ordine.' }],
      racconto: 'Si usano due puntatori che partono dalla testa. A ogni giro quello lento avanza di un nodo e quello veloce di due. Quando il veloce arriva in fondo, il lento è a metà. Per staccare un nodo da una lista semplice serve il nodo precedente, che si ricorda in `prec`. Le liste con zero o un nodo si trattano a parte.',
    })
  },
  // una pila che conosce il suo minimo
  (r) => {
    let ops: (number | 'pop')[] = []
    let M: number[] = []
    let P: number[] = []
    // serve una sequenza in cui il minimo cambia più volte e almeno una volta torna quello di prima
    for (let giro = 0; giro < 200; giro++) {
      ops = [r.int(12, 20)]
      M = [ops[0] as number]
      P = [...M]
      let tornato = false
      while (ops.length < 7) {
        if (P.length > 1 && r.next() < 0.35) {
          ops.push('pop')
          if (P.pop() === M.at(-1)) {
            M.pop()
            tornato = true
          }
        } else {
          const x = r.int(1, 20)
          ops.push(x)
          P.push(x)
          if (!M.length || M.at(-1)! >= x) M.push(x)
        }
      }
      if (M.length >= 2 && P.length > M.length && tornato) break
    }
    return progetto(r, {
      titolo: 'Una pila che conosce il suo minimo',
      testo: 'Una pila $S_1$ di interi offre `push`, `pop`, `top` e `isempty` in $O(1)$. Si vuole conoscere in ogni momento il valore minimo contenuto in $S_1$, sempre in $O(1)$, con l’aiuto di una seconda pila $S_2$ che abbia in cima quel minimo. Scrivi le due operazioni `push2(S1, S2, x)` e `pop2(S1, S2)`.',
      idea: { t: 'Che cosa conviene tenere in $S_2$?', opz: ['I minimi successivi, dal primo inserito all’attuale', 'Una copia ordinata di tutta $S_1$', 'Solo il minimo attuale, sostituendolo ogni volta', 'I valori che sono usciti da $S_1$'], perche: 'Quando il minimo esce serve sapere qual era quello di prima, senza cercarlo. Tenendoli impilati è già lì sotto.' },
      prove: [{ k: 'fila', t: `Partendo da pile vuote si eseguono ${ops.map((o) => (o === 'pop' ? '`pop2`' : `\`push2(${o})\``)).join(', ')}. Che cosa c’è in $S_2$ alla fine, dal fondo alla cima?`, ok: M, ...p0, aiuto: 'Un valore entra in $S_2$ solo se è minore o uguale a quello in cima. Esce quando esce lo stesso valore da $S_1$.', perche: `In $S_1$ restano ${elenco(P)} e in $S_2$ ${elenco(M)}. Il minimo è ${M.at(-1)}.` }],
      righe: ['function push2(Stack S1, Stack S2, Int x)', '  push(S1, x)', '  if isempty(S2) or [[0]] then', '    push(S2, [[1]])', '', 'function pop2(Stack S1, Stack S2) → Int', '  if not isempty(S1) and [[2]] then', '    pop(S2)', '  return pop(S1)'],
      buchi: [['top(S2) ≥ x', 'top(S2) > x', 'top(S1) ≥ x'], ['x', 'top(S2)', 'pop(S1)'], ['top(S1) == top(S2)', 'top(S1) > top(S2)', 'isempty(S2)']],
      spiega: 'Serve $\\ge$ e non $>$. Se lo stesso minimo entra due volte in $S_1$ deve entrare due volte anche in $S_2$, altrimenti alla prima `pop2` il minimo andrebbe perso.',
      costi: [{ t: 'Quanto costano le due operazioni?', opz: ['$O(1)$ tutte e due', '$O(1)$ la `push2` e $O(n)$ la `pop2`', '$O(\\log n)$ tutte e due', '$O(n)$ tutte e due'], perche: 'Ognuna fa un numero fisso di operazioni sulle pile, che costano $O(1)$.' }],
      racconto: 'In $S_2$ si impilano i minimi via via che cambiano. Quando si inserisce $x$, se è minore o uguale al valore in cima a $S_2$ diventa il nuovo minimo e si impila anche lì. Quando si toglie un valore da $S_1$, se è uguale a quello in cima a $S_2$ il minimo sta uscendo, e si toglie anche da $S_2$. Sotto c’è già il minimo precedente.',
    })
  },
]

/* ================================================= algoritmi su alberi */
type Gen = { k: number; f: Gen[] }
function vistaG(n: Gen): TreeView {
  const nodes: TreeView['nodes'] = {}
  let i = 0
  const giro = (x: Gen): string => {
    const id = `g${i++}`
    nodes[id] = { id, label: x.k, children: [] }
    nodes[id].children = x.f.map(giro)
    return id
  }
  return { kind: 'tree', nodes, roots: [giro(n)] }
}
function generico(r: Rng, n: number, max: number): Gen {
  const nodi: Gen[] = [{ k: r.int(1, max), f: [] }]
  while (nodi.length < n) {
    const padre = r.pick(nodi.filter((x) => x.f.length < 3))
    const x = { k: r.int(1, max), f: [] }
    padre.f.push(x)
    nodi.push(x)
  }
  return nodi[0]
}
const foglia = (n?: Nodo) => !!n && !n.s && !n.d
const casuale = (r: Rng, n: number, max = 30) => forma(r, distinctInts(r, n, 1, max))!
const nDiNodi = 'Ogni nodo si visita una volta sola con lavoro costante, quindi $\\Theta(n)$ in ogni caso.'
const costoFisso = [{ t: 'Quanto costa, con $n$ nodi?', opz: ['$\\Theta(n)$ in ogni caso', '$O(\\log n)$', '$O(1)$ nel caso ottimo e $\\Theta(n)$ nel pessimo', '$\\Theta(n^2)$ nel caso pessimo'], perche: nDiNodi }]

const alberi: ((r: Rng) => Svolgimento)[] = [
  // specchio
  (r) => {
    const T = casuale(r, r.int(6, 7), 20)
    const sp = (n?: Nodo): Nodo | undefined => (n ? { k: n.k, ...(n.d ? { s: sp(n.d) } : {}), ...(n.s ? { d: sp(n.s) } : {}) } : undefined)
    return progetto(r, {
      titolo: 'L’albero allo specchio',
      testo: 'Progetta un algoritmo che, dato un albero binario $T$, costruisce un **nuovo** albero $T\'$ uguale a $T$ visto allo specchio, con destra e sinistra scambiate in ogni nodo. L’albero $T$ non deve cambiare. Analizza il costo.',
      figura: vista(T),
      idea: { t: 'Come si costruisce lo specchio di un albero con radice $x$?', opz: ['Una copia di $x$ con a sinistra lo specchio del suo sottoalbero destro, e viceversa', 'Si scambiano le chiavi dei due figli di $x$', 'Si visita l’albero in-ordine al contrario e si reinseriscono le chiavi', 'Si copia l’albero e si inverte l’ordine delle foglie'], perche: 'Scambiare solo i figli non basta, bisogna ripetere lo scambio in tutto il sottoalbero. Lo fa la ricorsione.' },
      prove: [{ k: 'fila', t: 'Scrivi il pre-ordine dello specchio dell’albero in figura.', ok: pre(sp(T)), ...p0, aiuto: 'È come visitare l’albero di partenza in pre-ordine, andando però prima a destra e poi a sinistra.', perche: `Il pre-ordine dello specchio è ${elenco(pre(sp(T)))}. È il post-ordine di $T$ letto al contrario.` }],
      righe: ['function specchio(Node T) → Node', '  if T == NIL then', '    return [[0]]', '  else', '    x = [[1]]', '    x.left = [[2]]', '    x.right = [[3]]', '    return x'],
      buchi: [['NIL', 'T', '0'], ['Node(T.key)', 'T', 'T.left'], ['specchio(T.right)', 'specchio(T.left)', 'T.right'], ['specchio(T.left)', 'specchio(T.right)', 'T.left']],
      spiega: 'Serve un nodo nuovo, perché con `x = T` si modificherebbe l’albero di partenza. Se i nodi hanno anche il puntatore al padre, dopo ogni assegnamento va sistemato pure quello.',
      costi: costoFisso,
      racconto: 'Un algoritmo ricorsivo segue la definizione. Lo specchio di un albero vuoto è vuoto. Altrimenti si crea una copia della radice, le si dà come figlio sinistro lo specchio del sottoalbero destro e come figlio destro lo specchio del sottoalbero sinistro.',
    })
  },
  // un albero generico è una lista?
  (r) => {
    const si = r.next() < 0.4
    const T = si ? [3, 7, 1, 5].reduceRight<Gen[]>((f, k) => [{ k, f }], [])[0] : generico(r, 7, 20)
    const visita = (n: Gen): [boolean, number] => (n.f.length > 1 ? [false, 2] : n.f.length ? (([a, b]) => [a, b + 1] as [boolean, number])(visita(n.f[0])) : [true, 1])
    const [esito] = visita(T)
    return progetto(r, {
      titolo: 'Un albero che in realtà è una lista',
      testo: 'Un albero **non binario** è rappresentato con due puntatori per nodo, `first` al primo figlio e `next` al fratello successivo. Progetta un algoritmo ricorsivo che restituisce `true` se e solo se l’albero è una lista, cioè se ogni nodo ha al massimo un figlio. L’albero vuoto conta come lista. Analizza il costo ottimo e pessimo.',
      figura: vistaG(T),
      idea: { t: 'Con questa rappresentazione, come si capisce che un nodo ha più di un figlio?', opz: ['Il suo primo figlio ha un fratello, cioè `next ≠ NIL`', 'Il campo `first` è diverso da `NIL`', 'Ha un puntatore `right`', 'Bisogna contare tutti i nodi'], perche: 'I figli di un nodo sono in lista, il primo puntato da `first` e gli altri raggiunti con `next`. Se il primo ha un `next`, i figli sono almeno due.' },
      prove: [{ k: 'scelta', t: 'Che cosa restituisce sull’albero in figura?', ...mescola(r, esito ? ['`true`', '`false`'] : ['`false`', '`true`']), ...p0, perche: esito ? 'Ogni nodo ha al massimo un figlio.' : 'C’è almeno un nodo con due figli.' }],
      righe: ['function èLista(Node T) → Bool', '  if T == NIL then', '    return [[0]]', '  else if [[1]] then', '    return false', '  else', '    return [[2]]'],
      buchi: [['true', 'false'], ['T.next ≠ NIL', 'T.first ≠ NIL', 'T.first == NIL'], ['èLista(T.first)', 'èLista(T.next)', 'true']],
      spiega: 'Un nodo con un fratello ha un padre con almeno due figli, e tanto basta per dire di no. Se nessuno ha fratelli si continua a scendere sul primo figlio.',
      costi: [
        { t: 'Quanto costa nel caso pessimo, con $n$ nodi?', opz: ['$\\Theta(n)$', '$\\Theta(\\log n)$', '$\\Theta(1)$', '$\\Theta(n^2)$'], perche: 'Se l’albero è una lista vanno controllati tutti i nodi, quindi $\\Theta(n)$.' },
        { t: 'E nel caso ottimo?', opz: ['$O(1)$', '$\\Theta(n)$', '$\\Theta(\\log n)$', '$\\Theta(h)$'], perche: 'Se la radice ha già due figli si risponde subito, in $O(1)$.' },
      ],
      racconto: 'Un nodo ha più di un figlio quando il suo primo figlio ha un fratello. Si scende quindi lungo i primi figli, partendo dalla radice. Appena si trova un nodo con `next` diverso da `NIL` la risposta è no. Se si arriva in fondo la risposta è sì.',
    })
  },
  // nodi a profondità k, o foglie a profondità almeno k
  (r) => {
    const T = casuale(r, r.int(8, 10))
    const foglie = r.next() < 0.5
    const k = r.int(2, Math.max(2, alto(T) - (foglie ? 1 : 0)))
    const f = (n: Nodo | undefined, h: number): number => (!n ? 0 : foglie ? (foglia(n) && h === 0 ? 1 : f(n.s, Math.max(0, h - 1)) + f(n.d, Math.max(0, h - 1))) : h === 0 ? 1 : f(n.s, h - 1) + f(n.d, h - 1))
    return progetto(r, {
      titolo: foglie ? 'Le foglie da una certa profondità in giù' : 'I nodi a una certa profondità',
      testo: `Progetta un algoritmo che, dato un albero binario $T$ e un intero positivo $k$, restituisce ${foglie ? 'il numero di **foglie** a profondità maggiore o uguale a $k$' : 'il numero di nodi a profondità **esattamente** $k$'}. La radice ha profondità 0. Analizza il costo ottimo e pessimo.`,
      figura: vista(T),
      idea: { t: 'Come si tiene conto della profondità senza salvarla nei nodi?', opz: ['Si passa $k$ come parametro e lo si abbassa di 1 a ogni discesa', 'Si calcola l’altezza di ogni nodo', 'Si contano i nodi e si divide per 2', 'Si risale ogni volta fino alla radice'], perche: 'Un nodo a profondità $k$ dalla radice è a profondità $k - 1$ dai suoi figli. La ricorsione porta con sé quanto manca.' },
      prove: [{ k: 'numero', t: `Quanto vale sull’albero in figura con $k = ${k}$?`, ok: f(T, k), ...p0, perche: `Sono ${f(T, k)}.` }],
      righe: foglie ? ['function foglie(Node T, Int k) → Int', '  if T == NIL then', '    return 0', '  else if [[0]] and [[1]] then', '    return 1', '  else', '    return foglie(T.left, [[2]]) + foglie(T.right, [[2]])'] : ['function nodi(Node T, Int k) → Int', '  if T == NIL then', '    return [[0]]', '  else if [[1]] then', '    return 1', '  else', '    return nodi(T.left, [[2]]) + nodi(T.right, [[2]])'],
      buchi: foglie ? [['isLeaf(T)', 'T.left == NIL', 'not isLeaf(T)'], ['k == 0', 'k > 0', 'k ≥ 0'], ['max(0, k − 1)', 'k − 1', 'k + 1']] : [['0', '1', 'k'], ['k == 0', 'k ≤ 1', 'isLeaf(T)'], ['k − 1', 'k', 'k + 1']],
      spiega: foglie ? 'Una volta raggiunta la profondità giusta, più sotto vanno bene tutte le foglie. Per questo $k$ si ferma a 0 e non diventa negativo.' : 'Arrivati a $k = 0$ si è alla profondità giusta. Il nodo si conta e non si scende oltre.',
      costi: foglie
        ? costoFisso
        : [
            { t: 'Quanto costa nel caso pessimo?', opz: ['$\\Theta(2^k)$, con tutti i livelli pieni fino a $k$', '$\\Theta(k)$', '$\\Theta(k \\log k)$', '$\\Theta(k^2)$'], perche: 'Se l’albero è completo fino al livello $k$ si visitano $2^{k+1} - 1$ nodi, quindi $\\Theta(2^k)$, sempre senza superare $n$.' },
            { t: 'E nel caso ottimo, se l’albero è profondo almeno $k$?', opz: ['$\\Theta(k)$, quando ogni nodo ha un solo figlio', '$O(1)$', '$\\Theta(2^k)$', '$\\Theta(n)$'], perche: 'Se fino a quella profondità ogni nodo ha un figlio solo basta scendere di $k$ passi, quindi $\\Theta(k)$.' },
          ],
      racconto: foglie ? 'La funzione scende nell’albero portando con sé $k$, che indica quanti livelli mancano. A ogni discesa cala di 1, fermandosi a 0. Un nodo si conta se è una foglia e $k$ è arrivato a 0, perché allora la profondità è almeno quella richiesta.' : 'La funzione scende nell’albero portando con sé $k$, che cala di 1 a ogni livello. Quando arriva a 0 il nodo è alla profondità richiesta, si conta e la visita in quel ramo si ferma.',
    })
  },
  // identici
  (r) => {
    const A = casuale(r, 6, 12)
    const uguali = r.next() < 0.4
    const muta = (n: Nodo, m: number): Nodo => (m === 0 ? { ...n, k: Number(n.k) + 1 } : n.s ? { ...n, s: muta(n.s, m - 1) } : n.d ? { ...n, d: muta(n.d, m - 1) } : { ...n, k: Number(n.k) + 1 })
    const B = uguali ? A : muta(A, r.int(1, 2))
    return progetto(r, {
      titolo: 'Due alberi identici',
      testo: 'Progetta un algoritmo che riceve due alberi binari $T_1$ e $T_2$ e restituisce `true` se sono identici, cioè se hanno la stessa forma e le stesse chiavi nelle stesse posizioni. Analizza il costo ottimo e pessimo.',
      figura: { kind: 'stack', row: true, views: [vista(A, 'T₁'), vista(B, 'T₂')] },
      idea: { t: 'Quale di queste idee funziona?', opz: ['Visitare i due alberi insieme, confrontando i nodi nella stessa posizione', 'Confrontare solo le visite in-ordine', 'Confrontare il numero di nodi e l’altezza', 'Confrontare le foglie'], perche: 'Due alberi diversi possono avere la stessa visita in-ordine. Visitandoli insieme si controllano sia la forma sia le chiavi.' },
      prove: [{ k: 'scelta', t: 'I due alberi in figura sono identici?', ...mescola(r, uguali ? ['Sì', 'No'] : ['No', 'Sì']), ...p0, perche: uguali ? 'Hanno la stessa forma e le stesse chiavi.' : 'La forma è la stessa, ma una chiave è diversa.' }],
      righe: ['function identici(Node T1, Node T2) → Bool', '  if T1 == NIL and T2 == NIL then', '    return [[0]]', '  else if [[1]] then', '    return false', '  else', '    return [[2]] and identici(T1.left, T2.left) and [[3]]'],
      buchi: [['true', 'false'], ['T1 == NIL or T2 == NIL', 'T1 ≠ NIL or T2 ≠ NIL', 'T1.key ≠ T2.key'], ['(T1.key == T2.key)', '(T1 == T2)', 'true'], ['identici(T1.right, T2.right)', 'identici(T1.right, T2.left)', 'identici(T2.left, T1.left)']],
      spiega: 'Dopo il primo controllo almeno uno dei due non è vuoto. Se l’altro lo è, le forme sono diverse. Solo a quel punto si possono leggere le chiavi senza errori.',
      costi: [
        { t: 'Quanto costa nel caso pessimo, con $n$ nodi per albero?', opz: ['$\\Theta(n)$', '$\\Theta(n^2)$', '$\\Theta(\\log n)$', '$\\Theta(n \\log n)$'], perche: 'Se gli alberi sono identici si visitano tutti e due per intero, una volta, quindi $\\Theta(n)$.' },
        { t: 'E nel caso ottimo?', opz: ['$O(1)$', '$\\Theta(n)$', '$\\Theta(\\log n)$', '$\\Theta(h)$'], perche: 'Se già le radici hanno chiavi diverse l’`and` si ferma subito, in $O(1)$.' },
      ],
      racconto: 'Si visitano i due alberi in parallelo. Se i due nodi sono entrambi vuoti quel pezzo è uguale. Se è vuoto uno solo, le forme sono diverse. Altrimenti le chiavi devono coincidere, e devono essere identici a due a due i sottoalberi sinistri e quelli destri.',
    })
  },
  // perfetto
  (r) => {
    const si = r.next() < 0.4
    const pieno = (h: number, f: () => number): Nodo => (h === 0 ? { k: f() } : { k: f(), s: pieno(h - 1, f), d: pieno(h - 1, f) })
    const ch = distinctInts(r, 7, 1, 30)
    let i = 0
    const T = si ? pieno(2, () => ch[i++]) : casuale(r, 7)
    const perf = (n: Nodo | undefined, h: number): boolean => !!n && (foglia(n) ? h === 0 : !!n.s && !!n.d && perf(n.s, h - 1) && perf(n.d, h - 1))
    const sin = (n?: Nodo): number => (n?.s ? 1 + sin(n.s) : 0)
    const e = perf(T, sin(T))
    return progetto(r, {
      titolo: 'Riconoscere un albero perfetto',
      testo: 'Un albero binario è **perfetto** se ogni nodo che non è una foglia ha esattamente due figli e tutte le foglie stanno alla stessa profondità. Progetta un algoritmo che dice se un albero binario $T$, non vuoto, è perfetto. Analizza il costo ottimo e pessimo.',
      figura: vista(T),
      idea: { t: 'Come si può sapere a che profondità devono stare tutte le foglie?', opz: ['Scendendo sempre a sinistra dalla radice e contando i passi', 'Facendo la media delle profondità', 'Contando i nodi e dividendo per 2', 'Non si può sapere prima di aver visitato tutto l’albero'], perche: 'Se l’albero è perfetto la foglia più a sinistra sta alla profondità di tutte le altre. Una volta nota basta controllare.' },
      prove: [{ k: 'numero', t: 'Nell’albero in figura, quanti passi si fanno scendendo sempre a sinistra?', ok: sin(T), ...p0, perche: `Si scende ${sin(T)} ${sin(T) === 1 ? 'volta' : 'volte'}.` }, { k: 'scelta', t: 'L’albero in figura è perfetto?', ...mescola(r, e ? ['Sì', 'No'] : ['No', 'Sì']), ...p0, perche: e ? 'Ogni nodo interno ha due figli e le foglie sono tutte alla stessa profondità.' : 'Manca un figlio a qualche nodo interno, oppure le foglie sono a profondità diverse.' }],
      righe: ['function perfetto(Node T) → Bool', '  h = 0', '  x = T', '  while x.left ≠ NIL do', '    x = x.left', '    h = h + 1', '  return controlla(T, h)', '', 'function controlla(Node T, Int h) → Bool', '  if isLeaf(T) then', '    return [[0]]', '  else if [[1]] then', '    return false', '  else', '    return controlla(T.left, h − 1) [[2]] controlla(T.right, h − 1)'],
      buchi: [['h == 0', 'true', 'h > 0'], ['T.left == NIL or T.right == NIL', 'T.left == NIL and T.right == NIL', 'h == 0'], ['and', 'or']],
      spiega: 'Una foglia va bene solo se è alla profondità giusta. Un nodo interno con un figlio solo rovina tutto.',
      costi: [
        { t: 'Quanto costa nel caso pessimo?', opz: ['$\\Theta(n)$', '$\\Theta(h)$, con $h$ altezza', '$\\Theta(n \\log n)$', '$\\Theta(n^2)$'], perche: 'La discesa costa $O(h)$ e il controllo visita ogni nodo al più una volta, quindi $\\Theta(n)$ quando l’albero è perfetto.' },
        { t: 'E nel caso ottimo?', opz: ['$O(1)$', '$\\Theta(h)$ con $h$ altezza', '$\\Theta(n)$', '$\\Theta(\\log n)$'], perche: 'Se la radice ha solo il figlio destro la discesa è lunga zero e il controllo si ferma subito, in $O(1)$.' },
      ],
      racconto: 'Prima si scende sempre a sinistra per trovare la profondità $h$ che dovrebbero avere tutte le foglie. Poi si visita l’albero portando con sé quanti livelli mancano. Se si trova una foglia quando non ne mancano zero, oppure un nodo con un solo figlio, l’albero non è perfetto.',
    })
  },
  // conta nell'intervallo in un BST
  (r) => {
    const T0 = new BST()
    distinctInts(r, 9, 1, 40).forEach((k) => T0.insert(k))
    const T = daBst(T0.root)!
    const ord = inord(T) as number[]
    const [i, j] = r.sample([1, 2, 3, 4, 5, 6, 7], 2).sort((a, b) => a - b)
    const [a, b] = [ord[i], ord[j] + 1]
    let visti = 0
    const f = (n?: Nodo): number => {
      if (!n) return 0
      visti++
      return Number(n.k) < a ? f(n.d) : Number(n.k) > b ? f(n.s) : 1 + f(n.s) + f(n.d)
    }
    const v = f(T)
    return progetto(r, {
      titolo: 'Quante chiavi cadono in un intervallo',
      testo: 'Progetta un algoritmo efficiente che, dato un albero binario di **ricerca** $T$ e due interi $a < b$, restituisce il numero di nodi con chiave nell’intervallo $[a, b]$, estremi compresi. Analizza il costo ottimo e pessimo.',
      figura: vista(T),
      idea: { t: 'Se la chiave di un nodo è minore di $a$, dove conviene continuare?', opz: ['Solo nel sottoalbero destro', 'Solo nel sottoalbero sinistro', 'In tutti e due', 'Da nessuna parte'], perche: 'A sinistra le chiavi sono ancora più piccole, quindi fuori dall’intervallo. Quel sottoalbero si può saltare tutto.' },
      prove: [{ k: 'numero', t: `Quanto restituisce sull’albero in figura con $[a, b] = [${a}, ${b}]$?`, ok: v, ...p0, perche: `Le chiavi nell’intervallo sono ${elenco(ord.filter((x) => x >= a && x <= b))}.` }, { k: 'numero', t: 'Quanti nodi visita l’algoritmo per rispondere?', ok: visti, ...p0, aiuto: 'Conta ogni nodo su cui viene chiamata la funzione, senza contare i `NIL`.', perche: `Ne visita ${visti} su ${ord.length}, perché salta i sottoalberi che stanno di sicuro fuori.` }],
      righe: ['function conta(Node T, Int a, Int b) → Int', '  if T == NIL then', '    return 0', '  else if T.key < a then', '    return [[0]]', '  else if T.key > b then', '    return [[1]]', '  else', '    return [[2]] conta(T.left, a, b) + conta(T.right, a, b)'],
      buchi: [['conta(T.right, a, b)', 'conta(T.left, a, b)', '0'], ['conta(T.left, a, b)', 'conta(T.right, a, b)', '0'], ['1 +', '0 +', 'T.key +']],
      spiega: 'I due controlli evitano di scendere dove non può esserci niente. Quando la chiave è dentro l’intervallo si conta il nodo e si guarda da tutte e due le parti.',
      costi: [
        { t: 'Quanto costa nel caso pessimo?', opz: ['$\\Theta(n)$', '$O(h)$, con $h$ altezza', '$\\Theta(\\log n)$', '$\\Theta(n \\log n)$'], perche: 'Se tutte le chiavi stanno nell’intervallo si visitano tutti i nodi, quindi $\\Theta(n)$.' },
        { t: 'E quando nessuna chiave è nell’intervallo?', opz: ['$O(h)$, con $h$ altezza', '$\\Theta(n)$', '$\\Theta(b - a)$', '$\\Theta(n/2)$'], perche: 'Ogni chiamata ne fa al massimo un’altra, quindi si scende lungo un solo cammino, in $O(h)$.' },
      ],
      racconto: 'Si sfrutta l’ordine delle chiavi. Se la chiave del nodo è minore di $a$ tutto il sottoalbero sinistro è fuori, e si continua solo a destra. Se è maggiore di $b$ si continua solo a sinistra. Altrimenti il nodo si conta e si cercano altre chiavi da tutte e due le parti.',
    })
  },
  // somma o eliminazione delle foglie
  (r) => {
    const T = casuale(r, r.int(7, 9), 15)
    const togli = r.next() < 0.5
    const via = (n?: Nodo): Nodo | undefined => (!n || foglia(n) ? undefined : { k: n.k, ...(via(n.s) ? { s: via(n.s) } : {}), ...(via(n.d) ? { d: via(n.d) } : {}) })
    const somma = (n?: Nodo): number => (!n ? 0 : foglia(n) ? Number(n.k) : somma(n.s) + somma(n.d))
    return progetto(r, {
      titolo: togli ? 'Potare le foglie' : 'La somma delle foglie',
      testo: togli ? 'Progetta un algoritmo che cancella tutte le foglie di un albero binario e restituisce la radice dell’albero che resta, oppure `NIL` se non resta niente. Analizza il costo.' : 'Progetta un algoritmo che restituisce la somma dei valori contenuti nelle foglie di un albero binario. Se l’albero è vuoto il risultato è 0. Analizza il costo.',
      figura: vista(T),
      idea: { t: togli ? 'Come fa un nodo a perdere un figlio che è una foglia?' : 'Quali nodi contribuiscono al risultato?', opz: togli ? ['La chiamata sul figlio restituisce `NIL` e il padre salva quel valore', 'La foglia si cancella da sola', 'Si scambia la foglia con il padre', 'Si reinseriscono tutti gli altri nodi'] : ['Solo quelli senza figli, gli altri sommano quello che arriva da sotto', 'Tutti', 'Quelli con un solo figlio', 'Solo i nodi dell’ultimo livello'], perche: togli ? 'La funzione restituisce il nuovo sottoalbero, e il padre lo riaggancia. Se era una foglia il nuovo sottoalbero è vuoto.' : 'Una foglia restituisce il suo valore, un nodo interno la somma dei risultati dei due figli. Le foglie possono stare a profondità diverse.' },
      prove: [togli ? { k: 'fila', t: 'Potando l’albero in figura, qual è il pre-ordine di quello che resta?', ok: pre(via(T)), ...p0, perche: `Resta ${elenco(pre(via(T)))}.` } : { k: 'numero', t: 'Quanto vale sull’albero in figura?', ok: somma(T), ...p0, perche: `La somma delle foglie è ${somma(T)}.` }],
      righe: togli ? ['function pota(Node T) → Node', '  if [[0]] then', '    return NIL', '  else', '    T.left = [[1]]', '    T.right = pota(T.right)', '    return [[2]]'] : ['function sommaFoglie(Node T) → Int', '  if T == NIL then', '    return [[0]]', '  else if isLeaf(T) then', '    return [[1]]', '  else', '    return [[2]]'],
      buchi: togli ? [['T == NIL or isLeaf(T)', 'T == NIL', 'isLeaf(T.left)'], ['pota(T.left)', 'NIL', 'T.left.left'], ['T', 'NIL', 'T.left']] : [['0', '1', 'NIL'], ['T.key', '1', '0'], ['sommaFoglie(T.left) + sommaFoglie(T.right)', 'T.key + sommaFoglie(T.left) + sommaFoglie(T.right)', 'max(sommaFoglie(T.left), sommaFoglie(T.right))']],
      spiega: togli ? 'Il controllo sulla foglia va fatto prima di scendere. Così un nodo che diventa foglia dopo la potatura non viene tolto anche lui.' : 'I nodi interni non aggiungono niente di loro, passano solo il risultato dei figli.',
      costi: costoFisso,
      racconto: togli ? 'La funzione restituisce il sottoalbero potato. Se l’albero è vuoto o è una foglia restituisce `NIL`. Altrimenti pota i due sottoalberi, riaggancia i risultati al nodo e restituisce il nodo.' : 'La somma di un albero vuoto è 0, quella di una foglia è il suo valore. Per un nodo interno si sommano i risultati dei due sottoalberi.',
    })
  },
  // visita con una pila
  (r) => {
    const T = casuale(r, r.int(7, 8), 20)
    const prima = r.next() < 0.65 // si impila prima il destro, quindi si visita prima il sinistro
    const spinge = (n: Nodo) => (prima ? [n.d, n.s] : [n.s, n.d]).filter((x): x is Nodo => !!x)
    const S = [T]
    const ord: (number | string)[] = []
    let max = 1
    while (S.length) {
      const x = S.pop()!
      ord.push(x.k)
      S.push(...spinge(x))
      max = Math.max(max, S.length)
    }
    const [c1, c2] = prima ? ['right', 'left'] : ['left', 'right']
    return {
      titolo: 'Una visita senza ricorsione',
      testo: 'Questo algoritmo visita un albero binario usando una pila. Di che visita si tratta? Quanto costa in tempo e in memoria, e che differenza c’è con la versione ricorsiva?',
      codice: ['function visita(Tree T)', '  S = Stack()', '  if T.root ≠ NIL then push(S, T.root)', '  while S.size ≠ 0 do', '    x = pop(S)', '    visit(x)', `    if x.${c1} ≠ NIL then push(S, x.${c1})`, `    if x.${c2} ≠ NIL then push(S, x.${c2})`],
      figura: vista(T),
      passi: [
        { k: 'fila', t: 'Esegui l’algoritmo sull’albero in figura. In che ordine visita i nodi?', ok: ord, punti: 2.5, aiuto: `Dalla pila esce l’ultimo entrato, quindi dopo un nodo si visita il figlio messo per secondo, \`x.${c2}\`.`, perche: `L’ordine è ${elenco(ord)}.` },
        { k: 'scelta', t: 'Di che visita si tratta?', ...mescola(r, prima ? ['Pre-ordine', 'In-ordine', 'Post-ordine', 'In ampiezza'] : ['In profondità, con la radice prima dei figli e il destro prima del sinistro', 'Pre-ordine', 'In-ordine', 'In ampiezza']), punti: 2, perche: prima ? 'Ogni nodo si visita appena esce dalla pila, prima dei suoi figli. Il sinistro entra per ultimo ed esce per primo, quindi il suo sottoalbero viene tutto prima di quello destro.' : 'Ogni nodo si visita prima dei suoi figli. Il destro entra per ultimo ed esce per primo, quindi è un pre-ordine fatto da destra a sinistra.' },
        { k: 'scelta', t: 'Quanto costa in tempo, con $n$ nodi?', ...mescola(r, ['$\\Theta(n)$', '$\\Theta(n \\log n)$', '$\\Theta(h)$, con $h$ altezza', '$\\Theta(n^2)$']), punti: 1, perche: 'Ogni nodo entra ed esce dalla pila una volta sola.' },
        { k: 'numero', t: 'Quanti nodi contiene al massimo la pila durante questa visita, contando dopo ogni giro del ciclo?', ok: max, punti: 1, perche: `Al massimo ${max}.` },
        { k: 'scelta', t: 'Quanta memoria usa se l’albero è una lista, cioè ogni nodo ha un solo figlio?', ...mescola(r, ['$O(1)$ questa versione, $\\Theta(n)$ quella ricorsiva', '$\\Theta(n)$ tutte e due', '$O(1)$ tutte e due', '$\\Theta(n)$ questa versione, $O(1)$ quella ricorsiva']), punti: 1.5, aiuto: 'Nella pila restano solo i fratelli ancora da visitare. Nella ricorsione restano aperte le chiamate su tutti gli antenati.', perche: 'Con un solo figlio per nodo la pila contiene sempre un elemento. La ricorsione invece tiene aperta una chiamata per ogni antenato, quindi $\\Theta(h) = \\Theta(n)$.' },
      ],
      soluzione: `**Che visita è.** Un nodo si visita appena esce dalla pila, quindi prima dei suoi figli. ${prima ? 'Il figlio destro entra prima del sinistro, quindi esce dopo. Tutto il sottoalbero sinistro viene visitato prima del destro, ed è una visita in **pre-ordine**.' : 'Il figlio sinistro entra prima del destro, quindi esce dopo. È una visita in profondità con la radice per prima, ma che va prima a destra.'} Sull’albero in figura l’ordine è ${elenco(ord)}.\n\n**Tempo.** Ogni nodo entra ed esce dalla pila una volta, con lavoro costante. Il costo è $\\Theta(n)$ in ogni caso.\n\n**Memoria.** Nella pila restano i fratelli che aspettano il loro turno, al massimo uno per livello più quello corrente, quindi $O(h)$ con $h$ altezza. La versione ricorsiva usa sempre $\\Theta(h)$, perché tiene aperte le chiamate su tutti gli antenati. Se l’albero è una lista questa versione usa $O(1)$ memoria e quella ricorsiva $\\Theta(n)$.`,
    }
  },
  // il k-esimo più piccolo
  (r) => {
    const T0 = new BST()
    distinctInts(r, 9, 1, 40).forEach((k) => T0.insert(k))
    const T = daBst(T0.root)!
    const ord = inord(T) as number[]
    const k = r.int(3, 8)
    return progetto(r, {
      titolo: 'La k-esima chiave più piccola',
      testo: 'Ogni nodo di un albero binario di **ricerca** contiene anche il campo `sx`, con il numero di nodi del suo sottoalbero sinistro. Le chiavi sono tutte diverse. Progetta un algoritmo che, dato $k \\ge 1$, restituisce la $k$-esima chiave più piccola, oppure `NIL` se le chiavi sono meno di $k$. Analizza il costo.',
      figura: vista(T),
      idea: { t: 'Quando la chiave cercata è proprio quella del nodo $T$?', opz: ['Quando $k = T.sx + 1$', 'Quando $k = T.sx$', 'Quando $k$ è uguale alla chiave', 'Quando $T$ è una foglia'], perche: 'Le chiavi più piccole di quella di $T$ sono esattamente le `T.sx` del sottoalbero sinistro. Lui viene subito dopo.' },
      prove: [{ k: 'numero', t: `Qual è la chiave numero ${k} in ordine crescente nell’albero in figura?`, ok: ord[k - 1], ...p0, perche: `In ordine le chiavi sono ${elenco(ord)}.` }, { k: 'numero', t: 'Quanto vale il campo `sx` della radice?', ok: quanti(T.s), ...p0, perche: `Nel sottoalbero sinistro ci sono ${quanti(T.s)} nodi.` }],
      righe: ['function kesimo(Node T, Int k) → Int', '  if T == NIL then', '    return NIL', '  else if k == T.sx + 1 then', '    return [[0]]', '  else if [[1]] then', '    return kesimo(T.left, [[2]])', '  else', '    return kesimo(T.right, [[3]])'],
      buchi: [['T.key', 'k', 'T.sx'], ['k ≤ T.sx', 'k > T.sx', 'k < T.key'], ['k', 'k − 1', 'k − T.sx'], ['k − T.sx − 1', 'k', 'k − T.sx']],
      spiega: 'Andando a destra si saltano tutte le chiavi del sottoalbero sinistro e anche quella di $T$. Vanno tolte dal conto.',
      costi: [{ t: 'Quanto costa, con $h$ altezza dell’albero?', opz: ['$O(h)$', '$\\Theta(n)$', '$O(k)$', '$O(k \\cdot h)$'], perche: 'Si scende lungo un solo cammino, quindi $O(h)$. Senza il campo `sx` si può partire dal minimo e chiedere $k - 1$ volte il successore, in $O(k \\cdot h)$.' }],
      racconto: 'Il numero di chiavi più piccole di quella del nodo corrente è il numero di nodi nel suo sottoalbero sinistro. Se sono esattamente $k - 1$ la risposta è il nodo. Se sono almeno $k$ la chiave cercata sta a sinistra. Altrimenti sta a destra, e si cerca lì dopo aver tolto dal conto il nodo e tutto il suo sottoalbero sinistro.',
    })
  },
  // livelli con un numero pari di nodi
  (r) => {
    const G = generico(r, r.int(8, 10), 20)
    const larghi: number[] = []
    const giro = (n: Gen, l: number) => {
      larghi[l] = (larghi[l] ?? 0) + 1
      n.f.forEach((x) => giro(x, l + 1))
    }
    giro(G, 0)
    return progetto(r, {
      titolo: 'I livelli con un numero pari di nodi',
      testo: 'Progetta un algoritmo che riceve un albero con un numero qualsiasi di figli per nodo e conta quanti dei suoi **livelli** hanno un numero pari di nodi. Analizza il costo.',
      figura: vistaG(G),
      idea: { t: 'Quale visita incontra i nodi un livello alla volta?', opz: ['Quella in ampiezza, con una coda', 'Quella in pre-ordine', 'Quella in post-ordine', 'Quella in-ordine'], perche: 'La visita in ampiezza finisce un livello prima di passare al successivo. Basta sapere quando comincia un livello nuovo.' },
      prove: [{ k: 'fila', t: 'Quanti nodi ha ogni livello dell’albero in figura, dalla radice in giù?', ok: larghi, ...p0, perche: `Sono ${elenco(larghi)}.` }, { k: 'numero', t: 'Quindi che cosa restituisce l’algoritmo?', ok: larghi.filter((x) => x % 2 === 0).length, ...p0, perche: `I livelli con un numero pari di nodi sono ${larghi.filter((x) => x % 2 === 0).length}.` }],
      righe: ['function livelliPari(Tree T) → Int', '  pari = 0; livello = 0; nodi = 0', '  Q = Queue()', '  enqueue(Q, (T.root, 0))', '  while Q.size ≠ 0 do', '    (x, l) = [[0]]', '    if l ≠ livello then', '      if nodi mod 2 == 0 then pari = pari + 1', '      nodi = [[1]]', '      livello = l', '    else', '      nodi = nodi + 1', '    for each y ∈ x.children do', '      enqueue(Q, [[2]])', '  if nodi mod 2 == 0 then pari = pari + 1     ▷ [[3]]', '  return pari'],
      buchi: [['dequeue(Q)', 'pop(Q)', 'enqueue(Q)'], ['1', '0', 'nodi + 1'], ['(y, l + 1)', '(y, l)', '(x, l + 1)'], ['l’ultimo livello', 'la radice', 'le foglie']],
      spiega: 'Quando cambia il livello si controlla quello appena finito, e il conteggio riparte da 1 perché il nodo appena estratto è già il primo del livello nuovo. L’ultimo livello non è seguito da nessuno, quindi va controllato alla fine.',
      costi: costoFisso,
      racconto: 'Si fa una visita in ampiezza, mettendo in coda ogni nodo insieme al suo livello. Un contatore tiene il numero di nodi del livello corrente. Quando dalla coda esce un nodo di un livello nuovo, si controlla se il precedente ne aveva un numero pari e si ricomincia a contare. Alla fine si controlla anche l’ultimo livello.',
    })
  },
]

export const famiglieListe: Famiglia[] = [
  { id: 'liste', tipo: 2, nome: 'Algoritmi su liste e pile', cap: [4], varianti: liste },
  { id: 'alberi', tipo: 2, nome: 'Algoritmi su alberi', cap: [5], varianti: alberi },
]
