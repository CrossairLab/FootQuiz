# Dati sui trasferimenti

Tiago Cumetti, *Football Transfers Dataset (2005–2024)*, Zenodo.
DOI: https://doi.org/10.5281/zenodo.17921143
Licenza dichiarata: Creative Commons Attribution 4.0 International
https://creativecommons.org/licenses/by/4.0/

L’archivio derivato conserva nomi, anno, club di origine e destinazione e
informazioni sui campionati. Sono stati rimossi i record privi di club,
i duplicati e i campi non necessari al gioco. I nomi omonimi sono
disambiguati con la data di nascita o un identificatore.

I trasferimenti possono includere prestiti e rientri. La presenza di un
trasferimento non dimostra una presenza in prima squadra. Le domande
su presenze effettive usano l’archivio manuale separato careers.js.
Il dataset copre il periodo 2005–2024 e non tutte le competizioni.

Per rigenerare l’archivio dal CSV originale
`node tools/import-transfers.cjs percorso/al/file.csv`
