# Rilassamento

*Filosofia algoritmica della tavola generativa di ASD Lab.*

Ogni distanza nasce infinita. Non esiste un disegno da raggiungere: esiste un solo gesto, ripetuto migliaia di volte, `D[v] = min(D[v], D[u] + w(u, v))`, e una regola sull'ordine in cui ripeterlo. Rilassamento è un movimento che tratta questo gesto come fosse un pennello. La forma non viene composta, viene **lasciata accadere** dall'ordine con cui le distanze si assestano, dalla più piccola alla più grande, come fa una coda di priorità. Il risultato deve sembrare l'esito di innumerevoli iterazioni di taratura: un algoritmo curato con pazienza, il prodotto di una competenza computazionale profonda, non un effetto.

Il campo è un grafo di prossimità su un piano di carta. I punti sono campionati in modo stratificato: abbastanza regolari da reggere la composizione, abbastanza irregolari da non tradire la griglia da cui provengono. Ogni punto si lega ai suoi vicini più prossimi e ogni arco ha un peso pari alla sua lunghezza, moltiplicato per un terreno di rumore a più ottave. Questo terreno è la viscosità del foglio: in certe regioni l'inchiostro scorre, in altre si impasta. I fronti d'onda non sono mai cerchi. Si piegano attorno alle zone dense e accelerano nelle valli, così che la geometria del cammino minimo diventi visibile senza essere spiegata. La calibrazione del rapporto tra rumore e distanza deve essere meticolosa, frutto di prove ripetute finché il piegarsi dei fronti sembra naturale.

Ogni sorgente è un inchiostro della tavolozza dell'app, cioè rosa, blu, giallo, verde, arancio, viola e ottanio. Le sorgenti non competono, si **sovrastampano**. Ogni onda traccia il proprio albero dei cammini minimi, arco dopo arco, solo quando il fronte lo raggiunge, con un tratto che si assottiglia man mano che la distanza cresce. Dove due alberi si incontrano gli inchiostri si moltiplicano come sulla carta di una stampa a due passaggi: il rosa sul blu diventa viola, il giallo sul rosa diventa corallo. I nodi raggiunti ricevono un punto di retino il cui diametro è funzione della distanza. Vicino alla sorgente il retino è pieno, lontano si dissolve in polvere. È la stessa sfumatura di una stampa a mezzatinta, ma calcolata, non disegnata.

Il tempo è l'ordine di estrazione. Il fronte avanza con velocità costante nello spazio delle distanze, non in quello dei pixel, così che il ritmo dell'animazione coincida con l'ordine in cui la coda di priorità libera i vertici. Una banda sottile immediatamente dietro il fronte mostra i vertici "appena rilassati" con un alone che svanisce. Quando un'onda ha esaurito la sua portata viene cotta in uno strato fisso. Le più vecchie sbiadiscono per lasciare spazio alle nuove, e la tavola resta viva senza mai saturarsi. Ogni dettaglio temporale, dalla durata dell'alone alla curva di dissolvenza, deve essere regolato con la cura di chi ha passato ore a guardarlo girare.

L'osservatore partecipa. Un clic genera una nuova sorgente nel vertice più vicino, con l'inchiostro successivo. Passando sopra un punto si accende il suo cammino minimo verso la sorgente più recente che lo ha raggiunto: il predecessore del predecessore del predecessore, fino all'origine. È l'albero `pred[]` reso tangibile. Lo stesso seme produce sempre la stessa tavola: punti, terreno e prime sorgenti sono deterministici, perché la variazione deve essere esplorabile, non subita. L'implementazione deve essere da maestro: poche migliaia di primitive per fotogramma raggruppate per spessore, strati pre-renderizzati, nessuno spreco. Il risultato deve sembrare la conseguenza inevitabile di un'unica operazione ripetuta con disciplina.

## Parametri

| parametro | che cosa controlla |
|---|---|
| seme | punti, terreno e sorgenti iniziali |
| punti | densità del grafo |
| vicini | grado dei vertici (k-vicini più prossimi) |
| viscosità | quanto il terreno deforma i pesi |
| scala del terreno | grandezza delle "valli" del rumore |
| portata | distanza massima raggiunta da ogni onda |
| velocità | passo del fronte nello spazio delle distanze |
| retino | diametro massimo dei punti di mezzatinta |
| sorgenti | quante onde restano sul foglio prima di sbiadire |

Il codice vive in `src/art/relaxCore.js` e alimenta sia l'app sia il viewer autonomo `public/arte/rilassamento.html`, generato da `scripts/build-art.mjs` a partire da `arte/viewer.template.html`.
