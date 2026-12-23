import { def, ex, f, p, py, q, r, trap, w, type Lesson } from '../../../../lesson/tipi'

export const l03: Lesson = {
  n: 3,
  intro: r`Hai una tabella piena di numeri e vuoi prevedere quello che manca. Scegli una formula con qualche manopola, decidi come misurare quanto sbaglia e giri le manopole finché sbaglia il meno possibile. Quasi tutto quello che c’è nel resto del corso serve a girare bene quelle manopole.`,
  sections: [
    {
      title: 'Dati, informazione, rumore',
      blocks: [
        p(r`Avere tanti dati non vuol dire capirci qualcosa. I **dati** sono le osservazioni raccolte. L’**informazione** nasce quando si organizzano e si interpretano. La **conoscenza** arriva quando l’informazione permette di spiegare un fenomeno o di decidere. In mezzo ci sono sempre gli stessi passaggi, cioè il problema, i dati, il modello, l’algoritmo e la valutazione. E spesso la valutazione rimanda indietro a cambiare modello.`),
        f(r`\ink{a}{y^{\delta}} = \ink{b}{y} + \ink{c}{\eta}`, [
          ['a', r`y^\delta`, r`Il dato osservato, l’unico che hai in mano.`],
          ['b', 'y', r`Il valore vero, quello che il modello dovrebbe catturare.`],
          ['c', r`\eta`, r`Il rumore, che c’è in ogni misura e che il modello dovrebbe ignorare.`],
        ]),
        p(r`Prima di qualsiasi calcolo conviene guardare i dati in faccia. Valori mancanti, duplicati, unità di misura mescolate, errori di trascrizione e **outlier**, cioè valori molto lontani dagli altri. Un conto perfetto su dati inaffidabili dà un risultato inutile.`),
        def('Tre tipi di analisi', r`- **Descrittiva**, riassume quello che c’è con medie, mediane, varianze e grafici.
- **Esplorativa**, cerca strutture che non si conoscevano, come gruppi, anomalie o direzioni principali.
- **Predittiva**, usa i dati disponibili per prevedere quantità non osservate.`),
        trap(r`Due variabili che si muovono insieme non sono per forza una causa dell’altra. L’associazione si vede nei dati, il rapporto di causa ed effetto no.`),
      ],
    },
    {
      title: 'Una tabella è una matrice',
      blocks: [
        p(r`Un dataset con $m$ osservazioni e $n$ caratteristiche è una matrice $X \in \R^{m \times n}$. Ogni **riga** è un’osservazione, ogni **colonna** una variabile, che in inglese si chiama *feature*.`),
        w('tabella-dati'),
        p(r`Visti così, i dati diventano oggetti di algebra lineare e le domande diventano calcoli.

- La distanza $\|x_i - x_j\|$ dice quanto sono diverse due osservazioni.
- Un modello lineare applicato a tutti i dati insieme è un prodotto matrice per vettore, $\hat y = Xw$.
- Ridurre le variabili vuol dire trovare poche direzioni che tengano quasi tutta la variabilità. Lo fa la PCA del capitolo 6.
- Un’immagine in bianco e nero è già una matrice, un numero per ogni pixel.`),
        py(`
X = np.array([[5, 2.1, 1], [12, 5.4, 4], [8, 3.2, 2]])
print(X.shape[0], X.shape[1])
Xm = np.column_stack([np.ones(3), X])   # una colonna di 1 per il termine noto
w = np.array([2.0, 1.2, 3.0, 22.0])
print(Xm @ w)`, `
3 3
[ 36.3 120.6  65.2]`),
        q(r`In un dataset con 200 pazienti e 12 misure per ciascuno, che cosa vale ~X.shape~?`, ['~(12, 200)~', '~(200, 12)~', '~(2400,)~'], 1, r`Le osservazioni stanno sulle righe e le variabili sulle colonne, quindi 200 righe e 12 colonne.`),
      ],
    },
    {
      title: 'Imparare da esempi con la risposta',
      blocks: [
        p(r`Nell’**apprendimento supervisionato** ogni esempio $x_i$ arriva con la sua risposta corretta $y_i$, che si chiama etichetta. I problemi sono di due tipi.`),
        def('Classificazione e regressione', r`È **classificazione** se $y$ è una categoria, come *Setosa* o *Versicolor*. Con due categorie si dice binaria. È **regressione** se $y$ è un numero, come un prezzo o una temperatura.`),
        p(r`Ecco un classificatore piccolo ma completo. Durante l’apprendimento calcola il punto medio di ogni gruppo, il **centroide**. Per classificare un fiore nuovo guarda quale centroide è più vicino. La linea tratteggiata, dove le due distanze sono uguali, è la **frontiera di decisione**.`),
        w('centroidi'),
        p(r`Conviene tenere distinte tre cose. L’**algoritmo** è la procedura che impara, il **modello** è la funzione che si ottiene alla fine, la **predizione** è il numero o la categoria che il modello restituisce per un dato nuovo.`),
        q(r`Vuoi prevedere il prezzo di un appartamento a partire da superficie e numero di stanze. Che problema è?`, ['Classificazione binaria', 'Regressione', 'Analisi descrittiva'], 1, r`Il prezzo è una quantità numerica, quindi è regressione. Sarebbe classificazione se chiedessi solo se costa più o meno di una certa cifra.`),
      ],
    },
    {
      title: 'Training, test e generalizzazione',
      blocks: [
        p(r`I dati usati per costruire il modello formano il **training set**. Chiedere al modello di prevedere proprio quelli è come fare un esame con le domande già viste. Per questo una parte dei dati, il **test set**, si mette da parte e si usa solo alla fine.

Per la classificazione una prima misura è l’**accuratezza**, cioè la frazione di risposte giuste sul test set. Tratta tutti gli errori allo stesso modo, e non sempre va bene. In una diagnosi medica dire *sano* a un malato è molto più grave del contrario.`),
        def('Generalizzare', r`L’obiettivo è prevedere bene dati **mai visti**. Un modello troppo semplice non coglie la struttura e sbaglia ovunque, ed è **underfitting**. Un modello troppo flessibile impara a memoria anche il rumore del training set, ed è **overfitting**.`),
        q(r`Un modello ha errore quasi nullo sul training set ed errore alto sul test set. Che cosa sta succedendo?`, ['Underfitting', 'Overfitting', 'Generalizza bene, perché l’errore di training è basso'], 1, r`Ha imparato a memoria gli esempi, rumore compreso, e sui dati nuovi non sa che fare. L’errore di training basso da solo non dice niente.`),
      ],
    },
    {
      title: 'Modello e funzione di perdita',
      blocks: [
        p(r`Per la regressione si sceglie una famiglia di funzioni $f(x; \theta)$ con dei parametri $\theta$ da determinare. Può essere una retta $\theta_0 + \theta_1 x$, una parabola, oppure una curva con un esponenziale. La forma la suggerisce il fenomeno, i parametri li decidono i dati.

Serve un numero che dica quanto una scelta di $\theta$ sbaglia sui dati. È la **funzione di perdita**.`),
        f(r`\ink{a}{\theta^*} = \arg\min_{\theta}\ \sum_{i=1}^{n} \ink{b}{h}\big(\ink{c}{f(x_i;\theta)},\ \ink{d}{y_i}\big)`, [
          ['a', r`\theta^*`, r`I parametri migliori. Con loro $f(x; \theta^*)$ si chiama funzione di regressione.`],
          ['b', 'h', r`Quanto costa sbagliare su un solo dato. Per esempio $h(f, y) = (f - y)^2$.`],
          ['c', r`f(x_i;\theta)`, r`Quello che il modello prevede.`],
          ['d', 'y_i', r`Quello che si è osservato.`],
        ]),
        p(r`Verrebbe voglia di sommare semplicemente gli scarti. Non funziona, e qui sotto si vede perché.`),
        w('somma-residui'),
        p(r`Un errore di $+3$ e uno di $-3$ si annullano, quindi anche una retta pessima può avere somma zero. Servono scarti tutti positivi, e si ottengono con il quadrato o con il valore assoluto. Le due scelte reagiscono in modo molto diverso ai dati anomali.`),
        w('outlier'),
        def('Da qui ai prossimi capitoli', r`Costruire un modello predittivo vuol dire risolvere un **problema di ottimizzazione**. Con la perdita quadratica e un modello lineare nei parametri si ottengono i **minimi quadrati**, che si risolvono con l’algebra lineare. Con modelli o perdite più generali servono i metodi iterativi del capitolo 11.`),
        trap(r`Lineare *nei parametri* non vuol dire che il grafico è una retta. $\theta_0 + \theta_1 x + \theta_2 x^2$ è una parabola, ma i parametri compaiono solo sommati e moltiplicati per numeri noti, quindi rientra nei minimi quadrati lineari.`),
        ex('Quale perdita, a mano', r`Un modello prevede $3, 5, 8$ e i valori veri sono $4, 5, 5$.`, [
          [r`\text{scarti } f - y = -1,\ 0,\ 3 \qquad \text{somma} = 2`, r`La somma semplice mescola segni opposti.`],
          [r`\sum (f - y)^2 = 1 + 0 + 9 = 10`, r`L’errore da 3 pesa nove volte quello da 1.`],
          [r`\sum |f - y| = 1 + 0 + 3 = 4`, r`Qui pesa solo tre volte tanto.`],
        ]),
        q(r`Quale perdita corrisponde ai minimi quadrati?`, [r`$\sum_i \big(f(x_i, \theta) - y_i\big)$`, r`$\sum_i \big|f(x_i, \theta) - y_i\big|$`, r`$\sum_i \big(f(x_i, \theta) - y_i\big)^2$`], 2, r`Lo dice il nome, si minimizza la somma dei quadrati degli scarti. Senza quadrato gli errori di segno opposto si cancellano.`),
      ],
    },
  ],
  cards: [
    [r`Che cosa sono righe e colonne di $X \in \R^{m\times n}$?`, r`Le $m$ righe sono le osservazioni, le $n$ colonne le caratteristiche.`],
    [r`Modello del dato con rumore`, r`$y^\delta = y + \eta$, cioè dato osservato uguale valore vero più rumore.`],
    [r`Classificazione o regressione?`, r`Classificazione se la risposta è una categoria, regressione se è un numero.`],
    [r`A che cosa serve il test set?`, r`A valutare il modello su dati che non ha mai visto. Si usa solo alla fine.`],
    [r`Underfitting e overfitting`, r`Troppo semplice, sbaglia ovunque. Troppo flessibile, impara anche il rumore e sbaglia sui dati nuovi.`],
    [r`Che cos’è l’accuratezza?`, r`Classificazioni corrette diviso numero di esempi del test set.`],
    [r`Perché non si minimizza la somma dei residui?`, r`Perché errori di segno opposto si cancellano e la somma può essere zero anche con un modello pessimo.`],
    [r`Quadrati o valori assoluti con un outlier?`, r`Il quadrato ingigantisce gli errori grandi, quindi la soluzione si sposta verso l’outlier. Il valore assoluto è più robusto.`],
    [r`Algoritmo, modello, predizione`, r`La procedura che impara, la funzione che si ottiene, il valore che la funzione restituisce per un dato nuovo.`],
  ],
}
