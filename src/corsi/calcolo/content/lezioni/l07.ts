import { algo, def, ex, f, p, py, q, r, thm, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l07: Lesson = {
  n: 7,
  intro: r`Risolvere un sistema lineare è la cosa che i computer fanno più spesso senza che nessuno se ne accorga. In questo capitolo impari a farlo con pochi conti usando le fattorizzazioni, e soprattutto a capire quando il risultato non merita fiducia. A volte la colpa è dell’algoritmo. A volte è proprio il problema a essere delicato.`,
  sections: [
    {
      title: 'Quando la soluzione esiste',
      blocks: [
        thm('Sei modi di dire la stessa cosa', r`Per una matrice quadrata $A \in \R^{n\times n}$ sono equivalenti: $A$ è non singolare, $\det A \ne 0$, $\operatorname{rg}(A) = n$, $\ker(A) = \{0\}$, esiste $A^{-1}$, il sistema $Ax = b$ ha **una sola** soluzione per ogni $b$.`),
        p(r`In particolare, se $A$ è non singolare il sistema $Ax = 0$ ha solo la soluzione nulla. Se invece $A$ è singolare, a seconda di $b$ il sistema può non avere soluzioni oppure averne infinite.

La formula $x = A^{-1}b$ è giusta ma non si usa per fare i conti. Calcolare l’inversa costa più che risolvere il sistema e aggiunge arrotondamenti inutili. Si usa una fattorizzazione, che è un **metodo diretto**, oppure per matrici enormi e quasi vuote un **metodo iterativo**, che costruisce approssimazioni sempre migliori.`),
      ],
    },
    {
      title: 'Sistemi triangolari',
      blocks: [
        p(r`Se la matrice è triangolare il sistema è quasi già risolto. Con una triangolare **inferiore** si parte dalla prima equazione e si va giù, ed è la **sostituzione in avanti**. Con una **superiore** si parte dall’ultima e si sale, ed è la **sostituzione all’indietro**.`),
        w('sostituzioni'),
        algo('avanti', 'indietro'),
        def('Il costo', r`Circa $n^2/2$ moltiplicazioni e altrettante addizioni, cioè $O(n^2)$. Nei quiz è scritto proprio $O(n^2/2)$.`),
        trap(r`$O(n^3/3)$ è il costo della **fattorizzazione** LU, non della soluzione di un sistema triangolare.`),
      ],
    },
    {
      title: 'Risolvere con una fattorizzazione',
      blocks: [
        f(r`Ax = b \quad\longrightarrow\quad \begin{cases} L\,\ink{a}{y} = b \\ U\,\ink{b}{x} = \ink{a}{y} \end{cases}`, [
          ['a', 'y', r`Il primo sistema ha matrice $L$, quindi si risolve in avanti.`],
          ['b', 'x', r`Il secondo ha matrice $U$, quindi si risolve all’indietro. Questa è la soluzione.`],
        ]),
        p(r`Il vantaggio grosso arriva quando i termini noti sono tanti. La fattorizzazione costa $O(n^3)$ e si fa una volta sola. Poi ogni nuovo $b$ richiede solo due sostituzioni, $O(n^2)$.

| Fattorizzazione | Primo sistema | Secondo sistema |
|---|---|---|
| $A = LU$ | $Ly = b$ | $Ux = y$ |
| $PA = LU$ | $Ly = Pb$ | $Ux = y$ |
| $A = LL^T$ | $Ly = b$ | $L^Tx = y$ |`),
        ex('Con il pivoting', r`$PA = LU$ con $b = (3, 0, 7)^T$, e $P$ scambia la prima e la terza riga. I fattori sono quelli del capitolo 5.`, [
          [r`Pb = (7, 0, 3)^T`, r`Prima si permuta il termine noto.`],
          [r`y_1 = 7, \quad y_2 = 0 - \tfrac12\cdot7 = -\tfrac72, \quad y_3 = 3 + \tfrac47\cdot\left(-\tfrac72\right) = 1`],
          [r`x_3 = -1, \quad x_2 = 2, \quad x_1 = 1`, r`Dal basso verso l’alto con $U$.`],
        ]),
        trap(r`Con $PA = LU$ si risolve $Ly = Pb$ **e poi** $Ux = y$. Anche l’ordine fa parte della risposta. In un appello le due equazioni erano giuste ma scritte al contrario, e la risposta corretta era *nessuna delle altre*. Qualche chiave vecchia accetta $Ly = P^{-1}b$, che è giusto solo se si intende $A = PLU$ oppure se $P$ è un solo scambio.`),
        q(r`Se $PA = LU$, il sistema $Ax = b$ si risolve con…`, [r`$Ly = Pb$ e poi $Ux = y$`, r`$Ly = b$ e poi $Ux = y$`, r`$Ux = y$ e poi $Ly = Pb$`], 0, r`Moltiplicando $Ax = b$ per $P$ si ottiene $LUx = Pb$. Prima si trova $y = Ux$ con $L$, poi $x$ con $U$.`),
      ],
    },
    {
      title: 'Il condizionamento',
      blocks: [
        p(r`I dati arrivano sempre con un piccolo errore, se non altro perché vanno arrotondati. La domanda è quanto si sposta il risultato. Se si sposta poco il problema è **ben condizionato**, se può spostarsi molto è **mal condizionato**. Dipende dal problema e non da come lo risolvi.`),
        f(r`\frac{|\tilde y - y|}{|y|} \;\approx\; \ink{a}{\left|\frac{x\,f'(x)}{f(x)}\right|} \cdot \ink{b}{\frac{|\delta x|}{|x|}}`, [
          ['a', 'K', r`Il fattore di amplificazione per il problema $y = f(x)$.`],
          ['b', r`|\delta x|/|x|`, r`L’errore relativo che c’era già nel dato.`],
        ]),
        ex('Stesso errore, due destini', r`Il dato $x = 1.001$ ha un errore relativo di $10^{-4}$.`, [
          [r`f(x) = \sqrt x \;\Rightarrow\; K = \tfrac12`, r`L’errore si dimezza. Problema tranquillo.`],
          [r`f(x) = x - 1 \;\Rightarrow\; K = \frac{1.001}{0.001} \approx 1001`, r`L’errore diventa circa il 10%. È la cancellazione del capitolo 1, vista da un’altra parte.`],
        ]),
        w('rette-parallele'),
        def('Numero di condizione', r`Per una matrice non singolare

$$K(A) = \|A\|\,\|A^{-1}\| \;\ge\; 1$$

In norma 2 vale $K_2(A) = \sigma_{\max}/\sigma_{\min}$.`),
        thm('Che cosa garantisce', r`Se $Ax = b$ e $A(x + \delta x) = b + \delta b$, allora

$$\frac{\|\delta x\|}{\|x\|} \;\le\; K(A)\,\frac{\|\delta b\|}{\|b\|}$$`, [
          r`Sottraendo le due equazioni resta $A\,\delta x = \delta b$, quindi $\delta x = A^{-1}\delta b$ e $\|\delta x\| \le \|A^{-1}\|\,\|\delta b\|$.`,
          r`Da $b = Ax$ segue $\|b\| \le \|A\|\,\|x\|$, cioè $\dfrac{1}{\|x\|} \le \dfrac{\|A\|}{\|b\|}$.`,
          r`Moltiplicando le due disuguaglianze si ottiene $\|A^{-1}\|\,\|A\|$ davanti all’errore relativo sul dato, che è proprio $K(A)$.`,
        ]),
        w('caso-peggiore'),
        p(r`La disuguaglianza dà il **caso peggiore**. Con certe perturbazioni l’errore cresce molto meno. Se anche $A$ è perturbata, all’errore su $b$ si somma quello su $A$, purché le perturbazioni siano piccole.`),
        trap(r`Mal condizionato vuol dire $K(A)$ grande. Non basta che sia grande $\|A\|$ da sola. Moltiplicando $A$ per un milione la norma cresce e $K$ resta uguale, perché l’inversa rimpicciolisce della stessa quantità. E nella disuguaglianza $K(A)$ sta **a destra** e moltiplica l’errore sul dato.`),
        ex(r`$K_\infty$ a mano`, r`$A = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$. Per una $2 \times 2$ l’inversa si scrive scambiando la diagonale, cambiando segno agli altri due e dividendo per il determinante.`, [
          [r`A^{-1} = \frac{1}{1}\begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}`],
          [r`\|A\|_\infty = 3 \qquad \|A^{-1}\|_\infty = 3`, r`Massime somme per righe, con i valori assoluti.`],
          [r`K_\infty(A) = 9`, r`Un errore dell’1% su $b$ può diventare al massimo del 9% su $x$.`],
        ]),
        q(r`$K(A) = 10^5$ e il termine noto ha un errore relativo di $10^{-8}$. L’errore relativo sulla soluzione è…`, [r`esattamente $10^{-3}$`, r`al più $10^{-3}$`, r`al più $10^{-13}$`], 1, r`La stima è un limite superiore, quindi *al più*. $10^5 \cdot 10^{-8} = 10^{-3}$.`),
      ],
    },
    {
      title: 'Leggere il risultato',
      blocks: [
        p(r`C’è una regola pratica comoda. Risolvendo un sistema si perdono circa $\log_{10}K(A)$ cifre decimali.`),
        w('cifre-perse'),
        py(`
H = np.array([[1/(i+j+1) for j in range(12)] for i in range(12)])
print(f"{np.linalg.cond(H):.2e}")          # matrice di Hilbert 12 x 12
D = np.diag([1, 1e-3])
print(np.linalg.cond(D))                   # diagonale, ma con scale diverse`, `
1.81e+16
1000.0`),
        def('Residuo ed errore', r`Il **residuo** $\|b - A\hat x\|$ dice quanto la soluzione calcolata soddisfa le equazioni. L’**errore** $\|x - \hat x\|$ dice quanto è lontana da quella vera. Se il sistema è mal condizionato il residuo può essere piccolissimo e l’errore grande.`),
        trap(r`Un algoritmo stabile non può rimediare a un problema mal condizionato. L’errore **inerente**, quello che c’è già nei dati, dipende sia da $A$ sia da $b$ e viene amplificato da $K(A)$ comunque si facciano i conti.`),
        q(r`$A = \operatorname{diag}(10^{-3}, 1, 10)$. Quanto vale $K_2(A)$?`, [r`$10^4$`, r`$10$`, r`$10^{-4}$`], 0, r`Valori singolari $10, 1, 10^{-3}$. Il più grande diviso il più piccolo fa $10^4$. Un numero di condizione minore di 1 non esiste.`),
      ],
    },
  ],
  cards: [
    [r`Quando $Ax = b$ ha una sola soluzione per ogni $b$?`, r`Quando $A$ è non singolare, cioè $\det A \ne 0$, rango $n$, nucleo $\{0\}$.`],
    [r`Perché non si calcola $A^{-1}b$?`, r`Costa più che risolvere il sistema e introduce arrotondamenti inutili.`],
    [r`Costo di un sistema triangolare`, r`$O(n^2/2)$ moltiplicazioni. La fattorizzazione LU costa invece $O(n^3/3)$.`],
    [r`Risolvere con $PA = LU$`, r`Prima $Ly = Pb$, poi $Ux = y$.`],
    [r`Risolvere con Cholesky`, r`Prima $Ly = b$, poi $L^Tx = y$.`],
    [r`Definizione di $K(A)$`, r`$\|A\|\,\|A^{-1}\|$, sempre $\ge 1$. In norma 2 è $\sigma_{\max}/\sigma_{\min}$.`],
    [r`La disuguaglianza del condizionamento`, r`$\dfrac{\|\delta x\|}{\|x\|} \le K(A)\dfrac{\|\delta b\|}{\|b\|}$`],
    [r`Condizionamento e stabilità`, r`Il primo è del problema, la seconda è dell’algoritmo.`],
    [r`Quante cifre si perdono?`, r`Circa $\log_{10}K(A)$.`],
    [r`Residuo piccolo vuol dire errore piccolo?`, r`Solo se il sistema è ben condizionato.`],
    [r`Moltiplico $A$ per $10^6$. Che cosa succede a $K(A)$?`, r`Niente. $\|A\|$ cresce e $\|A^{-1}\|$ cala della stessa quantità.`],
  ],
}
