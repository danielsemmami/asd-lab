import { algo, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l12: Lesson = {
  n: 12,
  intro: r`Una tazza di caffè si raffredda tanto più in fretta quanto più è calda. Una popolazione cresce tanto più in fretta quanti più individui ci sono. In tutti e due i casi si conosce la **velocità** con cui cambia una quantità, e da quella si vuole ricostruire la quantità. Il metodo di Eulero lo fa nel modo più semplice, un passetto dritto alla volta.`,
  sections: [
    {
      title: 'Il problema di Cauchy',
      blocks: [
        p(r`Un’equazione che lega una funzione incognita alle sue derivate si chiama **differenziale**. È **ordinaria** se le derivate sono rispetto a una sola variabile, e il suo **ordine** è quello della derivata più alta.

L’equazione $y' = -2y$ è soddisfatta da tutte le funzioni $Ce^{-2t}$. Per sceglierne una serve un punto di partenza.`),
        f(r`\begin{cases} y'(t) = \ink{a}{f(t, y(t))} & t \in [t_0, T] \\ y(t_0) = \ink{b}{y_0} \end{cases}`, [
          ['a', 'f(t, y)', r`La pendenza che la soluzione deve avere quando passa per il punto $(t, y)$.`],
          ['b', 'y_0', r`Il **dato iniziale**, cioè il punto da cui parte.`],
        ]),
        thm('Esistenza e unicità', r`Se $f$ è continua esiste almeno una soluzione vicino a $t_0$. Se inoltre $f$ è **lipschitziana** in $y$, cioè $|f(t, y_1) - f(t, y_2)| \le L|y_1 - y_2|$, la soluzione è **unica**.`),
        p(r`Per avere la seconda condizione basta che $\partial f/\partial y$ sia continua e limitata. Con $f = -2y$ si ha $L = 2$. Sono condizioni sufficienti, non necessarie.`),
      ],
    },
    {
      title: 'Il metodo di Eulero esplicito',
      blocks: [
        p(r`Si divide $[t_0, T]$ in $N$ parti uguali di ampiezza $h = (T - t_0)/N$, con nodi $t_n = t_0 + nh$. In ogni nodo si calcola la pendenza e si va avanti dritti per un tratto $h$.`),
        f(r`y_{n+1} = \ink{a}{y_n} + \ink{b}{h}\,\ink{c}{f(t_n, y_n)}`, [
          ['a', 'y_n', r`Dove sei arrivato.`],
          ['b', 'h', r`Il passo, cioè quanto vai avanti nel tempo.`],
          ['c', 'f(t_n, y_n)', r`La pendenza **nel punto in cui sei**, che conosci già. Per questo il metodo si chiama esplicito.`],
        ]),
        w('eulero-passi'),
        algo('eulero'),
        ex('Tre passi a mano', r`$y' = t - y$, $y(0) = 1$, $h = 0.5$.`, [
          [r`y_1 = 1 + 0.5\,(0 - 1) = 0.5`, r`$t_0 = 0$ e $y_0 = 1$, pendenza $-1$.`],
          [r`y_2 = 0.5 + 0.5\,(0.5 - 0.5) = 0.5`, r`$t_1 = 0.5$ e $y_1 = 0.5$, pendenza $0$.`],
          [r`y_3 = 0.5 + 0.5\,(1 - 0.5) = 0.75`, r`$t_2 = 1$ e $y_2 = 0.5$, pendenza $0.5$.`],
        ]),
        trap(r`Dentro $f$ va il tempo **attuale** $t_n$, non quello nuovo $t_{n+1}$. Al primo passo quindi $t$ vale $t_0$, che spesso è zero e fa sparire un termine.`),
        q(r`$y' = y - t$, $y(0) = 1$, $h = 0.1$. Quanto vale $y_2$?`, ['$1.21$', '$1.2$', '$1.22$'], 1, r`$y_1 = 1 + 0.1(1 - 0) = 1.1$ e $y_2 = 1.1 + 0.1(1.1 - 0.1) = 1.2$. Chi dimentica di aggiornare $t$ ottiene $1.21$.`),
        q(r`$y' = ty$, $y(0) = 1$, $h = 0.5$. Quanto vale $y_2$?`, ['$1.25$', '$1.5$', 'Nessuna delle altre'], 0, r`$y_1 = 1 + 0.5\cdot0\cdot1 = 1$ e $y_2 = 1 + 0.5\cdot0.5\cdot1 = 1.25$.`),
      ],
    },
    {
      title: 'Errore e ordine',
      blocks: [
        p(r`Dopo il primo passo il punto calcolato non sta più sulla soluzione vera, quindi ogni pendenza successiva è presa nel posto sbagliato. L’errore più grande che si commette lungo la strada è $E_h = \max_n|y(t_n) - y_n|$.`),
        thm('Ordine uno', r`Se la soluzione è abbastanza regolare, $E_h = O(h)$.`),
        w('ordine-uno'),
        p(r`Dimezzando il passo l’errore si dimezza e il lavoro raddoppia, perché serve una valutazione di $f$ per ogni passo. Per avere una cifra decimale in più servono dieci volte i passi.`),
      ],
    },
    {
      title: 'La stabilità',
      blocks: [
        p(r`Il passo non conta solo per la precisione. Prova con $y' = \lambda y$ e $\lambda < 0$, che ha una soluzione che si spegne. Eulero dà

$$y_{n+1} = (1 + h\lambda)\,y_n \quad\Longrightarrow\quad y_n = (1 + h\lambda)^ny_0$$

cioè moltiplica ogni volta per lo stesso fattore. La soluzione calcolata si spegne solo se quel fattore è in modulo minore di 1.`),
        w('stabilita'),
        f(r`|\ink{a}{1 + h\lambda}| < 1 \quad\Longleftrightarrow\quad 0 < h < \frac{\ink{b}{2}}{\ink{c}{|\lambda|}}`, [
          ['a', r`1 + h\lambda`, r`Il fattore di amplificazione.`],
          ['b', '2', r`Il fattore può scendere fino a $-1$, quindi $h|\lambda|$ può arrivare fino a 2.`],
          ['c', r`|\lambda|`, r`Più la soluzione vera si spegne in fretta, più il passo deve essere piccolo.`],
        ]),
        q(r`Per $y' = -50y$ Eulero esplicito dà una soluzione che si spegne se e solo se…`, [r`$h < 0.04$`, r`$h < 0.02$`, r`$h < 2$`], 0, r`$2/50 = 0.04$. Con $h < 0.02$ il fattore è anche positivo, quindi non oscilla, ma per spegnersi basta $0.04$.`),
        p(r`I problemi in cui $|\lambda|$ è molto grande si chiamano **rigidi**, in inglese *stiff*. Eulero esplicito lì è obbligato a passi minuscoli anche quando la soluzione è ormai quasi piatta.

L’alternativa è valutare la pendenza nel punto di **arrivo**, $y_{n+1} = y_n + h f(t_{n+1}, y_{n+1})$. È Eulero **implicito**. Costa di più, perché a ogni passo c’è un’equazione da risolvere, ma sul problema di prova è stabile con qualunque passo.`),
        algo('eulero-implicito'),
      ],
    },
    {
      title: 'Sistemi di equazioni',
      blocks: [
        p(r`Se l’incognita è un vettore la formula non cambia, $\mathbf y_{n+1} = \mathbf y_n + h\,\mathbf f(t_n, \mathbf y_n)$. Anche le equazioni di ordine superiore si riportano a un sistema del primo ordine, dando un nome alla derivata. Per una molla con attrito

$$x'' + \gamma x' + \omega^2x = 0 \quad\Longrightarrow\quad \begin{cases} x' = v \\ v' = -\omega^2x - \gamma v \end{cases}$$`),
        w('molla'),
        py(`
def eulero(f, t0, T, y0, N):
    t = np.linspace(t0, T, N + 1)
    h = (T - t0) / N
    y = np.zeros((N + 1,) + np.shape(y0))
    y[0] = y0
    for n in range(N):
        y[n + 1] = y[n] + h * np.asarray(f(t[n], y[n]))
    return t, y

t, y = eulero(lambda t, y: -2*y, 0, 1, 1.0, 5)
print(y.round(5))`, `
[1.      0.6     0.36    0.216   0.1296  0.07776]`),
        p(r`Eulero è semplice e fa capire l’idea, ma ha solo ordine uno e non conserva proprietà come l’energia della molla. I metodi usati davvero, come Heun e Runge e Kutta, calcolano più pendenze per ogni passo e le mescolano.`),
      ],
    },
  ],
  cards: [
    [r`Che cos’è un problema di Cauchy?`, r`Un’equazione $y' = f(t, y)$ con un dato iniziale $y(t_0) = y_0$.`],
    [r`Quando la soluzione è unica?`, r`Quando $f$ è continua e lipschitziana in $y$.`],
    [r`Il passo $h$`, r`$h = (T - t_0)/N$, con nodi $t_n = t_0 + nh$.`],
    [r`Eulero esplicito`, r`$y_{n+1} = y_n + h\,f(t_n, y_n)$`],
    [r`Che tempo va dentro $f$?`, r`Quello attuale, $t_n$. Mai $t_{n+1}$ nel metodo esplicito.`],
    [r`Ordine di Eulero`, r`Uno, $E_h = O(h)$. Dimezzando il passo l’errore si dimezza.`],
    [r`Fattore di amplificazione su $y' = \lambda y$`, r`$1 + h\lambda$`],
    [r`Condizione di stabilità di Eulero esplicito`, r`$0 < h < 2/|\lambda|$`],
    [r`Che cos’è un problema rigido?`, r`Uno con $|\lambda|$ molto grande, che costringe Eulero esplicito a passi minuscoli.`],
    [r`Eulero implicito`, r`$y_{n+1} = y_n + h\,f(t_{n+1}, y_{n+1})$. Va risolta un’equazione a ogni passo.`],
    [r`Come si tratta un’equazione del secondo ordine?`, r`Si chiama $v = x'$ e diventa un sistema del primo ordine.`],
  ],
}
