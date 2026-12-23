import { algo, def, ex, f, p, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l07: Lesson = {
  n: 7,
  intro: r`Al guardaroba di un teatro ti danno un numero, e quando torni il cappotto si trova subito perché si sa già dov’è appeso. Una tabella hash fa una cosa simile. Dal valore di una chiave calcola il posto in cui metterla, senza cercarla in giro. In media basta un tempo costante, ma bisogna decidere cosa fare quando a due cappotti tocca lo stesso gancio.`,
  sections: [
    {
      title: 'Dalla chiave alla posizione',
      blocks: [
        p(r`Se le chiavi fossero i numeri da $0$ a $999$ basterebbe un array di mille celle, con la chiave usata come indice. È l’**accesso diretto**, tutto in $O(1)$. Ma le chiavi possibili di solito sono molte più di quelle usate. Per i codici fiscali servirebbe un array gigantesco quasi vuoto.`),
        f(r`\ink{a}{h} : \ink{b}{U} \to \{0, 1, \dots, \ink{c}{m} - 1\}`, [
          ['a', 'h', r`La funzione hash, che prende una chiave e restituisce uno slot, in $O(1)$.`],
          ['b', 'U', r`L’universo di tutte le chiavi possibili, enorme.`],
          ['c', 'm', r`Gli slot della tabella, molti meno di $|U|$.`],
        ]),
        def('Collisione', r`Due chiavi diverse nello stesso slot, cioè $k_1 \ne k_2$ ma $h(k_1) = h(k_2)$. Dato che $|U| > m$, sono inevitabili.`),
        def('Hashing uniforme semplice', r`Ogni chiave finisce in ciascuno degli $m$ slot con probabilità $1/m$, indipendentemente dalle altre. Una funzione hash è **buona** se ci si avvicina.`),
      ],
    },
    {
      title: 'Costruire una funzione hash',
      blocks: [
        p(r`Le chiavi si trattano come interi non negativi (una stringa si converte con i codici dei caratteri).

**Divisione.** $h(k) = k \bmod m$. Velocissima, ma il valore di $m$ pesa. Con $m = 10$ conta solo l’ultima cifra, con $m = 2^p$ solo gli ultimi $p$ bit. Si sceglie $m$ **primo e lontano da potenze di 2 e di 10**.

**Moltiplicazione.** $h(k) = \lfloor m\,(kC - \lfloor kC \rfloor) \rfloor$ con $0 < C < 1$. Prende la parte frazionaria di $kC$ e la allarga a $m$ slot. Qui la scelta di $m$ non è delicata, e un buon valore per $C$ è $\frac{\sqrt 5 - 1}{2} \approx 0{,}618$.`),
        ex('Codifica algebrica', r`Le cifre della chiave diventano i coefficienti di un polinomio. $k = 234$, $x = 3$, $m = 12$.`, [
          [r`h(k) = (\ink{a}{2}\cdot 3^2 + \ink{b}{3}\cdot 3 + \ink{c}{4}) \bmod 12`],
          [r`= (18 + 9 + 4) \bmod 12 = 31 \bmod 12`],
          [r`= 7`],
          [r`\ink{c}{4} + 3\,(\ink{b}{3} + 3\cdot \ink{a}{2}) = 4 + 3\cdot 9 = 31`, r`Con la **regola di Horner** il risultato è lo stesso, con un prodotto e una somma per cifra.`],
        ], r`Calcolando ogni potenza da capo servono $\Theta(\log^2 k)$ operazioni, con Horner $\Theta(\log k)$.`),
        q(r`$m = 11$. In che slot finisce la chiave 47 con il metodo della divisione?`, ['$4$', '$3$', '$7$', '$2$'], 1, r`$47 = 4 \cdot 11 + 3$, quindi $47 \bmod 11 = 3$.`),
      ],
    },
    {
      title: 'Concatenamento',
      blocks: [
        p(r`Ogni slot contiene una **lista** con tutte le chiavi che ci finiscono. Si cerca, si inserisce e si cancella nella lista dello slot $h(k)$. La tabella non si riempie mai, al massimo si allungano le liste.`),
        f(r`\ink{a}{\alpha} = \frac{\ink{b}{n}}{\ink{c}{m}}`, [
          ['a', r`\alpha`, r`Il **fattore di carico**, cioè la lunghezza media delle liste. Con il concatenamento può superare $1$.`],
          ['b', 'n', r`Chiavi presenti.`],
          ['c', 'm', r`Slot.`],
        ]),
        thm('Ricerca con concatenamento', r`Con hashing uniforme semplice, una ricerca costa in media $\Theta(1 + \alpha)$, sia che la chiave ci sia sia che non ci sia.`, [
          r`Calcolare $h(k)$ costa $O(1)$ e porta in uno slot scelto uniformemente. La lista lì è lunga in media $n/m = \alpha$.`,
          r`**Senza successo** si scorre tutta la lista, in media $\alpha$ chiavi. In totale $\Theta(1 + \alpha)$.`,
          r`**Con successo** è come una ricerca lineare, in media si guarda circa metà lista. In totale $\Theta(1 + \alpha/2) = \Theta(1 + \alpha)$.`,
        ]),
        p(r`L’$1$ non si butta, perché $\alpha$ può essere molto piccolo. E se $n = O(m)$ allora $\alpha = O(1)$ e tutte le operazioni hanno costo **medio costante**. Nel caso pessimo tutte le chiavi finiscono nello stesso slot e si torna a una lista, $\Theta(n)$.`),
      ],
    },
    {
      title: 'Indirizzamento aperto',
      blocks: [
        p(r`Qui le liste non ci sono. Le chiavi stanno tutte dentro la tabella, quindi $\alpha \le 1$. Se lo slot è occupato si prova il successivo secondo una **sequenza di ispezione** $h(k,0), h(k,1), \dots, h(k,m-1)$, che deve essere una permutazione di tutti gli slot.

| Ispezione | $h(k, i)$ | Difetto |
|---|---|---|
| Lineare | $(h'(k) + i) \bmod m$ | agglomerati primari, cioè file di celle piene che si allungano |
| Quadratica | $(h'(k) + c_1 i + c_2 i^2) \bmod m$ | agglomerati secondari, con lo stesso inizio si ha la stessa sequenza |
| Doppio hashing | $(h_1(k) + i\,h_2(k)) \bmod m$ | nessuno dei due, se $h_2(k)$ e $m$ sono primi tra loro |`),
        ex('Ispezione lineare a mano', r`$m = 7$, $h'(k) = k \bmod 7$. Inserisci 10, 24, 17.`, [
          [r`10 \bmod 7 = 3`, r`Slot 3 libero.`],
          [r`24 \bmod 7 = 3 \to 4`, r`Il 3 è occupato, si passa al 4.`],
          [r`17 \bmod 7 = 3 \to 4 \to 5`, r`Tre ispezioni, ecco un agglomerato.`],
        ]),
        trap(r`Cancellando non si può scrivere ~NIL~, perché una ricerca successiva si fermerebbe lì e non troverebbe le chiavi messe più avanti. Si scrive il segnaposto ~DELETED~. La ricerca lo **scavalca** e l’inserimento lo può riusare.`),
        algo('hash'),
      ],
    },
    {
      title: 'Quanto può riempirsi',
      blocks: [
        thm('Ispezioni con indirizzamento aperto', r`Con hashing uniforme e $\alpha < 1$, il numero medio di ispezioni è al più

$$\frac{1}{1-\alpha} \;\text{ senza successo,} \qquad \frac1\alpha \ln\frac{1}{1-\alpha} \;\text{ con successo.}$$`),
        w('carico'),
        p(r`La curva è piatta fino a circa tre quarti, poi si impenna. Per questo si tiene $\alpha < 0{,}75$ e, superata la soglia, si costruisce una tabella più grande **reinserendo tutte le chiavi**, perché cambiando $m$ cambiano tutte le posizioni.`),
        q(r`Tabella a indirizzamento aperto piena al 90%. Quante celle guardi in media per scoprire che una chiave **non** c’è?`, ['circa 2', 'circa 5', 'al più 10', 'circa 90'], 2, r`$\dfrac{1}{1 - 0{,}9} = 10$. A metà carico sarebbero 2.`),
        p(r`| Dizionario | Medio | Pessimo |
|---|---|---|
| Array ordinato, search | $\Theta(\log n)$ | $\Theta(\log n)$ |
| AVL, tutte | $\Theta(\log n)$ | $\Theta(\log n)$ |
| Hash, tutte | $\Theta(1)$ | $\Theta(n)$ |

Le hash vincono in media ma non tengono le chiavi in ordine. Per minimo, massimo o intervalli di chiavi serve un albero.`),
      ],
    },
  ],
  cards: [
    [r`Che cos’è il fattore di carico?`, r`$\alpha = n/m$, chiavi diviso slot. Con il concatenamento è la lunghezza media delle liste.`],
    [r`Costo medio della ricerca con concatenamento`, r`$\Theta(1 + \alpha)$, con e senza successo.`],
    [r`Con l’indirizzamento aperto, quante ispezioni servono in media senza successo?`, r`Al più $\dfrac{1}{1 - \alpha}$.`],
    [r`Perché nell’indirizzamento aperto serve ~DELETED~?`, r`Una cella ~NIL~ interromperebbe le ricerche delle chiavi inserite più avanti nella stessa sequenza.`],
    [r`Come si sceglie $m$ nel metodo della divisione?`, r`Primo e lontano da potenze di 2 e di 10.`],
    [r`Chi provoca gli agglomerati primari e chi i secondari?`, r`I primari vengono dall’ispezione lineare, i secondari da quella quadratica. Il doppio hashing li evita entrambi.`],
    [r`Regola di Horner per $k_2x^2 + k_1x + k_0$`, r`$k_0 + x(k_1 + x\,k_2)$, con un prodotto e una somma per cifra.`],
    [r`Quando un AVL è meglio di una tabella hash?`, r`Quando serve una garanzia sul caso pessimo, o servono chiavi in ordine, per esempio per minimo, massimo, predecessore e intervalli.`],
  ],
}
