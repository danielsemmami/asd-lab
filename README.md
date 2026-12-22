# ASD Lab

**Apri l'app:** https://danielsemmami.github.io/asd-lab/

Laboratorio interattivo per il corso di **Algoritmi e Strutture Dati** (Università di Bologna, 37635): i 14 capitoli del programma, gli algoritmi animati passo passo sullo pseudocodice del corso e una palestra di esercizi generati all'infinito con soluzione spiegata.

## Cosa c'è dentro

- **14 lezioni** con formule composte in KaTeX, lettura delle formule simbolo per simbolo, figure da toccare, esempi svolti e dimostrazioni che si aprono un passo alla volta.
- **Carte da ripassare**: 107 domande di teoria che tornano dopo 1, 3, 7, 16 e 35 giorni se le sai, il giorno dopo se le sbagli.
- **Piano d'esame**: data dell'esame, poi lezioni, esercizi, prove e simulazioni divisi nei giorni che restano. Si ricalcola ogni mattina.
- **38 algoritmi animati**: ordinamento (Selection, Insertion, Merge, Quick, Counting, Radix, ricerca binaria), pile/code e array dinamici, visite di alberi, BST, AVL, hash (lineare, quadratica, doppio hashing, liste), heap, HeapSort, d-heap, Union-Find, Hanoi, greedy, programmazione dinamica (zaino, Levenshtein, seam carving, sottovettore massimo, Fibonacci), Huffman, SJF, Karatsuba, BFS, DFS, componenti connesse, Kruskal, Prim, Dijkstra, Bellman-Ford, Floyd-Warshall.
- **Tre modalità per ogni algoritmo**: spiegazione, animazione con pseudocodice evidenziato, e "Prova tu", in cui l'animazione si ferma e chiede a te il passo successivo (cliccando sulla figura).
- **92 tipi di esercizio** generati con dati casuali e soluzione calcolata, divisi per capitolo. Le risposte a sequenza si possono costruire cliccando nodi, celle e archi; alcuni esercizi si risolvono trascinando gli elementi nell'ordine giusto. C'è la modalità "punti deboli".
- **Sfida del giorno**: sei esercizi da capitoli diversi, uguali per tutti nello stesso giorno, con calendario, serie di giorni consecutivi e recupero degli ultimi 60 giorni. Ogni giorno ci sono anche tre missioni con XP da riscuotere.
- **Sfida della settimana**: dieci esercizi a tempo su un tema che cambia ogni lunedì.
- **Arena**, dodici formati di gioco sul programma d'esame:
  - *Testa a testa*: due giocatori sullo stesso telefono, uno di fronte all'altro (sul PC, due mani sulla stessa tastiera).
  - *Tombola dei costi*: il banco chiama un'operazione, tu segni il costo sulla cartella.
  - *Scala di crescita*: ogni funzione va infilata al gradino giusto.
  - *Dimostrazioni a pezzi*: 20 dimostrazioni da rimettere in ordine, con passi falsi da riconoscere.
  - *Caccia al bug*: una riga dello pseudocodice è sbagliata, va trovata e corretta.
  - *Codice a pezzi*: le righe di un algoritmo sono in disordine, con qualche intrusa, e vanno rimontate.
  - *La pila*: ogni risposta giusta fa push, ogni errore fa pop di tre fogli.
  - *Contro il fantasma*: otto esercizi di corsa contro la propria prova migliore.
  - *Algoritmo misterioso*: cinque indizi, uno nuovo ogni giorno.
  - *Complessità lampo*, *Indovina l'ordinamento* e *Vero o falso a raffica*.
- **Libretto**: una prova a tempo per ognuno dei 14 capitoli, voto in trentesimi da accettare o rifiutare, media e voto di partenza su 110.
- **Simulazione d'esame** a tempo, con voto in trentesimi, correzione e risultati per capitolo.
- **Laboratori**: editor di grafi su cui far girare tutti gli algoritmi del corso, playground di BST/AVL/heap/Union-Find, gara degli ordinamenti con grafico delle operazioni, esperimento sul pivot di QuickSort, collisioni hash misurate contro i limiti teorici.
- **Mappa del programma**: i 14 capitoli come grafo dei prerequisiti, con la padronanza raggiunta e il prossimo capitolo consigliato.
- **Ricerca rapida**: `Ctrl K` (o `/`) apre algoritmi, esercizi, capitoli, giochi e laboratori.
- **Strumenti nei capitoli**: crescita delle funzioni, Master Theorem, coda circolare, alberi di Fibonacci, rappresentazioni dei grafi, regole del taglio e del ciclo; tabella dei costi con modalità ripasso.
- **Rilassamento**: tavola generativa (p5.js) fatta di onde di Dijkstra, con parametri, semi e download PNG. La filosofia è in [`arte/RILASSAMENTO.md`](arte/RILASSAMENTO.md); `public/arte/rilassamento.html` è la versione autonoma, generata da `npm run art`.
- **Progressi**: XP, livelli, serie, traguardi, calendario di studio e padronanza per capitolo, salvati nel browser (localStorage), senza account.

## Sul telefono

L'app si installa dal browser, senza passare da uno store. Una volta pubblicato il sito:

- **Android, Chrome**: apri l'indirizzo e tocca *Installa*, nella pagina iniziale o in *App per il telefono*. In alternativa: menu con i tre puntini, *Aggiungi a schermata Home*, *Installa*.
- **iPhone, Safari**: *Condividi*, *Aggiungi alla schermata Home*.
- **PC, Chrome o Edge**: l'icona di installazione nella barra degli indirizzi.

Dopo la prima apertura funziona anche senza connessione. Quando pubblichi una versione nuova, l'app se ne accorge e propone di aggiornarsi.

I progressi restano sul dispositivo, senza account. Per averli sia sul PC sia sul telefono apri *App per il telefono* sul PC: il codice QR può contenere anche i progressi, che all'arrivo si uniscono a quelli già presenti. Se sono troppi per un QR ci sono il codice da copiare e il file. Su iPhone l'app installata ha una memoria separata da Safari: incolla il codice dentro l'app.

## Avvio in locale

Serve Node.js 20.19 o più recente.

```bash
npm install
npm run dev
```

Altri comandi: `npm test` (test automatici su tutti gli algoritmi, i generatori di esercizi e gli ordinamenti dei laboratori), `npm run build` (rigenera la tavola autonoma e crea la versione di produzione in `dist/`), `npm run preview`.

## Pubblicazione su GitHub Pages

1. Crea un repository **pubblico** su GitHub, vuoto (con un account gratuito Pages funziona solo sui repository pubblici).
2. In **Settings → Pages**, alla voce **Source**, scegli **GitHub Actions**.
3. Dalla cartella del progetto:

   ```bash
   git init -b main
   git add .
   git commit -m "ASD Lab"
   git remote add origin https://github.com/UTENTE/asd-lab.git
   git push -u origin main
   ```

4. La scheda **Actions** mostra test, build e pubblicazione. Alla fine il sito è su `https://UTENTE.github.io/asd-lab/`.

Ogni push successivo su `main` ripubblica il sito (workflow in `.github/workflows/deploy.yml`). I percorsi sono relativi e il routing usa `#`, quindi va bene qualunque nome di repository.

Non aprire `dist/index.html` con un doppio clic: serve un server, per esempio `npm run preview`.

## Tecnologie

React 18, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Lucide React, KaTeX, d3-scale/d3-shape/d3-force, p5.js, qrcode-generator, Vitest. Caratteri: Anybody, Recursive e Literata (via Fontsource, inclusi nel build). Il service worker è generato da `scripts/offline.mjs`.
