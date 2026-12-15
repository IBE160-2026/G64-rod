---
stepsCompleted: [step-01-validate-prerequisites, step-02-design-epics, step-03-create-stories, step-04-final-validation]
inputDocuments:
  - prds/prd-PubQuiz-2026-12-13/prd.md
  - architecture/architecture-PubQuiz-2026-12-13/architecture.md
  - ux-designs/ux-PubQuiz-2026-12-13/DESIGN.md
  - ux-designs/ux-PubQuiz-2026-12-13/EXPERIENCE.md
  - inputs/godkjent-plan-v2-2026-12-13.md
status: implementert og merget
updated: 2026-12-15
---

# PubQuiz v2 – epic og stories

Status 15.12.2026: godkjent og gjennomført. S1–S4 er implementert og merget (PR #5, #7, #9 og #11). Teksten under er beholdt som planleggingsgrunnlag. Opprinnelig status: utkast til godkjenning av Mads (P2), ingen story startet. Inndelingen i fire stories med K-ID-er er låst i den godkjente planen. Dokumentet legger til akseptansetester, avhengigheter og definisjon av ferdig.

## Kravoversikt

### Funksjonskrav

FR-1 til FR-11 i [PRD-en](prds/prd-PubQuiz-2026-12-13/prd.md#4-funksjoner).

### Ikke-funksjonelle krav

- NFR-1: Kjøres lokalt med Node 24, `npm ci` og `npm start`, uten nøkler, Docker, internettavhengighet eller eksterne tjenester under kjøring. Sensor tester to nettleserøkter mot samme lokale instans. Flere fysiske enheter forutsetter lokal nettverkstilgang til maskinen (K09, issue #4, B-21).
- NFR-2: Tilgjengelighet etter WCAG 2.1 AA for kontrast, tastatur, fokus og etiketter (K07).
- NFR-3: Ingen hemmeligheter i repo eller historikk (K09).
- NFR-4: Sporbarhet og autentisk dokumentasjon av KI-bruk (K10).

### Krav fra arkitektur og UX

AD-1 til AD-11 i [arkitekturen](architecture/architecture-PubQuiz-2026-12-13/architecture.md). Fem visninger, tilstander og tekster står i [EXPERIENCE.md](ux-designs/ux-PubQuiz-2026-12-13/EXPERIENCE.md).

### Dekning av krav

| K-ID | FR | Story |
| --- | --- | --- |
| K01 | FR-1 | S1 |
| K02 | FR-2 | S1 |
| K03 | FR-4 | S2 |
| K04 | FR-5 | S2 |
| K05 | FR-6 (og FR-3 for omstart) | S3 |
| K06 | FR-7 | S3 |
| K07 | FR-8 | S4 |
| K08 | FR-9 | S4 |
| K09 | FR-10 (og FR-3) | Tidlig i S1, sluttkontroll etter S4 |
| K10 | FR-11 | Alle |

## Epic 1: Lokal quiz med delt kode

En vennegjeng kan lage, dele og spille en quiz med 20 kontrollerte spørsmål og se fasit med kilder, lokalt og uten konto.

### Felles definisjon av ferdig (alle stories)

- Egen branch fra oppdatert `main` og én PR. Codex kontrollerer, og Mads merger.
- Plan og forventede tester er beskrevet i PR-en før koden.
- `npm test` består, og `npm run format` er kjørt.
- Faktiske resultater per K-ID står i `docs/testresultater.md`, valg står i `docs/beslutninger.md`, og prompts og KI-økter ligger i `docs/ki-okter/`.
- Hemmeligheter og sensitiv informasjon er sjekket før commit.
- Sesjonsloggen er skrevet etter `sesjonslogg`-skillen.

### Story S1: Spørsmålsbank, database og import

Som utvikler og sensor
vil jeg at appen oppretter databasen og importerer en kontrollert spørsmålsbank automatisk,
slik at quizene bygger på gyldige data og appen starter fra ren klon.

**K-ID:** K01, K02 og tidlig K09. **FR:** FR-1, FR-2, FR-3 og FR-10 (grunnoppsett). **Avhenger av:** P2 godkjent og merget. Faktisk P1-bank for å lukke storyen.

**Innhold:** `.nvmrc`, `package.json` med `npm start`, `npm test` og `npm run format`, lockfil, `.gitignore`, `.env.example`, `src/schema.sql`, `src/validate.js`, `src/database.js`, de delene av `src/quiz.js` som gjelder dekning, en minimal `src/server.js` som starter og serverer `public/`, fixtures i `tests/fixtures/` og en første README. README skal si at sletting av databasefilen gir ny import og også sletter tidligere opprettede quizer (B-12).

**Akseptansetester:**

- **Gitt** en gyldig fixture **når** appen starter uten databasefil, **så** opprettes databasen, alle spørsmålene importeres, og dekningsmatrisen skrives til loggen (FR-3).
- **Gitt** en database med en lagret quiz **når** appen startes på nytt, **så** finnes quizen og spørsmålene uendret (FR-3).
- **Gitt** en fixture som mangler et felt, har tom streng, `difficulty` 0, 4 eller `"2"`, ugyldig URL, dobbel `id`, to spørsmål med samme normaliserte tekst eller ugyldig JSON **når** importen kjøres, **så** avvises filen med en melding som peker på spørsmål og felt, og ingen rader lagres (FR-1).
- **Gitt** fixtures med fire, fem og seks spørsmål i en kategori på ett nivå **når** valgbarheten beregnes, **så** er kategorien ikke valgbar med fire og valgbar med fem og seks (FR-2).
- **Gitt** et nivå med tre valgbare kategorier **når** nivåene beregnes, **så** er nivået ikke brukbart (FR-2).
- **Gitt** den godkjente `data/questions.json` **når** datatesten kjøres, **så** består valideringen, og alle tre nivåene har minst fire valgbare kategorier (K01 automatisk og K02).
- **Gitt** en ren klon **når** README følges med `npm ci`, `npm start` og `npm test`, **så** starter appen uten `.env` og nøkler (tidlig K09).
- **Gitt** README **når** den leses, **så** forklarer den at ny import skjer ved å slette databasefilen, og at dette også sletter alle tidligere opprettede quizer og koder (B-12).

**Lukkes først når:** Mads har godkjent P1-banken, banken ligger ordrett i `data/questions.json`, datatesten består, og den faglige kontrollen er dokumentert (K01). Før dette kan S1 utvikles og testes med fixture.

### Story S2: Opprett quiz

Som quizlager
vil jeg velge nivå og fire kategorier, eller «Godt og blandet», og få en kode,
slik at jeg kan dele quizen med gjengen.

**K-ID:** K03 og K04. **FR:** FR-4 og FR-5. **Avhenger av:** S1 godkjent og merget med den faktiske, godkjente spørsmålsbanken importert (B-16). S2 starter ikke på fixture alene.

**Innhold:** `GET /api/options`, `POST /api/quizzes`, `buildQuiz`, `pickMixed` og kodegenerering i `quiz.js`, atomisk lagring i `database.js`, samt visning 2 (Oppsett) og 3 (Tilgangskode) med enkel stil.

**Akseptansetester:**

- **Gitt** et brukbart nivå **når** tre, fem, to like eller ukjente kategorier sendes inn, **så** svarer serveren 400 med en forståelig melding, og ingen quiz lagres (K03).
- **Gitt** nivå 0, 4, `"x"` eller manglende nivå **når** en quiz opprettes, **så** svarer serveren 400 (K03).
- **Gitt** en ikke-valgbar kategori på valgt nivå **når** den sendes inn, **så** svarer serveren 400 (K03 og K02).
- **Gitt** «Godt og blandet» **når** 200 quizer lages med en fixture som har mer enn fire valgbare kategorier, **så** har alle fire ulike valgbare kategorier, og minst to ulike kombinasjoner forekommer (K03, randomisering).
- **Gitt** et gyldig valg **når** quizen lages, **så** har den 20 unike spørsmål, fem per kategori, alle på valgt nivå, og posisjonene 1–20 er lagret (K04).
- **Gitt** en fast fixture med 20 kjente spørsmåls-ID-er (fem per kategori) og en deterministisk generator med kjent sekvens **når** `buildQuiz` stokker, **så** er resultatet nøyaktig lik en forhåndsberegnet forventet permutasjon for Fisher–Yates med den sekvensen. Testen kontrollerer algoritmen og forbyr ikke at en tilfeldig stokking kan bli gruppert (K04, B-09).
- **Gitt** en quiz som er laget **når** den lagres, **så** er den lagrede rekkefølgen (posisjon 1–20) lik rekkefølgen `buildQuiz` returnerte (K04, B-09).
- **Gitt** en lagret quiz **når** koden slås opp flere ganger, **så** er rekkefølgen den samme hver gang (K04, B-09; se også K05 i S3).
- **Gitt** en hvilken som helst ny kode **når** den kontrolleres, **så** samsvarer den med `^[A-HJ-NP-Z2-9]{6}$` (K04).
- **Gitt** en kodegenerator som først returnerer en kode som finnes fra før **når** en quiz lages, **så** får quizen en annen kode. Gitt at alle forsøk kolliderer, **så** feiler opprettelsen uten at noe lagres (K04).

### Story S3: Del og åpne quiz

Som deltaker
vil jeg åpne quizen med koden jeg har fått og bla i eget tempo,
slik at alle i gjengen spiller den samme quizen uten å styre hverandre.

**K-ID:** K05 og K06. **FR:** FR-6, FR-7 og FR-3 (omstart). **Avhenger av:** S2 merget.

**Innhold:** `GET /api/quizzes/:code`, normalisering og validering av kode, visning 1 (Forside med kodefelt og feiltilstander) og lagring av fremdrift i `sessionStorage`. Oppfølging av S2-08: den midlertidige startvisningen fra S2 erstattes av visning 1.

**Akseptansetester:**

- **Gitt** en lagret quiz **når** koden slås opp to ganger, også etter omstart av serveren, **så** gir begge oppslagene de samme 20 ID-ene i samme rekkefølge (K05, automatisk).
- **Gitt** to nettlesere (eller en vanlig og en privat fane) mot samme appinstans **når** A går til spørsmål 5, **så** står B fortsatt på sitt spørsmål (K05, manuelt).
- **Gitt** tom kode, `ABC`, `ABC12O` eller en ukjent gyldig kode **når** den sendes inn, **så** vises riktig melding fra EXPERIENCE.md, og feltet er klart for et nytt forsøk (K06).
- **Gitt** en feil **når** en gyldig kode skrives inn etterpå, **så** åpnes quizen (K06).
- **Gitt** koden ` abc234 ` med små bokstaver og mellomrom **når** den slås opp, **så** behandles den som `ABC234` (FR-7).

### Story S4: Quizspiller, fasit og ferdig UX

Som deltaker
vil jeg se ett spørsmål om gangen og til slutt fasit med kilder,
slik at gjengen kan avgjøre svarene på en troverdig måte.

**K-ID:** K07 og K08. **FR:** FR-8, FR-9 og FR-10 (README med skjermbilde). **Avhenger av:** S3 merget.

**Innhold:** visning 4 (Quizspiller) og 5 (Fasit), endelig stil etter DESIGN.md, tilgjengelighet, alle tilstander og README med skjermbilde. Oppfølging av S2-08: visning 3 får «Start quiz» og viser nivå og kategorier også etter ny innlasting.

**Akseptansetester:**

- **Gitt** en quiz **når** spilleren vises, **så** ser deltakeren ett spørsmål, kategorien og «Spørsmål x av 20». «Forrige» er deaktivert på spørsmål 1, og «Se fasit» vises på spørsmål 20 (K07).
- **Gitt** 360 px bredde **når** alle fem visningene åpnes med lange spørsmål og URL-er, **så** er det ingen vannrett rulling. Dette kontrolleres også i desktopbredde (K07, manuelt).
- **Gitt** bare tastatur **når** hele flyten gjennomføres fra forside til fasit, **så** kan alt nås, og fokus er alltid synlig (K07, manuelt).
- **Gitt** fargene i DESIGN.md **når** kontrasten måles, **så** oppfyller tekst og fokus WCAG 2.1 AA (K07).
- **Gitt** en lagret quiz **når** fasiten hentes og vises, **så** har den 20 rader i lagret rekkefølge. En automatisk test sammenligner for hver posisjon 1–20 spørsmåls-ID, spørsmålstekst, svar og kilde med de lagrede dataene. Ett avvik i ett felt gjør at testen feiler (K08, issue #3, B-22). Faglig korrekthet kontrolleres under K01.
- **Gitt** en ren klon **når** README følges, **så** kan hele brukerreisen UJ-1 til UJ-3 gjennomføres (K09, sluttkontroll).

## Rekkefølge og parallellitet

```mermaid
flowchart LR
  P2["P2 godkjent og merget"] --> S1["S1 (fixture)"]
  P1["P1-bank godkjent"] --> S1L["S1 lukket"]
  S1 --> S1L --> S2 --> S3 --> S4 --> SK["Sluttkontroll K01–K10"]
```

Mads avgjorde 13.12 (B-16) at S2 starter først når S1 er godkjent med den faktiske spørsmålsbanken. S1 kan utvikles med fixture mens P1 pågår.
