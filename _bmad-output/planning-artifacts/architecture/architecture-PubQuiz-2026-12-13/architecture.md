---
name: 'PubQuiz v2'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'lagdelt monolitt: HTTP-ruter → quizmotor (rene funksjoner) → database'
scope: 'Hele PubQuiz v2: import av spørsmålsbank, opprettelse, deling, spill og fasit'
status: draft
created: '2026-12-13'
updated: '2026-12-13'
binds: [FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-10, FR-11]
sources:
  - ../../prds/prd-PubQuiz-2026-12-13/prd.md
  - ../../ux-designs/ux-PubQuiz-2026-12-13/EXPERIENCE.md
  - ../../inputs/godkjent-plan-v2-2026-12-13.md
companions:
  - ../../../../docs/datakontrakt.md
---

# Arkitektur – PubQuiz v2

Status: utkast til godkjenning av Mads (P2). Rammen (stack, fire tabeller, foreslått filstruktur) er låst i den godkjente planen. Dokumentet presiserer reglene som må holde når S1–S4 bygges hver for seg.

Merk: [`../technology.md`](../technology.md) beskriver oppsettet til et annet prosjekt og var referansemateriale fra september. Den er ikke PubQuiz-arkitektur og gjelder ikke v2.

## Mønster

Én Node-prosess med Express. Den serverer både API og statiske filer på én port. Koden er lagdelt, og avhengigheter går bare nedover.

```mermaid
flowchart TD
  UI["public/ (index.html, app.js, styles.css)"] -->|fetch JSON| R["src/server.js (Express-ruter, validering av input)"]
  R --> Q["src/quiz.js (quizmotor, rene funksjoner)"]
  R --> D["src/database.js (node:sqlite, SQL, import)"]
  D --> S["src/schema.sql"]
  D --> J["data/questions.json"]
  D --> V["src/validate.js (datakontrakt)"]
```

`quiz.js` og `validate.js` kjenner verken HTTP eller database. De tar data inn og gir data ut, slik at kjernelogikken kan testes uten server.

## Arkitekturbeslutninger

### AD-1 — Låst stack [VEDTATT]

- **Gjelder:** alle
- **Hindrer:** ekstra rammeverk, byggesteg og tjenester som sensor ikke kan kjøre
- **Regel:** Node 24, Express 5, `node:sqlite`, vanlig HTML/CSS/JS, `node:test` og Prettier som devDependency. Ingen andre runtime-avhengigheter uten begrunnelse i `docs/beslutninger.md` og godkjenning av Mads. Ingen CDN, eksterne fonter eller andre internettavhengigheter under kjøring (B-21).

### AD-2 — Datakontrakten er eneste kilde til spørsmål

- **Gjelder:** FR-1, FR-2, FR-3
- **Hindrer:** at kategorier eller spørsmål hardkodes, eller at delvis gyldige data importeres
- **Regel:** Spørsmål kommer bare fra JSON-filen som følger [datakontrakten](../../../../docs/datakontrakt.md). `validate.js` validerer hele filen og returnerer alle feil. Importen skriver ingenting hvis det finnes én feil. Kategorier opprettes fra de unike `category`-verdiene i filen. Ekstra felt utover de seks obligatoriske ignoreres og lagres ikke (B-18).

### AD-3 — Import bare ved tom bank, og quizer bevares

- **Gjelder:** FR-3, FR-6
- **Hindrer:** at omstart sletter eller endrer lagrede quizer
- **Regel:** Ved oppstart kjøres `schema.sql` med `CREATE TABLE IF NOT EXISTS`. Er `questions` tom, importeres banken i én transaksjon. Ellers røres verken bank eller quizer. Ny import krever at den lokale databasefilen slettes. Det sletter også alle tidligere opprettede quizer og koder, og README skal si dette tydelig (B-12).

### AD-4 — Quizmotoren er ren og får tilfeldighet injisert

- **Gjelder:** FR-2, FR-4, FR-5
- **Hindrer:** randomisering som ikke kan testes, og regler som spres mellom UI og server
- **Regel:** `quiz.js` eksporterer rene funksjoner, blant annet `coverage(questions)`, `selectableCategories(questions, difficulty)`, `usableDifficulties(questions)`, `pickMixed(categories, rng)` og `buildQuiz(questions, difficulty, categories, rng)`. Tilfeldighet kommer inn som parameter. Standard er `crypto.randomInt`. Tester bruker en deterministisk generator. Terskler (5 spørsmål, 4 kategorier, 20 spørsmål) er navngitte konstanter i `quiz.js`. `buildQuiz` trekker fem spørsmål per kategori, stokker deretter alle 20 med Fisher–Yates og returnerer den endelige rekkefølgen (B-09). Stokkingen skjer bare én gang, ved opprettelse. Oppslag leser lagret `position` og stokker aldri på nytt.

