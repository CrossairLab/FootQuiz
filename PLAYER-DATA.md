# Archivio giocatori FootQuiz

`player-archive.js` è un’istantanea compatta dei calciatori con presenze o trasferimenti collegati ai cinque campionati nazionali europei principali.

- **Storico, presenze e trasferimenti:** [dcaribou/transfermarkt-datasets](https://github.com/dcaribou/transfermarkt-datasets), licenza CC0-1.0. Snapshot dei dati fino al 6 luglio 2026. Le presenze vengono usate per i club effettivamente rappresentati; i passaggi di mercato restano nello storico anche quando non attestano una presenza.
- **Rose correnti:** roster ESPN Soccer API dei campionati Premier League, La Liga, Bundesliga, Serie A e Ligue 1. L’istantanea inclusa è la stagione 2026-27, acquisita durante la generazione del file.
- **Generazione:** `node tools/import-player-archive.mjs`. Lo script legge i CSV compressi Transfermarkt da `.build/player-source` e aggiorna le rose ESPN. I CSV sorgente non sono inclusi nella distribuzione.

I valori di mercato indicano il massimo registrato nel dataset, non una quotazione live. Per i giocatori senza ritratto concesso in licenza viene mostrata una sagoma generica.
