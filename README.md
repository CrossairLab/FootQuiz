# FootQuiz

Gioco di cultura calcistica a tempo, in italiano.

## Avvio

Con Node.js 22.13 o superiore installato, nella cartella del progetto esegui `npm start` e apri http://localhost:3000.

Per giocare solo contro l’IA puoi anche aprire index.html direttamente.

## Giocare con amici

Avvia il server e apri il sito da ogni dispositivo. Sulla stessa rete locale usa l’indirizzo IP del computer che ospita il server, seguito da `:3000`. Per giocare da reti diverse serve pubblicare il server Node.js su un servizio di hosting raggiungibile da tutti.

Scegli Duello online oppure Triangolare. Un giocatore crea la stanza e comunica il codice agli altri, che scelgono la stessa modalità ed entrano. La partita parte quando la stanza è piena.

## Regole

Cinque round da 20 secondi. Scegli un suggerimento e conferma prima della fine del tempo. Le risposte valgono da 1 a 5 punti secondo una rarità stimata. Le stanze online sono conservate in memoria e si perdono al riavvio del server.

Il catalogo delle domande e delle risposte è in questions.js. Le risposte disponibili e i punteggi sono definiti manualmente.

## Verifica

`node test-room.cjs` avvia un server temporaneo e verifica la creazione di una stanza a tre, l’ingresso e l’invio di una risposta.

## Profilo e gettoni

Ogni vittoria con almeno un punto assegna 100 gettoni. Anche un primo posto a pari merito vale come vittoria. I titoli si sbloccano in base ai gettoni guadagnati in totale, fino a Campione del Mondo a 10.000. Gli acquisti riducono il saldo disponibile e mantengono i titoli sbloccati.

Senza account il profilo resta nel browser. Accedendo, profilo, gettoni, acquisti e pronostici vengono sincronizzati con il database SQLite del server.

## Test aggiuntivi

`node test-profile.cjs` verifica ricompense, progressione e ricerca dei nomi.

## Difficoltà e profilo

Prima di una sfida contro l’IA puoi scegliere Facile, Normale o Difficile. Il livello modifica la frequenza degli errori e la preferenza dei bot per le risposte rare.

Dal profilo puoi salvare una bio, la squadra del cuore, il giocatore preferito e una foto JPG, PNG, WebP o GIF fino a 8 MB. La foto viene ritagliata al centro e ridimensionata. Nelle stanze online viene mostrata agli altri partecipanti.

## Domande e difficoltà

Il catalogo contiene 32 domande divise in Facile, Normale e Difficile. Nelle sfide contro l’IA il livello selezionato determina sia le domande sia lo stile del bot. Quando confermi o passi, il timer si ferma e vengono mostrati i risultati del round. Le partite online mantengono il timer condiviso.

I nomi suggeriti sono raccolti in catalog.js. Le risposte valide, i punti e i livelli delle domande sono in questions.js.

`node test-timer.cjs` verifica la selezione delle domande e l’arresto del timer.

## Football Center

Il centro offre pronostici gratuiti indipendenti su esito, gol e marcatori. Ogni previsione corretta assegna 20 gettoni. Non sono previste puntate, quote o moltiplicatori.

