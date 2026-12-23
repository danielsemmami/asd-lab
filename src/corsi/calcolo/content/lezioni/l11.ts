import { algo, def, ex, f, lemma, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l11: Lesson = {
  n: 11,
  intro: r`Addestrare una rete neurale vuol dire scendere da una montagna al buio. Non vedi la valle, senti solo la pendenza sotto i piedi. Fai un passo in discesa, ti fermi, senti di nuovo. Questo capitolo spiega come si capisce se sei arrivato in fondo, e soprattutto quanto lungo deve essere il passo.`,
  sections: [
    {
      title: 'Minimi locali e globali',
      blocks: [
        def('Punti di minimo', r`$x^*$ è un minimo **locale** se $f(x^*) \le f(x)$ per tutti gli $x$ abbastanza vicini. È **globale** se vale per ogni $x \in \R^n$. È in senso **stretto** se con $x \ne x^*$ vale $<$.`),
        p(r`Una funzione può avere un minimo globale solo, averne infiniti, avere tanti minimi locali o non averne nessuno. E $\arg\min f$ è il **punto** in cui si raggiunge il minimo, non il valore. Se serve un massimo si minimizza $-f$.`),
        trap(r`Nella definizione di minimo locale la disuguaglianza è **larga**, $\le$, e vale in un **intorno**. Con $<$ si ottiene il minimo locale stretto, con *per ogni $x$* quello globale.`),
      ],
    },
    {
      title: 'Gradiente e Hessiana',
      blocks: [
        p(r`Il **gradiente** $\nabla f$ è il vettore delle derivate parziali. Punta dove la funzione cresce più in fretta. L’**Hessiana** $\nabla^2 f$ è la matrice delle derivate seconde, è simmetrica e descrive come curva la superficie.`),
        thm('Condizione del primo ordine', r`Se $x^*$ è un minimo locale e $f$ è derivabile con continuità, allora $\nabla f(x^*) = 0$.`),
        p(r`Un punto con gradiente nullo si chiama **stazionario**. Un minimo è sempre stazionario, ma un punto stazionario può essere un minimo, un massimo o una sella.`),
        thm('Condizione del secondo ordine', r`Se $\nabla f(x^*) = 0$ e l’Hessiana in $x^*$ è

- **definita positiva**, $x^*$ è un minimo locale stretto,
- **definita negativa**, è un massimo locale stretto,
- **indefinita**, è una sella.`),
        w('stazionari'),
        p(r`Se l’Hessiana è solo **semidefinita** non si può concludere. $x^3$ e $-x^4$ hanno tutte e due derivata seconda zero nell’origine, ma la prima ha un flesso e la seconda un massimo.`),
        ex('Dalla formula al verdetto', r`$f(x, y) = x^2 + xy + y^2 - 3x$.`, [
          [r`\nabla f = (2x + y - 3,\ \ x + 2y)`, r`Si deriva rispetto a una variabile tenendo ferma l’altra.`],
          [r`x = -2y \;\Rightarrow\; -3y - 3 = 0 \;\Rightarrow\; (2, -1)`, r`L’unico punto stazionario.`],
          [r`\nabla^2 f = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} \qquad \det = 3 > 0,\ \operatorname{tr} = 4 > 0`, r`Definita positiva, è un minimo.`],
        ]),
        trap(r`$\nabla f(x^*) = 0$ è **necessaria** per avere un minimo e in generale **non sufficiente**. In un appello l’affermazione falsa da trovare era proprio *gradiente nullo è condizione sufficiente per il minimo globale*. Diventa sufficiente solo se la funzione è convessa.`),
        q(r`Quanti punti stazionari ha $f = x_1^2 - 3x_2 + x_1x_3$?`, ['Uno, una sella', 'Nessuno', 'Infiniti'], 1, r`La derivata rispetto a $x_2$ vale $-3$ ovunque, quindi il gradiente non si annulla mai.`),
      ],
    },
    {
      title: 'Funzioni convesse',
      blocks: [
        def('Convessità', r`$f$ è convessa se per ogni $x, y$ e ogni $\alpha \in [0, 1]$

$$f(\alpha x + (1-\alpha)y) \le \alpha f(x) + (1-\alpha)f(y)$$

cioè il grafico sta **sotto ogni corda**. È strettamente convessa se vale $<$ per $x \ne y$ e $\alpha \in (0, 1)$.`),
        w('corda'),
        thm('Perché è comoda', r`Se $f$ è convessa ogni minimo locale è **globale**. Se è strettamente convessa il minimo globale è **al più uno**. Se è convessa e derivabile, $\nabla f(x^*) = 0$ è condizione **necessaria e sufficiente** per il minimo globale.`),
        p(r`Una funzione quadratica $q(x) = \frac12x^TQx + c^Tx + b$ con $Q$ simmetrica ha $\nabla q = Qx + c$ e $\nabla^2 q = Q$. È strettamente convessa se e solo se $Q$ è definita positiva, e il minimo risolve $Qx = -c$. La perdita dei minimi quadrati è di questo tipo, con $Q = 2A^TA$.`),
        q(r`$f$ è strettamente convessa e $\nabla f(x^*) = 0$. Allora $x^*$ è…`, ['un punto di minimo globale', 'un minimo oppure un massimo', 'un punto di massimo globale'], 0, r`Con la convessità il gradiente nullo basta, e la convessità stretta dice anche che di minimi ce n’è uno solo.`),
      ],
    },
    {
      title: 'Scendere',
      blocks: [
        f(r`x_{k+1} = x_k + \ink{a}{\alpha_k}\,\ink{b}{p_k}`, [
          ['a', r`\alpha_k`, r`Il **passo**, un numero positivo. Nelle reti neurali si chiama *learning rate*.`],
          ['b', 'p_k', r`La **direzione** in cui ci si muove.`],
        ]),
        p(r`In un metodo di discesa il valore cala a ogni passo, $f(x_{k+1}) < f(x_k)$.`),
        lemma('Criterio per le direzioni di discesa', r`Se $p^T\nabla f(x) < 0$, allora $p$ è una direzione di discesa in $x$.`),
        w('direzioni'),
        p(r`Il prodotto scalare è negativo quando l’angolo con il gradiente è ottuso. Se è **positivo** si sale. Se è **zero** il segno non dice niente e il punto si dichiara non classificabile.`),
        ex('Una domanda tipica', r`$f = x_1^2x_3 + \log x_2$ nel punto $(-1, 2, -1)$, con $p = (-5, 2, 1)$.`, [
          [r`\nabla f = \left(2x_1x_3,\ \frac{1}{x_2},\ x_1^2\right) = \left(2, \tfrac12, 1\right)`],
          [r`p^T\nabla f = -10 + 1 + 1 = -8 < 0`, r`È di discesa.`],
        ]),
        q(r`$f = x_1^2 + x_2^3$ nel punto $(1, 1)$. La direzione $p = (1, -1)$…`, ['non è di discesa', 'non è classificabile', 'è di discesa'], 2, r`$\nabla f = (2, 3)$ e $p^T\nabla f = 2 - 3 = -1 < 0$.`),
      ],
    },
    {
      title: 'Il metodo del gradiente',
      blocks: [
        p(r`L’opposto del gradiente è sempre una direzione di discesa, perché $-\nabla f^T\nabla f = -\|\nabla f\|^2 < 0$. Scegliendo quella si ottiene

$$x_{k+1} = x_k - \alpha_k\nabla f(x_k)$$`),
        w('discesa-mappa'),
        algo('gradiente'),
        ex('Un passo a mano', r`$f = x_1^2 + 3x_2^2$, $x_0 = (1, 1)$, $\alpha = 0.1$.`, [
          [r`\nabla f = (2x_1,\ 6x_2) = (2, 6)`],
          [r`x_1 = (1, 1) - 0.1\,(2, 6) = (0.8,\ 0.4)`],
          [r`f(x_0) = 4 \qquad f(x_1) = 0.64 + 0.48 = 1.12`, r`Il valore è sceso.`],
        ]),
        thm('Dove porta', r`Con $f \in C^1$ e il passo scelto bene, il metodo del gradiente converge per ogni $x_0$ a un **punto stazionario**.`),
        trap(r`Converge a un punto con $\nabla f(x^*) = 0$. *Converge al minimo globale* e *converge sempre a un minimo* sono sbagliate. Vale il minimo globale solo se $f$ è convessa. Altrimenti il punto di arrivo dipende da dove sei partito, come si vede sulla mappa con le due conche.`),
        q(r`$f = x_1^2 + 2x_1x_2$, $x_0 = (1, 1)$, $\alpha = \frac14$. Il primo passo del gradiente dà…`, [r`$(2, \tfrac32)$`, r`$(0, \tfrac12)$`, r`$(-3, -1)$`], 1, r`$\nabla f = (2x_1 + 2x_2,\ 2x_1) = (4, 2)$, quindi $(1, 1) - \frac14(4, 2) = (0, \frac12)$.`),
      ],
    },
    {
      title: 'La scelta del passo',
      blocks: [
        w('passo'),
        def('Passo costante', r`Per una quadratica con Hessiana $H$ definita positiva il metodo converge se e solo se

$$0 < \alpha < \frac{2}{\lambda_{\max}(H)}$$

Troppo piccolo e servono moltissimi passi. Troppo grande e si rimbalza fra le pareti.`),
        q(r`$f = \frac12x^THx$ con $H = \operatorname{diag}(1, 10)$. Il gradiente a passo costante converge per ogni $x_0$ se e solo se…`, [r`$0 < \alpha < 0.2$`, r`$0 < \alpha < 2$`, r`$\alpha > 0$`], 0, r`Conta l’autovalore più grande, $2/10 = 0.2$.`),
        p(r`Invece di fissare il passo si può cercarlo ogni volta. Il **backtracking** parte da un passo grande e lo dimezza finché la discesa è abbastanza decisa.`),
        w('armijo'),
        f(r`f(x_k + \alpha p_k) \;\le\; f(x_k) + \ink{a}{c_1}\,\alpha\,\ink{b}{\nabla f(x_k)^Tp_k}`, [
          ['a', 'c_1', r`Un numero fra 0 e 1, di solito piccolo, che dice quanto pretendere.`],
          ['b', r`\nabla f(x_k)^Tp_k`, r`La pendenza lungo la direzione. È negativa, quindi la retta scende.`],
        ]),
        p(r`È la condizione di **Armijo**, o di decrescita sufficiente. Con una seconda condizione, sulla **curvatura**, che impedisce passi troppo corti, si ottengono le condizioni di **Wolfe**.`),
        algo('armijo'),
        def('Quando fermarsi', r`Quando $\|\nabla f(x_k)\| \le \varepsilon$, oppure quando la funzione o il punto cambiano pochissimo da un passo all’altro. Sempre con un numero massimo di iterazioni.`),
        py(`
def f(x):    return (x[0] - 1)**2 + 10*(x[1] - 2)**2
def grad(x): return np.array([2*(x[0] - 1), 20*(x[1] - 2)])

x = np.zeros(2)
while np.linalg.norm(grad(x)) > 1e-8:
    a, g = 1.0, grad(x)
    while f(x - a*g) > f(x) - 1e-4 * a * (g @ g):
        a /= 2
    x = x - a*g
print(x)`, `
[1. 2.]`),
      ],
    },
    {
      title: 'Il gradiente stocastico',
      blocks: [
        p(r`Con milioni di dati la perdita è una media di milioni di termini, e calcolare il gradiente completo a ogni passo costa troppo. Il **gradiente stocastico** usa a ogni passo solo un gruppetto di dati, il *mini-batch* $B_k$.

$$g_k = \frac{1}{|B_k|}\sum_{i\in B_k}\nabla f_i(x_k) \qquad x_{k+1} = x_k - \alpha_kg_k$$`),
        w('stocastico'),
        p(r`Un giro completo sui dati è un’**epoca**, e a ogni epoca gli indici si rimescolano. Con passo costante ci si avvicina in fretta e poi si oscilla attorno al minimo, e la funzione può anche salire fra un passo e l’altro. Per smorzare le oscillazioni il passo deve calare, ma non troppo in fretta.

$$\sum_k\alpha_k = \infty \qquad \sum_k\alpha_k^2 < \infty$$

Per esempio $\alpha_k = \alpha_0/(k+1)$ va bene.`),
      ],
    },
  ],
  cards: [
    [r`Definizione di minimo locale`, r`$f(x^*) \le f(x)$ per ogni $x$ in un intorno di $x^*$. La disuguaglianza è larga.`],
    [r`$\nabla f(x^*) = 0$ basta per dire che è un minimo?`, r`No, è solo necessaria. Basta se $f$ è convessa.`],
    [r`Hessiana definita positiva, negativa, indefinita`, r`Minimo locale stretto, massimo locale stretto, sella.`],
    [r`Hessiana semidefinita`, r`Non si può concludere, serve un altro ragionamento.`],
    [r`In due variabili, $\det > 0$ e $\operatorname{tr} > 0$`, r`Minimo. Con $\operatorname{tr} < 0$ massimo. Con $\det < 0$ sella.`],
    [r`Definizione di funzione convessa`, r`$f(\alpha x + (1-\alpha)y) \le \alpha f(x) + (1-\alpha)f(y)$, il grafico sta sotto ogni corda.`],
    [r`Quando $p$ è una direzione di discesa?`, r`Quando $p^T\nabla f(x) < 0$. Se è zero non si può dire.`],
    [r`Il metodo del gradiente`, r`$x_{k+1} = x_k - \alpha_k\nabla f(x_k)$`],
    [r`A che cosa converge?`, r`A un punto stazionario. Al minimo globale solo se $f$ è convessa.`],
    [r`Passo costante per una quadratica`, r`Converge se e solo se $0 < \alpha < 2/\lambda_{\max}$.`],
    [r`Condizione di Armijo`, r`$f(x_k + \alpha p_k) \le f(x_k) + c_1\alpha\nabla f(x_k)^Tp_k$`],
    [r`Come funziona il backtracking?`, r`Si parte da un passo grande e lo si riduce finché vale Armijo.`],
    [r`Condizioni sul passo del gradiente stocastico`, r`$\sum\alpha_k = \infty$ e $\sum\alpha_k^2 < \infty$`],
  ],
}
