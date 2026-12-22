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
- **Progressi**: XP, livelli, serie, traguardi, calendario di studio e padronanza per capitolo, salvati nel proprio account e sul dispositivo.

## Sul telefono

L'app si installa dal browser, senza passare da uno store. Una volta pubblicato il sito:

- **Android, Chrome**: apri l'indirizzo e tocca *Installa*, nella pagina iniziale o in *App per il telefono*. In alternativa: menu con i tre puntini, *Aggiungi a schermata Home*, *Installa*.
- **iPhone, Safari**: *Condividi*, *Aggiungi alla schermata Home*.
- **PC, Chrome o Edge**: l'icona di installazione nella barra degli indirizzi.

Dopo la prima apertura funziona anche senza connessione. Quando pubblichi una versione nuova, l'app se ne accorge e propone di aggiornarsi.

Al primo avvio si entra con il proprio account e i progressi sono già lì. Senza connessione si studia lo stesso: al ritorno della rete le due copie si uniscono.

## Account

Per usare l'app serve un account: nome utente e password, nessuna email. Dietro c'è un progetto [Supabase](https://supabase.com) (Postgres con autenticazione).

**Come è protetto**

- Le password le gestisce Supabase Auth: nel database c'è solo l'impronta bcrypt, e i tentativi sono limitati per indirizzo IP.
- L'app non scrive SQL. Chiama cinque funzioni del database passando i valori come parametri, quindi quello che si digita resta testo (niente SQL injection).
- Row Level Security: ogni persona legge e scrive solo la propria riga, anche interrogando il database senza passare dall'app.
- Eliminare l'account o creare un codice di recupero richiede la password digitata negli ultimi cinque minuti.
- Una Content Security Policy fa eseguire alla pagina solo i propri file e la fa parlare solo con il proprio database.
- `src/account.test.ts` prova questi attacchi su un Postgres vero a ogni pubblicazione.

La chiave in `supabase/config.json` è quella pubblica (*publishable*) e può stare nel repository. La chiave segreta (*secret*, *service_role*) non va mai messa qui.

Il codice e i contenuti dell'app sono pubblici come il repository: l'account protegge i dati delle persone, non le lezioni.

**Collegare un database**

1. Crea un progetto su Supabase, regione europea.
2. In **SQL Editor** esegui tutto `supabase/schema.sql`.
3. In **Authentication**, provider **Email**: togli *Confirm email*, accendi *Require current password when updating* e porta la lunghezza minima della password a 10.
4. Copia l'indirizzo del progetto e la chiave *publishable* in `supabase/config.json`.

Il piano gratuito mette in pausa i progetti senza attività da una settimana: si riattivano dal pannello di Supabase. Nel frattempo chi è già entrato continua a studiare sul dispositivo.

## Avvio in locale

Serve Node.js 20.19 o più recente.

```bash
npm install
npm run dev
```

Altri comandi: `npm test` (test automatici su tutti gli algoritmi, i generatori di esercizi e gli ordinamenti dei laboratori), `npm run build` (rigenera la tavola autonoma e crea la versione di produzione in `dist/`), `npm run preview`.

Per provare gli account senza toccare il database vero, in due terminali:

```bash
npm run db:locale
```

```bash
npm run dev:locale
```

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