Per i dati reali serve un token di [football-data.org](https://www.football-data.org/). Con Node.js 22.13 o superiore, imposta la variabile nel terminale PowerShell prima di avviare il server.

```powershell
$env:FOOTBALL_DATA_TOKEN = "IL_TUO_TOKEN"
npm start
```

Apri http://localhost:3000. Il server mostra le competizioni disponibili per il piano tra Serie A, Premier League, La Liga, Bundesliga, Ligue 1, Champions League ed Europa League. La copertura dell’Europa League e dei marcatori dipende dal servizio e dal piano. Il piano gratuito può avere risultati ritardati. I marcatori restano in attesa se mancano i dati degli eventi.

I pronostici sono salvati nel browser e vengono verificati all’aggiornamento dei dati. Il centro aggiorna il tabellone ogni 60 secondi mentre è aperto.

`node test-football.cjs` verifica il collegamento usando dati simulati nei test.

### Dati pubblici senza token

Senza token, il server usa [OpenFootball](https://github.com/openfootball/football.json) per i cinque campionati. I dati sono aggiornati periodicamente, senza diretta. In assenza di connessione usa le copie locali della stagione 2026/27 in data/. Le classifiche locali sono calcolate dai risultati disponibili e possono differire da quelle ufficiali.

Champions League, Europa League, marcatori e risultati in diretta richiedono un servizio con copertura adeguata. La modalità football-data.org resta disponibile configurando il token. Il centro offre solo pronostici gratuiti con ricompense fisse.


## Avvio e account

In PowerShell apri la cartella del progetto ed esegui

```powershell
Set-Location D:\footquiz
npm start
```

Apri http://localhost:3000 nel browser. Lascia aperto il terminale mentre giochi. Per fermare il server premi Ctrl+C.

Premi Accedi e poi Crea un account. Il database viene creato automaticamente in `data/footquiz.sqlite`. Il profilo ospite viene copiato nel nuovo account. Per ritrovarlo su un altro dispositivo, collegati allo stesso server e accedi con lo stesso account.

Le modifiche vengono sincronizzate automaticamente. Nel menu Account puoi salvare manualmente o ricaricare il profilo dal database. Conserva una copia del database se vuoi trasferire il server.

`node test-accounts.cjs` verifica il salvataggio e il recupero dopo il riavvio.

## Indovina la squadra

La modalità offre 112 stemmi di club di nove paesi, cinque opzioni per domanda e dieci round da 20 secondi, sia contro l’IA sia online. Contro l’IA puoi scegliere tre difficoltà. Per il duello online crea una stanza e condividi il codice.

Ogni risposta corretta vale un punto. Il primo classificato riceve il premio fisso di 100 gettoni previsto dalle sfide.

Gli stemmi provengono dal repository pubblico [football-logos](https://github.com/JoseArroyave/football-logos). I marchi appartengono ai rispettivi titolari.

## Interfaccia e sfida del giorno

La home include navigazione, guida rapida e una sfida giornaliera di cinque stemmi. La selezione cambia ogni giorno alle 00:00 UTC. Il risultato perfetto assegna 50 gettoni una volta al giorno al profilo. Le vittorie nelle modalità competitive continuano a valere 100 gettoni.

## Preparazione alla pubblicazione

Requisiti per l’avvio diretto: Node.js 22.13 o superiore. Prima del rilascio esegui

~~~powershell
npm test
npm start
~~~

Il controllo di disponibilità è disponibile su `/api/status`. La porta si configura con la variabile `PORT`. Per conservare gli account su un disco persistente imposta `FOOTQUIZ_DB` al percorso del file SQLite su quel disco.

### Container

Dalla cartella del progetto, con Docker installato, puoi creare ed eseguire il container

~~~powershell
docker build -t footquiz .
docker run --name footquiz -p 3000:3000 -v footquiz-data:/app/storage footquiz
~~~

Apri http://localhost:3000. Il volume conserva il database tra i riavvii del container. Per i dati calcistici in diretta configura `FOOTBALL_DATA_TOKEN` nell’ambiente del servizio di hosting. La copertura dipende dal piano del fornitore.

### Hosting pubblico

Scegli un servizio che esegua Node.js o container e offra un disco persistente. Configura la porta assegnata dal servizio e un indirizzo HTTPS pubblico. Usa una singola istanza per le stanze online, che risiedono nella memoria del processo e si chiudono al riavvio. Configura backup periodici del database e verifica il ripristino prima del lancio.

Prima di aprire il sito al pubblico, prepara l’informativa sulla privacy e i contatti del gestore, verifica i diritti d’uso di logo e stemmi e prova accesso, stanze e Football Center da due dispositivi. Le foto profilo sono dati caricati dagli utenti. I pronostici sono gratuiti e assegnano ricompense fisse.

## Aggiornamento classifiche e risultati

Senza `FOOTBALL_DATA_TOKEN`, il Football Center usa le pagine dati ESPN per Serie A, Premier League, La Liga, Bundesliga, Ligue 1, Champions League ed Europa League. Le classifiche mostrano la stagione e l’orario dell’ultima lettura. Il centro aggiorna i dati ogni 30 secondi mentre è visibile. La fonte può avere ritardi e aggiornare le classifiche solo al termine delle partite. La disponibilità dipende da ESPN e dalla connessione.

La fonte ESPN non offre a FootQuiz una garanzia di servizio. Prima della pubblicazione verifica le condizioni d’uso e valuta un fornitore dati con licenza e copertura live adeguata. Con `FOOTBALL_DATA_TOKEN` configurato viene usato football-data.org, con la copertura e i limiti del relativo piano. I vecchi file OpenFootball non vengono usati come classifica live.

## Community

La home include classifiche globali, settimanali (da lunedì UTC) e tra amici, matchmaking per duelli, inviti tramite link, immagini condivisibili dei risultati, trofei ed eventi a tema contro il bot.

Per classificarsi occorre accedere con un account e attivare la visibilità nelle Classifiche. Il nome utente e i risultati diventano visibili agli altri. La classifica considera i duelli online completati da account distinti. Gli amici si aggiungono per nome utente. Il matchmaking abbina duelli dello stesso tipo, cercando una valutazione simile.

I link di invito usano l’indirizzo del sito aperto. Per condividerli con persone fuori dalla rete locale serve l’indirizzo pubblico HTTPS del server. I link funzionano finché la stanza è in attesa. Le immagini dei risultati si possono condividere sui dispositivi compatibili o scaricare in PNG.

`npm test` include la verifica di matchmaking, amici e classifiche. Prima della pubblicazione consulta anche le indicazioni sui dati calcistici e sulla conservazione del database.

## Applicazione desktop Windows x64

Scarica `FootQuiz-Windows-x64.zip` dalla sezione Releases del repository GitHub. Estrai tutto lo ZIP e apri `FootQuiz.exe` nella cartella estratta. L’app avvia e arresta automaticamente il server locale. Non richiede Node.js installato sul computer.

Il database desktop viene conservato nella cartella dati dell’app FootQuiz dell’utente. L’app locale usa il proprio database. Per giocare online con persone su altri dispositivi serve un server condiviso raggiungibile. È possibile collegare l’app a un server esistente avviandola con `--server=https://indirizzo-del-server`.

### Creare lo ZIP

Su Windows x64, con Node.js 24 x64 installato

~~~powershell
npm ci
npm test
npm run build:windows
~~~

Il file viene creato in `dist/FootQuiz-Windows-x64.zip`. Il pacchetto contiene Electron e il runtime Node del computer di compilazione. Le licenze sono incluse nel pacchetto.

Il workflow GitHub Actions crea una release per la versione indicata in package.json quando si aggiorna main. Per una nuova release incrementa la versione. Il sito web online richiede un servizio di hosting Node.js o Docker con disco persistente.

## Sito installabile

La pubblicazione su GitHub Pages genera una PWA in `site/` con `node build-web.mjs`.
Apri il sito HTTPS e scegli **Installa app** dal sito o dal menu di Chrome/Edge.
Su Safari iOS usa Condividi → Aggiungi alla schermata Home.

La versione Pages conserva profilo e gettoni nel browser. Le modalità contro i bot e
la sfida giornaliera funzionano anche offline dopo la prima visita. Duelli tra
dispositivi, account sincronizzati, amici e classifiche globali richiedono il
server Node.js descritto sopra. I risultati calcistici dipendono dalla disponibilità
della fonte ESPN e dalla connessione.

Per pubblicare, in Settings → Pages → Build and deployment seleziona GitHub Actions.
Il workflow pubblica il sito a ogni aggiornamento di main.