### AD-5 — Serveren avgjør alt

- **Gjelder:** FR-4, FR-7
- **Hindrer:** at klienten kan lage ugyldige quizer
- **Regel:** All input valideres på serveren med de samme funksjonene fra `quiz.js`. Validering i nettleseren er bare for brukeropplevelsen.

### AD-6 — Atomisk lagring med håndtering av kodekollisjon

- **Gjelder:** FR-5
- **Hindrer:** halvlagrede quizer og like koder
- **Regel:** Opprettelsen skjer i én transaksjon (`BEGIN IMMEDIATE … COMMIT`). Raden i `quizzes` settes inn med en ny kode. Ved brudd på UNIQUE for `code` lages en ny kode, opptil 10 forsøk. Deretter settes 20 rader inn i `quiz_questions` med posisjon 1–20. Enhver feil gir `ROLLBACK`. Kodegeneratoren kan injiseres, slik at testene kan tvinge fram en kollisjon.

### AD-7 — Tilgangskode

- **Gjelder:** FR-5, FR-7
- **Regel:** Alfabetet er `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (32 tegn, uten 0, O, 1 og I), og koden lages med `crypto.randomInt`. Mønster: `^[A-HJ-NP-Z2-9]{6}$`. Input normaliseres med `trim()` og `toUpperCase()` før validering.

### AD-8 — Fremdrift bare i nettleseren

- **Gjelder:** FR-6, FR-8
- **Hindrer:** at én deltaker flytter en annen
- **Regel:** Serveren lagrer ingen fremdrift og ingen deltakere. Klienten lagrer posisjonen i `sessionStorage` under nøkkelen `pubquiz:<kode>`.

### AD-9 — Konfigurasjon uten .env

- **Gjelder:** FR-10
- **Regel:** Tre valgfrie miljøvariabler har standardverdier: `PORT` (3000), `PUBQUIZ_DB` (`var/pubquiz.db`) og `PUBQUIZ_QUESTIONS` (`data/questions.json`). Stiene er relative til prosjektroten. Tester setter egne verdier for egen database og fixture. `.env.example` dokumenterer variablene uten hemmeligheter.

### AD-11 — Lokal instans, ingen internettavhengighet

- **Gjelder:** FR-6, FR-10
- **Hindrer:** at «lokal kjøring» tolkes som forbud mot lokal tilkobling, eller at appen får skjulte avhengigheter til internett
- **Regel:** Appen kjører som én lokal instans og gjør ingen kall til internett eller eksterne tjenester. Klienter kobler seg til instansen over HTTP. Sensor tester med to nettleserøkter mot `http://localhost:<PORT>` på samme maskin. Andre fysiske enheter kan bare bruke appen hvis de har lokal nettverkstilgang til maskinen. Det dokumenteres som forutsetning i README, uten egen konfigurasjon og uten publisering (B-21).

### AD-10 — Testdata holdes adskilt

- **Gjelder:** FR-1, FR-2, FR-3
- **Regel:** Fixtures ligger i `tests/fixtures/` og leses aldri av `npm start`. Produksjonsbanken `data/questions.json` endres bare når en godkjent P1-leveranse hentes inn.

## Konvensjoner

| Tema | Konvensjon |
| --- | --- |
| Moduler | ES-moduler (`"type": "module"`), filnavn med små bokstaver |
| Navn i API | JSON-felt i `snake_case` som i datakontrakten (`source_url`) |
| ID-er | Spørsmål: `id` fra JSON (tekst). Kategori og quiz: heltall i databasen, ikke eksponert. Quiz identifiseres utad bare med kode. |
| Feilformat | `{"error": {"code": "INVALID_CODE", "message": "Koden har seks tegn, bokstaver og tall."}}` med 400 eller 404 ved feil i forespørselen. Serverfeil har samme format: 503 når ingen ledig kode ble funnet, og 500 ved uventet feil (S2-04). Meldingen kan vises direkte. |
| SQL | Bare parametriserte spørringer (`prepare(...).run(...)`), aldri strengsammensetting |
| HTML | Innhold settes med `textContent`, ikke `innerHTML`. Kilde-URL-er godtas bare med `http:` eller `https:`. |
| Logging | `console` ved oppstart: port, database og dekningsmatrise. Ingen logging av brukerinput. |
| Tester | `node --test`. Enhetstester for `quiz.js` og `validate.js`, og integrasjonstester mot `app.listen(0)` med innebygd `fetch`. Ingen ekstra testbibliotek. |
| Formatering | Prettier med standardoppsett, `npm run format` |

## API

