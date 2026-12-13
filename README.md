# G64 — Gilfoyle's Son of Anton

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon, PubQuiz v2, og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Medlemmer

- Mads Joachim Rød

## PubQuiz v2

En lokal quizapp der en vennegjeng lager en quiz med 20 kontrollerte spørsmål, deler den med en kode og ser fasit med kilder. Appen kjører lokalt og krever verken konto, nøkler, Docker, internett eller eksterne tjenester.

Status: S1 (spørsmålsbank, database og import) er godkjent. Den godkjente spørsmålsbanken har 120 faglig kontrollerte spørsmål i seks kategorier på tre nivåer. S2 (opprett quiz) er godkjent: velg nivå og fire kategorier, eller «Godt og blandet», på <http://localhost:3000/#/lag> og få en tilgangskode på seks tegn. S3 (åpne quiz med koden på forsiden) er til kontroll. Quizspiller og fasit kommer i S4.

### Krav

- Node.js 24 (se `.nvmrc`). Med nvm: `nvm use`.
- npm (følger med Node).

### Oppstart

```sh
npm ci
npm start
```

Appen kjører da på <http://localhost:3000>. Ingen `.env`-fil er nødvendig. Ved første oppstart opprettes databasen `var/pubquiz.db`, og spørsmålsbanken `data/questions.json` importeres automatisk. Serverloggen viser hvor mange spørsmål som ble importert, og en dekningsmatrise (kategori × nivå) som viser hvilke kategorier som kan velges på hvert nivå.

Stopp appen med `Ctrl+C`.

### Tester

```sh
npm test
```

Testene bruker egne testdata i `tests/fixtures/` og egne midlertidige databaser. De rører ikke `var/pubquiz.db`. Datatesten (`tests/data.test.js`) leser den faktiske spørsmålsbanken `data/questions.json`, kontrollerer at den følger datakontrakten og at alle tre nivåene har minst fire valgbare kategorier, og importerer den i en midlertidig database.

Formatering: `npm run format` (Prettier).

### Spørsmålsbanken og ny import

Spørsmålene kommer bare fra `data/questions.json`, som følger [datakontrakten](docs/datakontrakt.md). Importen validerer hele filen først. Én feil stopper importen, ingenting lagres, og feilmeldingen viser hvilket spørsmål og hvilket felt som er feil.

Importen skjer bare når databasen er tom. Senere oppstarter leser ikke filen og endrer ingenting, slik at lagrede quizer og koder beholdes.

**Ny import:** Stopp appen, slett den lokale databasefilen (`var/pubquiz.db`) og start appen igjen. **Dette sletter også alle tidligere opprettede quizer og tilgangskoder.**

Banken er laget i P1 og godkjent av Mads. Den faglige kontrollen av alle 120 spørsmål, med korrigeringer, opphav og begrensninger, ligger i [docs/p1-kontroll/](docs/p1-kontroll/README.md). Appens egne kontroller står i [docs/testresultater.md](docs/testresultater.md). For å prøve appen med testdata i stedet for den ekte banken:

```sh
PUBQUIZ_QUESTIONS=tests/fixtures/questions-valid.json PUBQUIZ_DB=var/test.db npm start
```

### Valgfrie innstillinger

Tre miljøvariabler har standardverdier og trengs ikke (se `.env.example`). Appen leser ikke `.env`-filer, så sett dem i skallet ved behov.

| Variabel | Standard | Bruk |
| --- | --- | --- |
| `PORT` | `3000` | Port for webserveren |
| `PUBQUIZ_DB` | `var/pubquiz.db` | Lokal SQLite-database |
| `PUBQUIZ_QUESTIONS` | `data/questions.json` | Spørsmålsbanken som importeres |

### Flere enheter

Appen kjører som én lokal instans og gjør ingen kall til internett. To nettleservinduer på samme maskin (for eksempel en vanlig og en privat fane) bruker samme instans via `http://localhost:3000`. Andre enheter, som mobiler, kan bare bruke appen hvis de har lokal nettverkstilgang til maskinen som kjører den. Appen publiseres ikke.

### Dokumentasjon

- Planlegging (BMAD): `_bmad-output/planning-artifacts/` (brief, PRD, UX, arkitektur og stories i `epics.md`)
- Beslutninger: [docs/beslutninger.md](docs/beslutninger.md)
- Testresultater per K-ID: [docs/testresultater.md](docs/testresultater.md)
- KI-økter og prompts: [docs/ki-okter/](docs/ki-okter/README.md)
