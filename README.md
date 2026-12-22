# ASD Lab

**Apri l'app:** https://danielsemmami.github.io/asd-lab/

![La pagina iniziale di ASD Lab, un paesaggio al sole con cipressi, case, un melo e uno stagno di papere](public/schermate/pc.webp)

Un posto allegro dove imparare **algoritmi e strutture dati**. Si comincia da capo, si guarda un algoritmo mentre lavora e poi si prova a farlo da soli. Ci sono 14 capitoli, 38 algoritmi animati ed esercizi con numeri sempre diversi, ognuno con la sua spiegazione.

## Cosa ci trovi

**Gli algoritmi, da giocare e da guardare**

![La pagina Algoritmi con dieci giochini, qui le papere da mettere in fila](public/schermate/algoritmi.webp)

- Nella pagina *Algoritmi* ci sono dieci giochini e dietro ognuno c'è un algoritmo famoso. Si mettono in fila le papere, si apre la porta giusta, si porta la papera allo stagno per la strada più corta, si sposta una torre, si riempie uno zaino, si appendono le mele a un ramo, si costruiscono ponti tra le isole, si uniscono gocce di colore, si dà il resto e si cerca il tratto che vale di più. Funzionano col mouse, col dito e con la tastiera.
- Sotto ci sono tutti i 38 algoritmi, ognuno con una piccola anteprima che si muove. Aprendone uno parte da solo e una papera racconta ogni passo.
- I dati si cambiano con le mani. Le barre si trascinano, i nodi di un grafo si spostano e si collegano toccandoli, e la scena riparte subito con i numeri nuovi. Con i suoni accesi ogni numero ha la sua nota.

**Per cominciare**

- La pagina iniziale è un paesaggio da toccare, e dentro ci sono nascosti cinque algoritmi veri. I cipressi si mettono in fila con InsertionSort, le strade tra le case le sceglie Dijkstra, le papere sono una coda, il melo è uno heap e la sera le finestre si accendono una dopo l'altra con una visita in ampiezza.
- *Una al volo* è una frase da giudicare vera o falsa trascinando una carta. La spiegazione arriva subito.
- In giro per l'app c'è una paperella di gomma. Chi programma ne tiene una sulla scrivania per spiegarle il codice ad alta voce, e questa ogni tanto risponde con un consiglio.

**Per imparare**

- Ogni capitolo ha una lezione con esempi presi dalla vita di tutti i giorni, figure da toccare e dimostrazioni che si aprono un passo alla volta. Le formule si possono far leggere simbolo per simbolo.
- Accanto a ogni animazione c'è lo pseudocodice, con la riga in corso evidenziata. Con *Prova tu* l'animazione si ferma e chiede a te la mossa successiva. Dentro trovi gli ordinamenti e la ricerca binaria, pile, code e array dinamici, alberi di ricerca e AVL, tabelle hash, heap e Union-Find, Hanoi, algoritmi greedy e programmazione dinamica, Huffman, Karatsuba, le visite dei grafi, gli alberi di copertura e i cammini minimi.
- Le carte sono 107 domande di teoria. Quelle che sai tornano dopo 1, 3, 7, 16 e 35 giorni, quelle che sbagli il giorno dopo.
- Nei laboratori disegni un grafo e ci fai girare sopra un algoritmo, costruisci alberi e heap, fai correre gli ordinamenti uno contro l'altro e riempi una tabella hash.
- La tabella dei costi si può anche coprire, per vedere se te li ricordi.

**Per esercitarti**

- I tipi di esercizio sono 92, divisi per capitolo. Molte risposte si danno toccando nodi, celle e archi, altre trascinando i pezzi nell'ordine giusto. Si può chiedere di insistere su quelli che sbagli.
- Ogni giorno ci sono sei esercizi uguali per tutti e tre piccole missioni. Se salti un giorno puoi recuperarlo entro 60.
- Ogni lunedì cambia il tema della sfida della settimana, che ha dieci esercizi a tempo.
- I giochi sono dodici. In *Testa a testa* si gioca in due con un telefono solo, nella *Tombola dei costi* si segnano i costi sulla cartella, in *Caccia al bug* si cerca la riga sbagliata, in *Dimostrazioni a pezzi* si rimettono in ordine 20 dimostrazioni. Gli altri sono *La pila*, *Codice a pezzi*, *Scala di crescita*, *Contro il fantasma*, *Complessità lampo*, *Algoritmo misterioso*, *Indovina l'ordinamento* e *Vero o falso*.

**Per arrivare pronti all'esame**

- Il piano di studio parte dalla data dell'esame e divide lezioni, esercizi e prove nei giorni che restano. Si aggiorna ogni mattina. Se la data non c'è ancora, un cursore fa vedere come cambierebbero le giornate.
- Nel libretto c'è una prova a tempo per ognuno dei 14 capitoli, con un voto in trentesimi che puoi accettare o rifiutare.
- La prova d'esame ha il numero di esercizi e la durata che scegli, e alla fine mostra la correzione e i capitoli da rivedere.
- I progressi si salvano nel tuo account e sul dispositivo.

C'è anche un *Disegno che cresce*, un quadro fatto con le onde dell'algoritmo di Dijkstra. È costruito con p5.js, si può regolare e scaricare come immagine. L'idea da cui nasce è raccontata in [`arte/RILASSAMENTO.md`](arte/RILASSAMENTO.md), e `npm run art` genera la versione che funziona da sola, `public/arte/rilassamento.html`.

Sul computer `Ctrl K` (o `/`) apre la ricerca.

## Sul telefono

L'app si installa dal browser, senza passare da uno store.

- Su **Android** con Chrome apri l'indirizzo e tocca *Installa*, nella pagina iniziale o nella pagina dedicata al telefono. Se non lo vedi, apri il menu con i tre puntini, poi *Aggiungi a schermata Home* e *Installa*.
- Su **iPhone** con Safari tocca *Condividi* e poi *Aggiungi alla schermata Home*.
- Sul **PC** con Chrome o Edge c'è l'icona di installazione nella barra degli indirizzi.

Dopo la prima apertura funziona anche senza connessione. Quando esce una versione nuova l'app se ne accorge e propone di aggiornarsi.

Al primo avvio si entra con il proprio account e i progressi sono già lì. Senza connessione si studia lo stesso, e quando torna la rete le due copie si uniscono.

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

React 18, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Lucide React, KaTeX, d3-scale/d3-shape/d3-force, p5.js, qrcode-generator, Vitest. I caratteri sono Literata e Atkinson Hyperlegible, presi da Fontsource e inclusi nel build. Il service worker è generato da `scripts/offline.mjs`.
