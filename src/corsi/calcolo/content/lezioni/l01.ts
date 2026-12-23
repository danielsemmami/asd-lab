import { algo, def, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l01: Lesson = {
  n: 1,
  intro: r`Prova a chiedere a un computer se $0.1 + 0.2$ fa $0.3$. Ti dirà di no. Non è guasto, sta lavorando con un numero limitato di cifre, e quasi tutti i numeri gli arrivano già un po’ arrotondati. In questo capitolo impari quali numeri conosce, quanto sbaglia con gli altri e quali conti è meglio non chiedergli.`,
  sections: [
    {
      title: 'Da dove arrivano gli errori',
      blocks: [
        p(r`Un problema vero passa per diverse mani prima di diventare un numero sullo schermo. C’è il fenomeno, poi il modello matematico, poi una versione con un numero finito di dati, poi l’algoritmo e infine il programma. Una funzione diventa un vettore di campioni, un integrale diventa una somma. A ogni passaggio si perde qualcosa, e conviene dare un nome a ogni perdita.`),
        def('Le quattro sorgenti di errore', r`- **Errore di misura**, quando gli strumenti che producono i dati non sono perfetti.
- **Errore di troncamento** o di convergenza, quando un procedimento infinito viene fermato, come una serie dopo $n$ termini o un metodo iterativo dopo $k$ passi.
- **Errore algoritmico**, quando gli arrotondamenti delle singole operazioni si propagano lungo un procedimento lungo.
- **Errore inerente**, quando i dati stessi non sono numeri rappresentabili e vanno approssimati prima ancora di cominciare.`),
        trap(r`Due nomi si confondono spesso. Il **troncamento** qui non c’entra con il tagliare le cifre, riguarda i procedimenti infiniti che vengono fermati. E gli arrotondamenti che si accumulano durante i conti sono errore **algoritmico**, mentre quello **inerente** sta nei dati e ci sarebbe anche con un algoritmo perfetto.`),
        q(r`Calcoli $e$ sommando i primi 10 termini della sua serie. Che errore stai facendo rispetto al valore vero?`, ['Di troncamento', 'Inerente', 'Algoritmico'], 0, r`La serie ha infiniti termini e tu ti fermi a 10. Quello che lasci fuori è errore di troncamento. Ci sarà anche un po’ di errore algoritmico per le somme arrotondate, ma è molto più piccolo.`),
        def('Errore assoluto e relativo', r`Se $u$ è il valore esatto e $v$ la sua approssimazione, l’**errore assoluto** è $|u - v|$. Se $u \ne 0$, l’**errore relativo** è

$$\frac{|u - v|}{|u|}$$`),
        p(r`L’errore relativo guarda quanto è grande lo sbaglio in confronto al numero. Sbagliare di 1 su cento milioni è irrilevante, sbagliare di $10^{-8}$ su $10^{-8}$ vuol dire sbagliare del 100%. Per i vettori la formula è la stessa, con una norma al posto del valore assoluto e la norma del vettore **esatto** al denominatore.`),
        ex('Errore relativo di un vettore', r`Il vettore $v = (2, -4000)^T$ è stato approssimato con $\tilde v = (1, -3998)^T$. Usa la norma 1, cioè la somma dei valori assoluti.`, [
          [r`v - \tilde v = (1, -2)^T, \qquad \|v - \tilde v\|_1 = 1 + 2 = 3`],
          [r`\|v\|_1 = 2 + 4000 = 4002`, r`Al denominatore va il vettore esatto.`],
          [r`\frac{\|v - \tilde v\|_1}{\|v\|_1} = \frac{3}{4002}`, r`Circa lo $0.07\%$, anche se la prima componente è sbagliata della metà.`],
        ]),
      ],
    },
    {
      title: 'Scrivere un numero in base 2',
      blocks: [
        p(r`Nel sistema decimale ogni posizione vale dieci volte quella alla sua destra. In base $\beta$ la regola resta uguale con $\beta$ al posto di 10, e le cifre vanno da 0 a $\beta - 1$. In base 2 le cifre sono solo 0 e 1, e le posizioni valgono $1, 2, 4, 8, \dots$ andando a sinistra della virgola e $\tfrac12, \tfrac14, \tfrac18, \dots$ andando a destra.`),
        w('interruttori'),
        p(r`Passare dalla base 2 alla base 10 è la direzione facile, basta sommare i valori delle posizioni in cui c’è un 1. Conviene usarla sempre per controllare una conversione fatta nell’altro senso.

Per andare da 10 a 2 con un numero intero ci sono due strade. La prima è quella che hai appena usato, si toglie ogni volta la potenza di 2 più grande che ci sta. La seconda divide per 2 e annota i resti.`),
        ex('78 in base 2, con le divisioni', r`Si divide per 2 e si segna il resto, finché il quoziente diventa 0.`, [
          [r`78 = 2 \cdot 39 + \ink{b}{0} \qquad 39 = 2 \cdot 19 + \ink{b}{1}`, r`Il primo resto dice se il numero è pari, quindi è l’ultima cifra a destra.`],
          [r`19 = 2 \cdot 9 + \ink{b}{1} \qquad 9 = 2 \cdot 4 + \ink{b}{1}`],
          [r`4 = 2 \cdot 2 + \ink{b}{0} \qquad 2 = 2 \cdot 1 + \ink{b}{0} \qquad 1 = 2 \cdot 0 + \ink{b}{1}`],
          [r`78 = (1001110)_2`, r`I resti si leggono **dal basso verso l’alto**. Controllo, $64 + 8 + 4 + 2 = 78$.`],
        ]),
        algo('divisioni'),
        p(r`Con $N$ cifre binarie si scrivono i numeri da 0 a $2^N - 1$. Per gli interi con segno la rappresentazione *modulo e segno* usa il primo bit per il segno, e così lo zero finisce per avere due scritture, $+0$ e $-0$.`),
        q(r`Come si scrive 45 in base 2?`, [r`$(110101)_2$`, r`$(101101)_2$`, r`$(1011010)_2$`], 1, r`$45 = 32 + 8 + 4 + 1$, quindi un 1 nelle posizioni 32, 8, 4 e 1. La prima risposta è quella che esce leggendo male i resti, la terza vale 90.`),
      ],
    },
    {
      title: 'Le cifre dopo la virgola',
      blocks: [
        p(r`Moltiplicare per 2 un numero scritto in base 2 sposta la virgola di un posto a destra, come moltiplicare per 10 fa in base 10. La prima cifra dopo la virgola la scavalca e diventa la parte intera del risultato. Quindi per leggere le cifre una alla volta basta raddoppiare, guardare la parte intera e tenere il resto.`),
        w('raddoppi'),
        p(r`Il procedimento si ferma in due modi. Se il resto diventa 0 le cifre sono finite. Se ricompare un resto già visto, da lì in poi si ripete tutto uguale, e hai trovato il periodo. Queste cifre si leggono **dall’alto verso il basso**, al contrario dei resti delle divisioni.`),
        trap(r`Finito in base 10 non vuol dire finito in base 2. I numeri $0.1$, $0.3$ e $0.35$ sono periodici in binario, quindi nessun computer li rappresenta esattamente. Un numero ha una scrittura binaria finita solo se è una frazione con denominatore potenza di 2, come $0.625 = \tfrac58$.`),
        py(`
print(0.1 + 0.2 == 0.3)
print(0.5 + 0.25 == 0.75)`, `
False
True`),
        q(r`Quale di questi numeri ha una rappresentazione binaria finita?`, [r`$0.4$`, r`$0.375$`, r`$0.7$`], 1, r`$0.375 = \tfrac38$ e $8 = 2^3$, quindi $0.375 = (0.011)_2$. Gli altri due hanno un 5 al denominatore, $\tfrac25$ e $\tfrac7{10}$, e in base 2 diventano periodici.`),
      ],
    },
    {
      title: 'La forma normalizzata',
      blocks: [
        def('Rappresentazione scientifica normalizzata', r`Ogni numero reale $x \ne 0$ si scrive in un modo solo come

$$x = \pm\,(0.d_1 d_2 d_3 \dots)\,\beta^{\,p} \qquad d_1 \ne 0$$

dove $m = 0.d_1 d_2 \dots$ è la **mantissa**, $p$ è la **caratteristica** o esponente e le $d_i$ sono le **cifre significative**.`),
        p(r`Davanti alla virgola c’è sempre zero, e la prima cifra dopo la virgola non è mai zero. Si sposta la virgola finché va così e si conta di quanti posti. Se il numero era grande la virgola va a sinistra e $p$ è positivo, se era piccolo va a destra e $p$ è negativo.

| Numero | Forma normalizzata | Cifre significative |
|---|---|---|
| $282.94$ | $0.28294 \cdot 10^3$ | cinque |
| $3.89$ | $0.389 \cdot 10^1$ | tre |
| $0.45678$ | $0.45678 \cdot 10^0$ | cinque |
| $0.006$ | $0.6 \cdot 10^{-2}$ | una |
| $0.00394$ | $0.394 \cdot 10^{-2}$ | tre |`),
        trap(r`Gli zeri iniziali non sono cifre significative. $0.00394$ ne ha tre, gli zeri davanti raccontano solo la scala e finiscono nell’esponente. È il punto in cui si sbaglia più spesso quando bisogna tenere $t$ cifre.

E attenzione alla notazione della calcolatrice, che scrive $2.8294 \cdot 10^2$. Qui la mantissa comincia sempre con $0.$, quindi la forma giusta è $0.28294 \cdot 10^3$.`),
      ],
    },
    {
      title: 'I numeri macchina',
      blocks: [
        p(r`Un computer non può tenere infinite cifre. Ne conserva un numero fisso, e anche l’esponente può muoversi solo in un certo intervallo. Quattro numeri raccontano tutto.`),
        f(r`F(\ink{a}{\beta},\, \ink{b}{t},\, \ink{c}{L,\, U}) = \{0\} \cup \{\pm\,0.d_1 \dots d_t \cdot \beta^{\,p}\} \qquad d_1 \ne 0, \;\; L \le p \le U`, [
          ['a', r`\beta`, r`La base. È 2 nei computer e 10 negli esercizi fatti a mano.`],
          ['b', 't', r`Quante cifre significative ha la mantissa.`],
          ['c', r`L,\, U`, r`Il più piccolo e il più grande esponente ammessi.`],
        ]),
        w('retta-macchina'),
        p(r`Con lo stesso esponente i numeri sono a distanza uguale, ma passando all’esponente successivo la distanza si moltiplica per $\beta$. Per questo sono fitti vicino allo zero e radi lontano. Il più piccolo positivo è $\beta^{L-1}$, il più grande è $\beta^U(1 - \beta^{-t})$, e fra zero e il più piccolo non c’è niente.`),
        thm('Quanti sono', r`$$|F(\beta, t, L, U)| = \ink{a}{2}\,\ink{b}{(\beta - 1)\,\beta^{\,t-1}}\,\ink{c}{(U - L + 1)} + \ink{d}{1}$$`, [
          r`Si conta come per le targhe. La prima cifra non può essere 0, quindi ha $\beta - 1$ scelte. Le altre $t - 1$ ne hanno $\beta$ ciascuna. Le mantisse sono $(\beta - 1)\beta^{t-1}$.`,
          r`Gli esponenti da $L$ a $U$ compresi sono $U - L + 1$. Da $-2$ a $2$, per esempio, sono cinque.`,
          r`Il segno raddoppia tutto. Lo zero non si può scrivere con $d_1 \ne 0$, quindi si aggiunge alla fine.`,
        ]),
        q(r`Quanti elementi contiene $F(3, 2, -1, 1)$?`, ['19', '37', '36'], 1, r`$2 \cdot (3-1) \cdot 3^{1} \cdot 3 + 1 = 37$. Chi risponde 36 dimentica lo zero, chi risponde 19 dimentica i negativi.`),
        p(r`Nei computer si usano due formati, fissati dallo standard IEEE.

| Formato | Sistema | Come si dividono i bit |
|---|---|---|
| Singola, 32 bit | $F(2, 24, -128, 127)$ | $1$ segno $+\ 8$ esponente $+\ 23$ mantissa |
| Doppia, 64 bit | $F(2, 53, -1024, 1023)$ | $1$ segno $+\ 11$ esponente $+\ 52$ mantissa |

In base 2 la prima cifra della mantissa è per forza 1. Un’informazione che si conosce già non si salva, e così si risparmia un bit. È il **bit nascosto**, ed è il motivo per cui le cifre sono 24 ma se ne memorizzano 23.`),
        trap(r`32 e 64 sono i bit **totali**, non le cifre della mantissa. $F(2, 32, -128, 127)$ è la risposta sbagliata che compare più spesso. L’altra è $F(2, 53, -128, 127)$, che mescola la mantissa della doppia con gli esponenti della singola.`),
      ],
    },
    {
      title: 'Dal numero vero al numero macchina',
      blocks: [
        p(r`Il numero macchina che sostituisce $x$ si chiama $\mathrm{fl}(x)$. Si ottiene tenendo $t$ cifre significative, in due modi possibili. Con il **troncamento** si butta via il resto. Con l’**arrotondamento** si guarda la prima cifra buttata, e da 5 in su l’ultima cifra tenuta aumenta di 1.`),
        w('taglio'),
        p(r`Prima di tagliare si controlla l’esponente. Se è più grande di $U$ c’è **overflow** e il numero diventa infinito. Se è più piccolo di $L$ c’è **underflow** e di solito diventa zero.`),
        thm('Errore di rappresentazione', r`Se $x$ è nell’intervallo dei numeri rappresentabili di $F(\beta, t, L, U)$, allora

$$\frac{|\mathrm{fl}(x) - x|}{|x|} < \begin{cases} \tfrac12\,\beta^{1-t} & \text{con arrotondamento} \\ \beta^{1-t} & \text{con troncamento} \end{cases}$$

La quantità $\mathrm{eps} = \tfrac12\,\beta^{1-t}$ si chiama **precisione di macchina**.`, [
          r`Scriviamo $x = m \cdot \beta^p$ e $\mathrm{fl}(x) = \tilde m \cdot \beta^p$. Il troncamento cancella le cifre dalla $t+1$ in poi, che insieme valgono meno di $\beta^{-t}$. L’arrotondamento sceglie il più vicino fra due numeri distanti $\beta^{-t}$, quindi sbaglia al massimo di $\tfrac12 \beta^{-t}$.`,
          r`Moltiplicando per $\beta^p$ si ottiene l’errore assoluto, $|\mathrm{fl}(x) - x| = |\tilde m - m|\,\beta^p$.`,
          r`Siccome $d_1 \ge 1$, la mantissa vale almeno $\beta^{-1}$ e quindi $|x| \ge \beta^{p-1}$. Dividendo, l’esponente $p$ si semplifica e resta $|\tilde m - m|\,\beta$, cioè meno di $\beta^{1-t}$ con il troncamento e di $\tfrac12\beta^{1-t}$ con l’arrotondamento.`,
        ]),
        p(r`L’esponente è sparito. L’errore relativo non dipende da quanto è grande il numero, dipende solo da quante cifre si tengono.

C’è un altro modo di raccontare la stessa quantità. $\mathrm{eps}$ è il più piccolo numero macchina positivo per cui $\mathrm{fl}(1 + \mathrm{eps}) > 1$. Se aggiungi a 1 qualcosa di più piccolo, l’arrotondamento ti riporta a 1.`),
        trap(r`NumPy chiama ~eps~ la distanza fra 1 e il numero macchina successivo, cioè $\beta^{1-t} = 2^{-52}$. È il doppio della precisione di macchina definita qui, che in doppia precisione vale $2^{-53} \approx 1.1 \cdot 10^{-16}$. Nelle domande vale la definizione con $\mathrm{fl}(1 + \mathrm{eps}) > 1$.`),
        q(r`In $F(2, 24, -128, 127)$ con arrotondamento, quanto vale la precisione di macchina?`, [r`$2^{-23}$`, r`$2^{-24}$`, r`$2^{-128}$`], 1, r`$\tfrac12 \cdot 2^{1-24} = 2^{-1} \cdot 2^{-23} = 2^{-24}$. Con $2^{-23}$ manca il fattore un mezzo, e $2^{-128}$ riguarda gli esponenti.`),
      ],
    },
    {
      title: 'Fare i conti con poche cifre',
      blocks: [
        f(r`x \oplus y = \ink{c}{\mathrm{fl}}\big(\,\ink{a}{\mathrm{fl}(x)} \ink{b}{\,+\,} \ink{a}{\mathrm{fl}(y)}\,\big)`, [
          ['a', r`\mathrm{fl}(x)`, r`Prima i due numeri diventano numeri macchina.`],
          ['b', '+', r`Poi si fa l’operazione, esatta, su quei due numeri.`],
          ['c', r`\mathrm{fl}`, r`Alla fine si riporta il risultato a $t$ cifre.`],
        ]),
        p(r`Per sommare o sottrarre bisogna incolonnare, quindi si riscrive il numero con l’esponente più piccolo usando l’esponente dell’altro. In quel passaggio la virgola si sposta e non si taglia niente. Per moltiplicare non serve allineare, si moltiplicano le mantisse e si sommano gli esponenti.`),
        w('conto-macchina'),
        trap(r`Negli esercizi e nelle domande d’esame si **tronca**, sia sugli operandi sia sul risultato, a meno che il testo dica il contrario. Un computer vero di solito arrotonda, ma la risposta attesa segue la regola degli esercizi. Se fra le alternative c’è un risultato con più di $t$ cifre, è sbagliato a prescindere.`),
        ex('Un prodotto che si rinormalizza', r`$\mathrm{fl}(4.567) \cdot \mathrm{fl}(2.1)$ in $F(10, 3, -4, 4)$ con troncamento.`, [
          [r`\mathrm{fl}(4.567) = 0.456 \cdot 10^1 \qquad \mathrm{fl}(2.1) = 0.210 \cdot 10^1`, r`Il 7 si butta via prima di moltiplicare.`],
          [r`0.456 \cdot 0.210 = 0.09576 \qquad \text{esponente } 1 + 1 = 2`],
          [r`0.09576 \cdot 10^2 = 0.9576 \cdot 10^1`, r`La mantissa cominciava con $0.0$, quindi l’esponente scende di 1.`],
          [r`0.957\,\big|\,6 \cdot 10^1 \;\to\; 9.57`, r`Chi si dimentica di tagliare $4.567$ trova $9.59$.`],
        ]),
        algo('somma-macchina'),
        p(r`Siccome ogni operazione taglia qualcosa, l’ordine conta. **La somma di macchina non è associativa.** Con quattro cifre e troncamento

$$(1000 \oplus 0.6) \oplus 0.6 = 1000 \qquad 1000 \oplus (0.6 \oplus 0.6) = 1001$$

perché $1000.6$ torna subito a $1000$, mentre $1.2$ fa in tempo a diventare abbastanza grande da contare. Aggiungere tanti numeri piccoli a uno grande, uno alla volta, può farli sparire tutti.`),
      ],
    },
    {
      title: 'La cancellazione',
      blocks: [
        p(r`Sottrarre due numeri molto vicini è l’operazione più pericolosa. Le cifre iniziali uguali si annullano, e quelle che restano sono proprio le ultime, già rovinate dagli arrotondamenti. L’errore relativo può diventare enorme anche se tutti e due i numeri erano accurati.`),
        ex('Un errore del 43%', r`$u = 1.23456$ e $v = 1.23449$ con cinque cifre e arrotondamento.`, [
          [r`u - v = 0.00007`, r`Il risultato vero.`],
          [r`\mathrm{fl}(u) = 1.2346 \qquad \mathrm{fl}(v) = 1.2345`, r`Gli errori sono minuscoli, meno di una parte su trentamila.`],
          [r`\mathrm{fl}(u) - \mathrm{fl}(v) = 0.0001 \qquad \frac{|0.0001 - 0.00007|}{0.00007} \approx 0.43`, r`La sottrazione è esatta. Il danno era già negli operandi, e adesso è rimasto da solo.`],
        ]),
        w('cancellazione'),
        p(r`Spesso si rimedia riscrivendo la formula senza la sottrazione. Moltiplicando e dividendo per la somma delle due radici si ottiene

$$\sqrt{x+1} - \sqrt{x} = \frac{1}{\sqrt{x+1} + \sqrt{x}}$$

In aritmetica esatta sono la stessa cosa. In aritmetica finita la prima perde quasi tutte le cifre, la seconda no.`),
        def('Due parole che torneranno', r`Il **condizionamento** è una proprietà del *problema*, dice quanto la soluzione cambia se si muovono di poco i dati. La **stabilità** è una proprietà dell’*algoritmo*, dice quanto vengono ingranditi gli arrotondamenti fatti per strada.`),
        q(r`Vuoi calcolare $\sqrt{10^{12} + 1} - \sqrt{10^{12}}$. Che cosa va storto se usi la formula così com’è?`, ['C’è cancellazione, i due numeri sono quasi uguali', 'C’è overflow, i numeri sono troppo grandi', 'Niente, la radice è un’operazione stabile'], 0, r`Le due radici coincidono nelle prime 12 cifre circa. Sottraendole restano le ultime, che sono quelle rovinate, e delle 16 cifre ne sopravvivono più o meno cinque.`),
      ],
    },
  ],
  cards: [
    [r`Quali sono le quattro sorgenti di errore?`, r`Di misura, di troncamento (procedimento infinito fermato), algoritmico (arrotondamenti che si propagano), inerente (dati non rappresentabili).`],
    [r`Errore relativo di $v$ rispetto a $u$`, r`$\dfrac{|u - v|}{|u|}$, e per i vettori $\dfrac{\|u - v\|}{\|u\|}$. Al denominatore c’è sempre il valore esatto.`],
    [r`Come si leggono i resti delle divisioni per 2?`, r`Dal basso verso l’alto. Il primo resto è l’ultima cifra a destra.`],
    [r`Quando un numero ha rappresentazione binaria finita?`, r`Solo se è una frazione con denominatore potenza di 2.`],
    [r`Forma normalizzata di $0.00394$`, r`$0.394 \cdot 10^{-2}$. Le cifre significative sono tre, gli zeri davanti non contano.`],
    [r`Quanti numeri contiene $F(\beta, t, L, U)$?`, r`$2(\beta - 1)\beta^{t-1}(U - L + 1) + 1$`],
    [r`Precisione singola e doppia`, r`$F(2, 24, -128, 127)$ e $F(2, 53, -1024, 1023)$. Si memorizzano 23 e 52 cifre, la prima è il bit nascosto.`],
    [r`Precisione di macchina`, r`$\mathrm{eps} = \tfrac12\beta^{1-t}$, il più piccolo numero per cui $\mathrm{fl}(1 + \mathrm{eps}) > 1$.`],
    [r`Errore relativo di rappresentazione con troncamento`, r`È minore di $\beta^{1-t}$, il doppio che con l’arrotondamento.`],
    [r`I tre tempi di un’operazione di macchina`, r`Si taglia ciascun operando, si fa il conto esatto, si taglia il risultato. $x \oplus y = \mathrm{fl}(\mathrm{fl}(x) + \mathrm{fl}(y))$`],
    [r`Che cos’è la cancellazione numerica?`, r`Sottraendo due numeri vicini le cifre uguali si annullano e restano quelle già sbagliate. L’errore relativo può diventare enorme.`],
    [r`Condizionamento e stabilità`, r`Il condizionamento riguarda il problema, la stabilità riguarda l’algoritmo.`],
  ],
}
