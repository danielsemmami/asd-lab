# Mathsterclass

**Apri l'app:** https://danielsemmami.github.io/mathsterclass/

![La pagina iniziale di Calcolo numerico, con una mappa a curve di livello e una discesa del gradiente che cerca il fondo](public/schermate/pc-calcolo.webp)

Un'app sola per studiare più materie. Per ora ci sono **Algoritmi e strutture dati** e **Calcolo numerico**. Si legge una lezione, si guarda un metodo mentre lavora, si prova a farlo da soli e poi ci si allena su esercizi come quelli dell'esame. Dal profilo si passa da un corso all'altro, e ognuno ha il suo aspetto e i suoi progressi.

Funziona sul computer, su Android e su iPhone, anche senza connessione.

## Algoritmi

![Gli esercizi d'esame di Algoritmi, con le prove in cui è uscito ogni argomento](public/schermate/pc-esercizi.webp)

- **14 lezioni** con figure da toccare e dimostrazioni che si aprono un passo alla volta.
- **38 algoritmi animati**. Ognuno mostra lo pseudocodice e le strutture che usa, per esempio che cosa c'è adesso nella coda. Con *Prova tu* l'animazione si ferma e chiede la mossa successiva.
- **97 esercizi d'esame** in 23 argomenti, con dati sempre nuovi. Si svolgono un passo alla volta oppure su un foglio, e accanto a ogni argomento si vede in quali prove passate è uscito.
- **La prova d'esame** ha quattro esercizi in due ore. Si può comporre a caso oppure sul modello di 22 prove passate, si può stampare e si riprende se la pagina si chiude.
- 92 tipi di esercizio breve, 107 carte da ripassare, 12 giochi, dieci giochini sugli algoritmi e cinque laboratori.

## Calcolo numerico

![Il metodo di Newton che segue la tangente, con il codice Python accanto](public/schermate/pc-metodo.webp)

- **13 lezioni** che seguono il programma dagli errori di arrotondamento alle immagini, con grafici da muovere.
- **21 metodi animati** con il codice Python accanto. Matrici, funzioni e punti di partenza si cambiano a mano.
- **384 domande d'esame** con la spiegazione di ogni risposta, e una domanda del giorno.
- **14 prove già pronte** più quelle composte al momento, con correzione e voto.
- Un formulario di 82 formule, 144 carte, 15 giochi e otto laboratori. In uno si carica una foto e la si comprime con la SVD. La foto resta sul dispositivo.

## In tutti i corsi

- Il **piano di studio** parte dalla data dell'esame e divide lezioni, esercizi e prove nei giorni che restano. Si aggiorna ogni mattina e tiene conto dei giorni liberi.
- Le **sfide online** sono sette domande uguali per tutti e due. Si gioca contro chi capita, contro una persona scelta per nome o con un link da mandare.
- Il **libretto** ha una prova a tempo per capitolo, con un voto che si può rifiutare.
- Livelli, traguardi, missioni e giorni di fila. Gli XP di tutti i corsi si sommano.

Sul computer `Ctrl K` o `/` apre la ricerca.

## Sul telefono

- **Android dal browser.** Con Chrome apri l'indirizzo e tocca *Installa*, nella pagina iniziale o in *Installa l'app*.
- **Android con un file.** Nella stessa pagina c'è [`mathsterclass.apk`](public/mathsterclass.apk), 33 KB. Il telefono chiede il permesso di installare da questo browser, perché non arriva dal Play Store.
- **iPhone e iPad.** Con Safari tocca *Condividi*, scegli *Aggiungi alla schermata Home*, attiva *Apri come app web* e tocca *Aggiungi*.
- **Computer.** Con Chrome, Chromium o Edge apri *Installa l'app* e tocca *Installa qui*.

Dopo la prima apertura si studia anche senza rete. I progressi si salvano sul dispositivo e si uniscono a quelli dell'account appena torna la connessione. Quando esce una versione nuova l'app propone di aggiornarsi. Se cambiano il nome o l'icona, i file delle icone prendono un nome nuovo, perché è da quello che il telefono se ne accorge.

## Account e sicurezza

Per usare l'app serve un account con nome utente e password, senza email. Dietro c'è un progetto [Supabase](https://supabase.com), cioè Postgres con autenticazione.

- Le password le gestisce Supabase Auth. Nel database c'è solo l'impronta bcrypt, e i tentativi sono limitati per indirizzo IP.
- L'app non scrive SQL. Chiama funzioni del database passando i valori come parametri tipizzati, quindi quello che si digita resta testo.
- Con la Row Level Security ogni persona legge e scrive solo la propria riga, anche interrogando il database senza passare dall'app.
- Eliminare l'account o creare un codice di recupero richiede la password digitata negli ultimi cinque minuti.
- Dal profilo si può uscire da tutti gli altri dispositivi, per esempio da un computer condiviso lasciato aperto.
- Una Content Security Policy fa eseguire alla pagina solo i propri file e la fa parlare solo con il proprio database. Dentro la pagina di un altro sito l'app non si apre.
- Un solo punto del codice, `src/lib/fidato.ts`, può creare HTML, e lo usa per le formule. Nei browser con i Trusted Types ogni altro tentativo viene bloccato.
- La pubblicazione usa azioni fissate alla loro impronta, installa le librerie senza far eseguire loro comandi e ne controlla le firme.
- Nelle sfide è il database a scegliere le domande, correggere le risposte e misurare il tempo. L'app non gli manda mai un punteggio.
- L'app Android accetta solo gli indirizzi del sito, manda gli altri al browser e non ha nessun ponte fra la pagina e il telefono.
- `src/account.test.ts` e `src/sfide/*.test.ts` provano questi attacchi su un Postgres vero a ogni pubblicazione.

Il codice e i contenuti sono pubblici come il repository, comprese le risposte giuste delle sfide. Chi le cercasse nel codice potrebbe rispondere bene, ma non può inventarsi punti o tempi.

La chiave in `supabase/config.json` è quella pubblica (*publishable*) e può stare nel repository. La chiave segreta (*secret*, *service_role*) non va mai messa qui.

Le pagine [`privacy.html`](public/privacy.html) e [`condizioni.html`](public/condizioni.html) spiegano quali dati si usano e con quali regole. Chi si iscrive conferma di avere almeno 14 anni. Il build raccoglie in `licenze.txt` le licenze delle librerie. Chi pubblica una propria copia deve metterci il proprio nome e i propri contatti.

### Collegare un database

1. Crea un progetto su Supabase, regione europea.
2. In **SQL Editor** esegui tutto `supabase/schema.sql`. Si può rieseguire quando si vuole e non cancella dati.
3. In **Authentication**, provider **Email**, togli *Confirm email*, accendi *Require current password when updating* e porta la lunghezza minima della password a 10.
4. Copia l'indirizzo del progetto e la chiave *publishable* in `supabase/config.json`.

Il piano gratuito mette in pausa i progetti senza attività da una settimana. Si riattivano dal pannello di Supabase, e nel frattempo chi è già entrato continua a studiare sul dispositivo.

## Avvio in locale

Serve Node.js 20.19 o più recente.

```bash
npm install
```

```bash
npm run dev
```

Per provare gli account e le sfide senza toccare il database vero servono due terminali, uno con il database finto e uno con l'app.

```bash
npm run db:locale
```

```bash
npm run dev:locale
```

Gli altri comandi sono `npm test` per le prove automatiche, `npm run build` per la versione da pubblicare in `dist/` e `npm run preview` per guardarla.

## Aggiornare i contenuti

| Che cosa | Dove |
|---|---|
| Lezioni, domande, carte e giochi di un corso | `src/corsi/<corso>/content` |
| Algoritmi e metodi animati | `src/corsi/<corso>/algorithms` |
| Esercizi d'esame di Algoritmi e prove passate | `src/corsi/asd/scritto` |
| Colori e caratteri di un corso | `src/temi.css` |

Dopo aver cambiato domande o esercizi usati nelle sfide, `npm run banca` riscrive le risposte giuste in fondo a `supabase/schema.sql`. Poi lo script va rieseguito nell'SQL Editor. Se qualcuno se ne dimentica, una prova automatica ferma la pubblicazione.

Per **aggiungere un corso** si crea una cartella in `src/corsi` che esporta un oggetto di tipo `Corso`, descritto in `src/corsi/tipi.ts`, e si aggiunge una riga in `src/corsi/indice.ts`. Menu, ricerca, piano, libretto, sfide e profilo lo leggono da lì. Gli account già esistenti non vanno toccati.

L'app Android si ricostruisce solo se cambia il suo guscio, con `android/costruisci.sh`. Servono Java 17 e una connessione. La chiave della firma sta in `~/.mathsterclass-firma`, fuori dal repository. Va conservata, perché senza non si può aggiornare l'app già installata.

## Pubblicazione

Ogni push su `main` esegue le prove, compila e pubblica il sito con GitHub Pages (`.github/workflows/deploy.yml`). In **Settings → Pages** la sorgente deve essere **GitHub Actions**. I percorsi sono relativi e gli indirizzi usano `#`, quindi va bene qualunque nome di repository.

`dist/index.html` non si apre con un doppio clic, serve un server come `npm run preview`.

## Tecnologie

React 18, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Lucide, KaTeX, d3, p5.js, qrcode-generator, Supabase Auth, Vitest e PGlite. I caratteri sono Literata, Anybody e Atkinson Hyperlegible, presi da Fontsource e inclusi nel build. Il service worker è generato da `scripts/offline.mjs`.

I due disegni generativi sono raccontati in [`arte/RILASSAMENTO.md`](arte/RILASSAMENTO.md) e [`arte/BACINI.md`](arte/BACINI.md).
