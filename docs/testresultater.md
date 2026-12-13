# Testresultater

Faktiske resultater per K-ID. Kommandoer og utfall er kopiert fra kjøringene. Manuelle tester står med dato og hvem som utførte dem.

## S1 – Spørsmålsbank, database og import

Branch `s1-sporsmalsbank`. Miljø: Node 24.21.0, npm, Linux (WSL2). Testdata: `tests/fixtures/questions-valid.json` (75 testspørsmål, fem testkategorier, kilder på `example.org`).

### Automatiske tester

Kommando: `npm test` (`node --test "tests/**/*.test.js"`).

Resultat 13.12.2026 etter justeringen av S1-05:

```text
ℹ tests 76
ℹ suites 11
ℹ pass 75
ℹ fail 0
ℹ cancelled 0
ℹ skipped 1
ℹ todo 0
```

Testen som hoppes over, er datatesten mot den faktiske banken. Den venter på godkjent P1-bank (se K01 og K02 under).

| K-ID / FR | Akseptansetest i `epics.md` | Testfil | Resultat |
| --- | --- | --- | --- |
| K01, FR-1 | Manglende felt (alle seks), tom streng, feil type, `difficulty` 0, 4, `"2"`, 1.5 og `null`, ugyldig URL (fire varianter), dobbel `id`, samme normaliserte tekst, ugyldig JSON, toppnivå som ikke er array. Meldingen viser spørsmålets nummer, `id` og felt. | `tests/validate.test.js` | Bestått |
| K01, FR-1 | Samme feil ved import: filen avvises, og ingen rader lagres i `questions` eller `categories`. Feil midt i lagringen gir ROLLBACK. | `tests/database.test.js` | Bestått |
| K01, FR-1 (S1-05) | Konservativ normalisering: tegnsetting rundt ord fjernes, meningsbærende tegn bevares (`C++`, `C#`, `2+2`, `3.5`, `AC/DC`, `e-post`, `50 %`, `Don't`). «C++», «C#» og «C» godtas som ulike spørsmål. | `tests/validate.test.js` | Bestått |
| K01, FR-1 (B-18) | Ekstra felt avviser ikke filen og lagres ikke. | `tests/validate.test.js`, `tests/database.test.js` | Bestått |
| K02, FR-2 | Fire spørsmål gir ikke valgbar kategori, fem og seks gir valgbar. Tre valgbare kategorier gir ikke brukbart nivå, fire gir brukbart. | `tests/quiz.test.js` | Bestått |
| K02, FR-2 | Dekningsmatrisen skrives til loggen ved oppstart og markerer celler og nivåer som ikke er valgbare. | `tests/quiz.test.js`, `tests/server.test.js` | Bestått |
| FR-3 | Uten databasefil: databasen opprettes, alle 75 spørsmål importeres, og matrisen logges. | `tests/server.test.js` | Bestått |
| FR-3 | Med lagret quiz (lagt inn med SQL, siden opprettelse kommer i S2): etter ny oppstart er quizen, de 20 posisjonene og banken uendret, og filen leses ikke. | `tests/database.test.js`, `tests/server.test.js` | Bestått |
| Tidlig K09 | Standardkonfigurasjon uten `.env`. `npm start` serverer `public/`. | `tests/server.test.js` | Bestått |
| K01 automatisk, K02 | Den godkjente `data/questions.json` består valideringen, og alle tre nivåene har minst fire valgbare kategorier. | `tests/data.test.js` | **Hoppet over.** Filen finnes ikke ennå. |

Formatering: `npm run format` kjørt uten feil.

### Manuelle kontroller

| Dato | Utført av | Kontroll | Resultat |
| --- | --- | --- | --- |
| 13.12.2026 | Claude Code | `npm start` uten `data/questions.json` | Stopper med «Fant ikke spørsmålsbanken … Se README, avsnittet om spørsmålsbanken.» |
| 13.12.2026 | Claude Code | `npm start` med `PUBQUIZ_QUESTIONS` satt til fixture | Database opprettet, 75 spørsmål importert, dekningsmatrise logget (nivå 1: 5, nivå 2: 4, nivå 3: 4 valgbare kategorier), appen svarer på oppgitt port. |
| 13.12.2026 | Claude Code | Ren klon av branchen (`45980a8`): `git clone`, `npm ci`, `npm test` | `npm ci` uten feil og 0 sårbarheter. `npm test`: 65 bestått, 0 feilet, 1 hoppet over (datatesten). Ingen `.env` eller nøkler brukt. Kjøres på nytt før Codex-kontrollen. |

### Gjenstår før S1 kan lukkes

- K01: Den godkjente P1-banken legges ordrett i `data/questions.json`, datatesten kjøres og består, og den faglige kontrollen fra P1 dokumenteres.
- K02: Datatesten viser at alle tre nivåene er brukbare med den faktiske banken.
- Tidlig K09: `npm ci` og `npm start` fra ren klon med den faktiske banken.
