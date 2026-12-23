import { algo, def, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l10: Lesson = {
  n: 10,
  intro: r`Prova a ricavare $x$ da $\cos x = x$. Non si può, non esiste una formula. Eppure la soluzione c’è, è circa $0.739$, e la trovi premendo il tasto coseno di una calcolatrice tante volte di fila. Questo capitolo spiega perché funziona e presenta tre metodi, uno lento e sicuro, uno che dipende da come lo prepari, uno velocissimo che ogni tanto scappa.`,
  sections: [
    {
      title: 'Zeri di una funzione',
      blocks: [
        p(r`Si cerca $x^*$ con $f(x^*) = 0$. Una soluzione si chiama **radice** o **zero** di $f$. Possono essercene nessuna, una, molte o infinite, quindi prima di tutto conviene guardare il grafico.`),
        thm('Esistenza degli zeri', r`Se $f$ è continua in $[a, b]$ e $f(a)\,f(b) < 0$, allora esiste **almeno uno** zero in $(a, b)$.`),
        trap(r`Almeno uno, non uno solo. La funzione $\sin x$ su $[-1, 10]$ cambia segno e di zeri ne ha quattro. E se il segno agli estremi è lo stesso non si può concludere niente, né che ci siano né che non ci siano.`),
        def('Molteplicità', r`$\alpha$ è una radice di molteplicità $m$ se $f(x) = (x - \alpha)^m q(x)$ con $q(\alpha) \ne 0$. È **semplice** se $m = 1$, e allora $f'(\alpha) \ne 0$. È **multipla** se $m > 1$, e allora $f'(\alpha) = 0$.`),
        p(r`Con molteplicità pari la curva tocca l’asse senza attraversarlo, come $x^2$. I metodi che guardano il cambio di segno non se ne accorgono.`),
      ],
    },
    {
      title: 'Quanto è veloce un metodo',
      blocks: [
        p(r`I metodi iterativi costruiscono una successione $x_0, x_1, x_2, \dots$ che si avvicina alla radice. Per confrontarli si guarda come cambia l’errore da un passo al successivo.`),
        f(r`|x_{k+1} - x^*| \;\le\; \ink{b}{C}\,|x_k - x^*|^{\ink{a}{p}}`, [
          ['a', 'p', r`L’**ordine** di convergenza. Con $p = 1$ è lineare, con $p = 2$ è quadratica.`],
          ['b', 'C', r`La costante. Con $p = 1$ serve $C < 1$, altrimenti l’errore non diminuisce.`],
        ]),
        w('convergenza'),
        p(r`Con convergenza lineare e $C = \frac12$ si guadagna una cifra binaria a passo. Con convergenza quadratica le cifre giuste **raddoppiano** a ogni passo. Un metodo converge **globalmente** se va bene qualunque punto di partenza nell’intervallo, **localmente** se bisogna partire vicino alla soluzione.`),
        trap(r`L’esponente sta sull’errore del passo **precedente**. Le alternative con il quadrato sull’errore successivo o sulla costante sono sbagliate.`),
        q(r`Gli errori di un metodo sono $10^{-2}, 10^{-4}, 10^{-8}, 10^{-16}$. L’ordine di convergenza è…`, ['1', '2', '4'], 1, r`Ogni errore è il quadrato del precedente, $(10^{-4})^2 = 10^{-8}$.`),
      ],
    },
    {
      title: 'La bisezione',
      blocks: [
        p(r`Si parte da un intervallo in cui $f$ cambia segno. Si guarda il punto medio, si tiene la metà in cui il segno cambia ancora e si ripete.`),
        w('bisezione'),
        algo('bisezione'),
        f(r`|c_k - x^*| \;\le\; \frac{\ink{a}{b - a}}{\ink{b}{2^k}} \qquad\Longleftrightarrow\qquad k > \log_2\frac{b - a}{\ink{c}{\delta}}`, [
          ['a', 'b - a', r`L’ampiezza dell’intervallo di partenza.`],
          ['b', '2^k', r`Ogni passo dimezza, quindi dopo $k$ passi si divide per $2^k$.`],
          ['c', r`\delta`, r`La precisione che vuoi garantire. Girando la formula si trova quanti passi servono.`],
        ]),
        ex('Quanti passi servono', r`$f(x) = x^2 - 4$ su $[0, 3.5]$ con errore minore di $10^{-4}$.`, [
          [r`2^k > \frac{3.5}{10^{-4}} = 35\,000`],
          [r`2^{15} = 32\,768 < 35\,000 < 65\,536 = 2^{16} \;\Rightarrow\; k = 16`, r`Senza calcolatrice bastano le potenze di 2. Ricorda $2^{10} = 1024 \approx 10^3$ e $2^{20} \approx 10^6$.`],
        ]),
        trap(r`Alcuni testi contano a partire da zero e scrivono $(b-a)/2^{k+1}$. Le chiavi dei quiz non sono coerenti fra loro. Calcola tutti e due i valori. Se fra le alternative c’è $(b-a)/2^k$ scegli quello, se c’è solo l’altro scegli l’altro, se non c’è nessuno dei due la risposta è *nessuna delle altre*.`),
        q(r`Quante iterazioni servono su $[0, 2]$ per avere errore minore di $10^{-3}$, con la stima $(b-a)/2^k$?`, ['10', '1000', '11'], 2, r`Serve $2^k > 2000$. $2^{10} = 1024$ non basta, $2^{11} = 2048$ sì.`),
        p(r`La bisezione è semplice e robusta, usa solo il **segno** di $f$ e se le ipotesi valgono converge sempre. In cambio è lenta, ignora la forma della funzione e non vede le radici di molteplicità pari.

Al computer il punto medio si calcola come $a + (b-a)/2$, perché $(a+b)/2$ con pochi decimali può cadere fuori dall’intervallo.`),
      ],
    },
    {
      title: 'Il punto fisso',
      blocks: [
        p(r`Si riscrive $f(x) = 0$ nella forma $x = g(x)$. Un punto che $g$ lascia dov’è si chiama **punto fisso**, ed è una radice di $f$. Poi si ripete

$$x_{k+1} = g(x_k)$$

cioè si dà a $g$ il suo stesso risultato. È il tasto coseno della calcolatrice.`),
        w('punto-fisso'),
        algo('punto-fisso'),
        thm('Banach e Caccioppoli', r`Se $g$ è continua su $[a, b]$ e valgono **tutte e due** le ipotesi

1. $g(x) \in [a, b]$ per ogni $x \in [a, b]$,
2. $g$ è una **contrazione**, cioè $|g(x) - g(y)| \le L|x - y|$ con $L < 1$,

allora esiste un **unico** punto fisso e il metodo ci arriva da **qualunque** $x_0 \in [a, b]$.`, [
          r`L’errore si riduce a ogni passo. Siccome $x^* = g(x^*)$, si ha $|x_{k+1} - x^*| = |g(x_k) - g(x^*)| \le L|x_k - x^*|$, e ripetendo $|x_k - x^*| \le L^k|x_0 - x^*| \to 0$.`,
          r`Il punto fisso è uno solo. Se fossero due, $x^*$ e $y^*$, varrebbe $|x^* - y^*| = |g(x^*) - g(y^*)| \le L|x^* - y^*|$ con $L < 1$, possibile solo se $x^* = y^*$.`,
        ]),
        p(r`Per controllare la seconda ipotesi di solito basta la derivata. Se $|g'(x)| \le L < 1$ su tutto l’intervallo, $g$ è una contrazione. Vicino al punto fisso l’errore si moltiplica a ogni passo per circa $|g'(x^*)|$, quindi più è piccolo e più si va veloci.

Se $g'(x^*)$ è fra 0 e 1 ci si avvicina a **scala**, sempre dallo stesso lato. Se è fra $-1$ e 0 si gira a **spirale**, una volta di qua e una di là. Se $|g'(x^*)| > 1$ ci si allontana.`),
        trap(r`Con **una sola** delle due ipotesi il teorema non vale. $g(x) = x/2 + 3$ su $[0, 1]$ è una contrazione, ma il suo punto fisso è 6, fuori dall’intervallo. In un appello comparivano le due versioni incomplete e la risposta era *nessuna delle altre*.`),
        ex('Il criterio applicato', r`$g(x) = \cos x$ su $[0, 1]$.`, [
          [r`g([0, 1]) = [\cos 1, 1] \approx [0.54, 1] \subset [0, 1]`, r`Prima ipotesi.`],
          [r`|g'(x)| = |\sin x| \le \sin 1 \approx 0.84 < 1`, r`Seconda ipotesi. Converge da qualunque $x_0 \in [0, 1]$.`],
        ]),
        q(r`Sia $x^*$ un punto fisso di $g$ con $g'(x^*) = -0.5$. Partendo vicino a $x^*$ gli iterati…`, [r`convergono, alternandosi a sinistra e a destra di $x^*$`, 'convergono, sempre dallo stesso lato', 'divergono'], 0, r`$|g'| < 1$ dà la convergenza, il segno negativo dà l’alternanza.`),
        p(r`La stessa equazione si può riscrivere in tanti modi. Per $x^3 + 4x^2 - 10 = 0$, con $x_0 = 1.5$, la scelta $g(x) = x - x^3 - 4x^2 + 10$ diverge, $\frac12\sqrt{10 - x^3}$ converge in 41 passi, $\sqrt{10/(x+4)}$ in 14, e quella di Newton in 5.`),
      ],
    },
    {
      title: 'Il metodo di Newton',
      blocks: [
        p(r`Vicino a $x_k$ la funzione somiglia alla sua retta tangente. Allora si cerca lo zero della tangente, che è facile, e lo si usa come nuovo punto.`),
        f(r`x_{k+1} = x_k - \frac{\ink{a}{f(x_k)}}{\ink{b}{f'(x_k)}}`, [
          ['a', 'f(x_k)', r`A che altezza sei.`],
          ['b', `f'(x_k)`, r`La pendenza della tangente. Se è zero la tangente è orizzontale e il passo non esiste.`],
        ]),
        w('newton'),
        algo('newton'),
        ex('Due passi a mano', r`$f(x) = x^2 - 2$, $f'(x) = 2x$, $x_0 = 2$.`, [
          [r`x_1 = 2 - \frac{4 - 2}{4} = 1.5`],
          [r`x_2 = 1.5 - \frac{2.25 - 2}{3} = 1.41\overline6`, r`Errori $0.086$, poi $0.0025$, poi $0.000002$. Ogni volta circa il quadrato del precedente.`],
        ]),
        thm('Convergenza locale', r`Se $x^*$ è uno zero **semplice** e $f$ è di classe $C^2$ vicino a $x^*$, partendo **abbastanza vicino** Newton converge con ordine almeno **2**.`, [
          r`Newton è un punto fisso con $g(x) = x - \dfrac{f(x)}{f'(x)}$. Derivando, $g'(x) = \dfrac{f(x)\,f''(x)}{f'(x)^2}$.`,
          r`In $x^*$ si ha $f(x^*) = 0$ e $f'(x^*) \ne 0$, quindi $g'(x^*) = 0$. È il caso migliore possibile del metodo del punto fisso.`,
        ]),
        trap(r`La convergenza è solo **locale**. Con $f(x) = x^3 - 2$ e $x_0 = 0$ il primo passo è già impossibile, perché $f'(0) = 0$. Quindi *Newton converge per ogni $x_0 \in [-2, 2]$* è falsa. E se la radice è multipla la convergenza c’è ma è soltanto lineare.`),
        q(r`$f(x) = x^3 - x - 1$ con $x_0 = 1$. Un passo di Newton dà…`, [r`$x_1 = 1.5$`, r`$x_1 = 0.5$`, r`$x_1 = 2$`], 0, r`$f(1) = -1$ e $f'(1) = 3 - 1 = 2$, quindi $x_1 = 1 + \frac12 = 1.5$. Chi sbaglia il segno ottiene $0.5$.`),
      ],
    },
    {
      title: 'Confronto e arresto',
      blocks: [
        p(r`| | Bisezione | Punto fisso | Newton |
|---|---|---|---|
| Che cosa serve | $f$ continua, cambio di segno | $g$ contrazione che resta nell’intervallo | $f'(x^*) \ne 0$ e $x_0$ vicino |
| Convergenza | globale | globale con le ipotesi | locale |
| Ordine | lineare, $C = \frac12$ | lineare, $C = |g'(x^*)|$ | quadratico |
| Costo a passo | una $f$ | una $g$ | una $f$ e una $f'$ |`),
        def('Quando fermarsi', r`Si chiede che siano piccoli **insieme** il residuo $|f(x_k)|$ e il passo $|x_k - x_{k-1}|$, sempre con un numero massimo di iterazioni. Uno solo non basta. Una funzione molto piatta ha residuo piccolo lontano dalla radice, un metodo lento fa passi piccoli lontano dalla radice.`),
        py(`
def newton(f, df, x, tol=1e-12, maxit=50):
    for k in range(1, maxit + 1):
        nuovo = x - f(x) / df(x)
        if abs(nuovo - x) <= tol:
            return nuovo, k
        x = nuovo
    return x, maxit

print(newton(lambda x: x**2 - 2, lambda x: 2*x, 1.0))`, `
(1.414213562373095, 6)`),
        p(r`Se la derivata non è disponibile si può sostituire con il rapporto incrementale fra gli ultimi due punti. È il metodo delle **secanti**, che ha ordine circa $1.618$ e chiede una sola valutazione di $f$ a passo.`),
      ],
    },
  ],
  cards: [
    [r`Ipotesi del teorema degli zeri`, r`$f$ continua su $[a, b]$ e $f(a)f(b) < 0$. Garantisce **almeno** uno zero.`],
    [r`Che cosa vuol dire ordine $p$?`, r`$|x_{k+1} - x^*| \le C|x_k - x^*|^p$, con $C < 1$ se $p = 1$.`],
    [r`Errore della bisezione dopo $k$ passi`, r`Al più $(b - a)/2^k$.`],
    [r`Quanti passi di bisezione per un errore minore di $\delta$?`, r`Il primo intero $k > \log_2\frac{b-a}{\delta}$.`],
    [r`Radici che la bisezione non vede`, r`Quelle di molteplicità pari, perché $f$ non cambia segno.`],
    [r`Le due ipotesi di Banach e Caccioppoli`, r`$g$ manda $[a, b]$ in sé stesso **e** è una contrazione, $L < 1$.`],
    [r`Velocità del punto fisso`, r`Lineare con costante $|g'(x^*)|$.`],
    [r`Scala o spirale?`, r`Scala se $0 < g' < 1$, spirale se $-1 < g' < 0$.`],
    [r`Formula di Newton`, r`$x_{k+1} = x_k - f(x_k)/f'(x_k)$`],
    [r`Quando Newton è quadratico?`, r`Se la radice è semplice e si parte abbastanza vicino. Con radici multiple è solo lineare.`],
    [r`Perché Newton è veloce?`, r`È un punto fisso con $g'(x^*) = 0$.`],
    [r`Criterio di arresto`, r`Residuo piccolo e passo piccolo insieme, più un numero massimo di iterazioni.`],
  ],
}