| Metode og sti | Inn | Ut | Feil |
| --- | --- | --- | --- |
| `GET /api/options` | – | `{ difficulties: [{ level, label, usable, categories: [{ name, count, selectable }] }] }` | – |
| `POST /api/quizzes` | `{ difficulty, categories: [4 navn] }` eller `{ difficulty, mixed: true }` | `201 { code, difficulty, categories }` | 400 ved ugyldige valg eller ugyldig JSON, 503 `CODE_UNAVAILABLE` når ingen ledig kode finnes etter 10 forsøk (AD-6), 500 ved uventet feil (S2-04) |
| `GET /api/quizzes/:code` | – | `{ code, difficulty, questions: [{ position, id, category, question, answer, source_url }] }` (20, ordnet) | 400 ved feil format, 404 ved ukjent kode |

Svar og kilde sendes med spørsmålene, og fasiten vises i nettleseren først etter spørsmål 20. Det er godt nok for en vennequiz uten poeng. Å skjule svarene på serveren ble vurdert og valgt bort.

## Datamodell

```mermaid
erDiagram
  categories ||--o{ questions : har
  quizzes ||--|{ quiz_questions : inneholder
  questions ||--o{ quiz_questions : brukes_i
```

Utgangspunkt for `src/schema.sql`, som lages i S1:

```sql
CREATE TABLE IF NOT EXISTS categories (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS questions (
  id          TEXT PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  difficulty  INTEGER NOT NULL CHECK (difficulty IN (1, 2, 3)),
  question    TEXT NOT NULL,
  answer      TEXT NOT NULL,
  source_url  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS quizzes (
  id         INTEGER PRIMARY KEY,
  code       TEXT NOT NULL UNIQUE CHECK (length(code) = 6),
  difficulty INTEGER NOT NULL CHECK (difficulty IN (1, 2, 3)),
  mixed      INTEGER NOT NULL DEFAULT 0 CHECK (mixed IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS quiz_questions (
  quiz_id     INTEGER NOT NULL REFERENCES quizzes(id),
  position    INTEGER NOT NULL CHECK (position BETWEEN 1 AND 20),
  question_id TEXT NOT NULL REFERENCES questions(id),
  PRIMARY KEY (quiz_id, position),
  UNIQUE (quiz_id, question_id)
);
```

`PRAGMA foreign_keys = ON` settes ved hver tilkobling.

## Stack

Versjonene ble kontrollert 13.12.2026 og låses i `package-lock.json` i S1.

| Navn | Versjon |
| --- | --- |
| Node.js | 24 (`.nvmrc`), testet med 24.21.0 |
| Express | 5.x (5.3.0 er nyeste i npm) |
| node:sqlite | innebygd i Node 24, `DatabaseSync` verifisert uten flagg |
| node:test | innebygd |
| Prettier | 3.x devDependency (3.10.2 er nyeste) |

## Filstruktur

```text
.nvmrc  package.json  package-lock.json  .env.example  .gitignore  README.md
src/      server.js  database.js  quiz.js  validate.js  schema.sql
public/   index.html  app.js  styles.css
data/     questions.json         # godkjent P1-bank (produksjon)
tests/    *.test.js  fixtures/   # egne testdata
var/      pubquiz.db             # lokal database, ignorert i Git
docs/     beslutninger.md  testresultater.md  datakontrakt.md  ki-okter/
_bmad-output/                    # BMAD-planlegging (brief, PRD, UX, arkitektur, stories)
```

`var/`, `node_modules/`, `.env` og `*.db` ignoreres i Git (FR-10).

## Kobling mellom krav og arkitektur

| Krav | Ligger i | Styres av |
| --- | --- | --- |
| FR-1 (K01) | `validate.js`, `database.js` | AD-2 |
| FR-2 (K02) | `quiz.js` | AD-4 |
| FR-3 (K09, K05) | `database.js`, `schema.sql` | AD-3, AD-9, AD-10 |
| FR-4 (K03) | `server.js`, `quiz.js` | AD-4, AD-5 |
| FR-5 (K04) | `quiz.js`, `database.js` | AD-4, AD-6, AD-7 |
| FR-6 (K05) | `database.js`, `public/app.js` | AD-3, AD-8 |
| FR-7 (K06) | `server.js`, `public/app.js` | AD-5, AD-7 |
| FR-8, FR-9 (K07, K08) | `public/` | UX-spinen, AD-8 |
| FR-10 (K09) | `package.json`, README, `.gitignore` | AD-1, AD-9, AD-11 |

## Utsatt

- **Ny import når banken endres etter at quizer finnes.** Kan vente fordi P1-banken importeres én gang før levering. Inntil videre gjelder AD-3.
- **Hosting, flere instanser og samtidighet mellom prosesser.** Gjelder ikke v2, fordi appen bare kjøres lokalt.
- **Opprydding i gamle quizer.** Datamengden er liten.
