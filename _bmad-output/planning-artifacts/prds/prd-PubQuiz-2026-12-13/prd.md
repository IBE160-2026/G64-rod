---
title: PubQuiz v2
status: draft
created: 2026-12-13
updated: 2026-12-13
inputs:
  - ../../briefs/brief-PubQuiz-2026-12-13/brief.md
  - ../../inputs/godkjent-plan-v2-2026-12-13.md
---

# PRD: PubQuiz v2

Status: utkast til godkjenning av Mads (P2). Ingen kode er skrevet.

## 0. Om dokumentet

PRD-en er skrevet for Mads som produkteier, for Codex som kontrollør og for Claude Code, som skal implementere. Den bygger på [briefen for v2](../../briefs/brief-PubQuiz-2026-12-13/brief.md) og det [godkjente plangrunnlaget](../../inputs/godkjent-plan-v2-2026-12-13.md). Suksesskriteriene K01–K10 er godkjent av Mads og er ikke endret. PRD-en bryter dem ned til funksjonskrav (FR) med testbare konsekvenser. Hver FR viser til én K-ID, slik at sporbarheten (K10) går fra K-ID via FR og story til test. Begrepene i ordlisten (§3) brukes likt i UX, arkitektur og stories. Antakelser og Mads' avgjørelser av dem står samlet i §9.

Relaterte dokumenter: [UX](../../ux-designs/ux-PubQuiz-2026-12-13/EXPERIENCE.md), [arkitektur](../../architecture/architecture-PubQuiz-2026-12-13/architecture.md), [stories S1–S4](../../epics.md) og [datakontrakten](../../../../docs/datakontrakt.md).

## 1. Visjon for v2

En vennegjeng skal raskt kunne lage en egen quiz med kontrollerte spørsmål, dele den med en kode og spille den på hver sin skjerm. Under ett minutt er en designambisjon, ikke et bindende krav (B-19). Etterpå skal fasit med kilde avgjøre diskusjonen. Appen kjører lokalt og krever verken konto, nøkler, internett eller eksterne tjenester. Deltakerne kobler seg til den samme lokale instansen (se FR-10).

## 2. Målbruker

### 2.1 Jobber som skal gjøres

- Lage en quiz om temaer gruppen liker, uten å skrive spørsmålene selv.
- Gi alle i gruppen den samme quizen uten innlogging.
- Bla i eget tempo uten å styre de andres skjerm.
- Få en fasit med kilde som gruppen kan stole på.

### 2.2 Ikke målgruppe i v2

Quizmastere som vil styre en felles skjerm, arrangører av store quizkvelder og brukere som vil lage egne spørsmål.

### 2.3 Brukerreiser

- **UJ-1. Rune lager quiz til gjengen.** Rune (26) sitter på en pub med Karsten og Tor. Han åpner PubQuiz på mobilen og trykker «Lag quiz». Han velger nivået middels og fire kategorier. Appen viser bare kategorier som har nok spørsmål på middels nivå. Han trykker «Opprett quiz» og får en kode på seks tegn, som han kopierer og sender i gruppechatten. **Kanttilfelle:** Rune velger en femte kategori. Appen tillater ikke det før han fjerner en av de fire.
- **UJ-2. Karsten blir med via kode.** Karsten åpner PubQuiz, trykker «Jeg har en kode» og limer inn koden. Han får de samme 20 spørsmålene i samme rekkefølge som Rune. **Kanttilfelle:** Han skriver feil kode. Appen sier at koden ikke finnes, og lar ham prøve igjen.
- **UJ-3. Tor spiller i eget tempo og ser fasit.** Tor blar fram og tilbake med «Forrige» og «Neste». Runes skjerm påvirkes ikke. Etter spørsmål 20 åpner Tor fasiten og ser alle spørsmål, svar og kilder i samme rekkefølge.
- **UJ-4. Siri vil bare ha en quiz.** Siri orker ikke velge og trykker «Godt og blandet» på nivået lett. Appen velger fire kategorier for henne og lager quizen.

## 3. Ordliste

- **Spørsmålsbank** — Alle godkjente spørsmål i `data/questions.json`, importert til databasen ved første oppstart.
- **Spørsmål** — Ett objekt i spørsmålsbanken med `id`, `category`, `difficulty`, `question`, `answer` og `source_url`, se [datakontrakten](../../../../docs/datakontrakt.md).
- **Kategori** — Verdien i `category`. Kategoriene avledes fra spørsmålsbanken og hardkodes ikke.
- **Nivå** — Verdien i `difficulty`: 1 = lett, 2 = middels, 3 = vanskelig.
- **Valgbar kategori** — En kategori med minst fem spørsmål på valgt nivå.
- **Brukbart nivå** — Et nivå med minst fire valgbare kategorier.
- **Godt og blandet** — Modus der appen trekker fire tilfeldige valgbare kategorier på valgt nivå.
- **Quiz** — En lagret, ordnet liste med 20 spørsmål (fem per valgt kategori, ett nivå), identifisert med en tilgangskode.
- **Tilgangskode** — Seks tegn fra alfabetet `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (uten 0, O, 1 og I). Unik per quiz.
- **Posisjon** — Et spørsmåls plass i quizen, 1–20.
- **Fremdrift** — Hvilken posisjon en deltaker står på. Lagres bare i deltakerens nettleser.
- **Fasit** — Visning av alle 20 spørsmål med svar og kilde, ordnet etter posisjon.

## 4. Funksjoner

### 4.1 Spørsmålsbank og import (S1)

**Beskrivelse:** Ved første oppstart oppretter appen databasen fra `src/schema.sql` og importerer spørsmålsbanken fra `data/questions.json`. Importen validerer hele filen før noe lagres. Senere oppstarter beholder lagrede quizer.

#### FR-1: Validering av spørsmålsbanken (K01)

Systemet avviser en spørsmålsbank som bryter datakontrakten. Ingen spørsmål importeres da.

**Konsekvenser (testbare):**
- Mangler et av de seks obligatoriske feltene, eller har det feil type, avvises filen. Feilmeldingen viser spørsmålets `id` eller indeks og feltnavnet.
- Ekstra felt utover de seks avviser ikke filen. De ignoreres ved import og lagres ikke (B-18).
- `category`, `question`, `answer` og `source_url` må være ikke-tomme strenger etter trimming.
- `difficulty` må være heltallet 1, 2 eller 3.
- `source_url` må kunne tolkes som en URL med `http:` eller `https:`.
- To spørsmål med samme `id` avvises.
- To spørsmål med samme normaliserte spørsmålstekst avvises. Normalisering: små bokstaver, trimmet, sammenslåtte mellomrom og fjernet tegnsetting.
- Toppnivået må være en array. Ugyldig JSON gir en forståelig feil.

**Utenfor:** Faglig kontroll av fasit, entydighet, kildestøtte og nærduplikater. Dette gjøres i P1, dokumenteres av ChatGPT og godkjennes av Mads (K01, faglig del).

#### FR-2: Dekning og valgbarhet (K02)

Systemet beregner valgbare kategorier og brukbare nivåer fra spørsmålsbanken.

**Konsekvenser (testbare):**
- En kategori med fire spørsmål på et nivå er ikke valgbar på det nivået. Med fem eller seks er den valgbar.
- Et nivå med færre enn fire valgbare kategorier er ikke brukbart. Det vises deaktivert og kan ikke sendes inn.
- Importen skriver en dekningsmatrise (kategori × nivå) til serverloggen. Den samme matrisen kan kontrolleres i datatesten.
- Appen avviser ikke en bank med for lav dekning. Den viser bare færre valg, og lager aldri en ufullstendig quiz. Testene for fire, fem og seks spørsmål kjøres mot en egen fixture.
- En egen datatest mot den faktiske `data/questions.json` krever at alle tre nivåene er brukbare. Testen er kravet til datasettet i K02. Den kan ikke bestå før den godkjente P1-banken er importert, og S1 lukkes ikke før den består.

#### FR-3: Automatisk import og bevaring (K09, K05)

**Konsekvenser (testbare):**
- Starter appen uten databasefil, opprettes databasen, og banken importeres uten manuelle steg.
- Starter appen med eksisterende database, beholdes alle lagrede quizer og tilgangskoder.
- Produksjonsbanken og testdata holdes adskilt. Tester bruker egen database og egen fixture.

### 4.2 Opprett quiz (S2)

**Beskrivelse:** Brukeren velger nivå og fire kategorier, eller «Godt og blandet». Serveren validerer alt på nytt, trekker spørsmålene og lagrer quizen atomisk. Realiserer UJ-1 og UJ-4.

#### FR-4: Gyldige valg (K03)

**Konsekvenser (testbare):**
- Serveren godtar bare nøyaktig fire ulike, valgbare kategorier og ett brukbart nivå.
- Tre eller fem kategorier, gjentatte kategorier, ukjente kategorier, ikke-valgbare kategorier og ukjent eller ugyldig nivå gir HTTP 400 med en forståelig melding. Ingen quiz lagres.
- «Godt og blandet» gir fire ulike valgbare kategorier på valgt nivå. Over mange kjøringer gir modusen ulike kombinasjoner når det finnes mer enn fire valgbare kategorier (test av randomisering).
- Grensesnittet viser 0–4 valgte og hindrer et femte valg. Serveren er likevel den som avgjør.

#### FR-5: Quizgenerering (K04)

**Konsekvenser (testbare):**
- En quiz har nøyaktig 20 spørsmål med unike ID-er.
- Hver valgt kategori har nøyaktig fem spørsmål. Alle spørsmålene har valgt nivå.
- Fem spørsmål trekkes tilfeldig fra hver av de fire kategoriene. Deretter stokkes alle 20, og den endelige rekkefølgen lagres med posisjon 1–20 (B-09).
- Samme tilgangskode gir alltid samme rekkefølge. Rekkefølgen stokkes ikke på nytt ved oppslag.
- Tilgangskoden har seks tegn fra alfabetet i ordlisten og samsvarer med `^[A-HJ-NP-Z2-9]{6}$`.
- Ved kodekollisjon lages en ny kode. Dette testes med en tvungen kollisjon. Etter et fast antall mislykkede forsøk feiler opprettelsen kontrollert, uten halvlagret quiz.
- Quizen og alle 20 koblinger lagres i én transaksjon.

Mads avgjorde 13.12 (B-09) at alle 20 stokkes. Forslaget om å gruppere per kategori ble ikke valgt.

### 4.3 Del og åpne quiz (S3)

**Beskrivelse:** Alle med tilgangskoden henter samme quiz fra samme appinstans. Fremdriften er individuell. Realiserer UJ-2 og UJ-3.

#### FR-6: Samme kode gir samme quiz (K05)

**Konsekvenser (testbare):**
- To uavhengige oppslag på samme kode gir de samme 20 spørsmåls-ID-ene i samme rekkefølge.
- Det samme gjelder etter at serveren er startet på nytt.
- Fremdriften lagres per nettleserfane. Når deltaker A går videre, flyttes ikke deltaker B. Serveren lagrer ingen fremdrift.

#### FR-7: Feil kode (K06)

**Konsekvenser (testbare):**
- Tom kode gir meldingen «Skriv inn koden du har fått.»
- Feil format (feil lengde eller ulovlige tegn) gir meldingen «Koden har seks tegn, bokstaver og tall.»
- En ukjent kode med gyldig format gir meldingen «Vi fant ingen quiz med denne koden.» Serveren svarer 404.
- Etter en feil står kodefeltet klart for et nytt forsøk. En gyldig kode etter en feil åpner quizen.
- Små bokstaver og mellomrom rundt koden normaliseres før oppslag.

### 4.4 Spill og fasit (S4)

**Beskrivelse:** Ett spørsmål om gangen, med fasit etter siste spørsmål. Realiserer UJ-3.

#### FR-8: Quizspiller (K07)

**Konsekvenser (testbare):**
- Spilleren viser ett spørsmål, kategorien og fremdriften som «x/20» og en fremdriftslinje.
- «Forrige» er deaktivert på spørsmål 1. På spørsmål 20 erstattes «Neste» av «Se fasit».
- Bredde 360 px gir ingen vannrett rulling. Desktop-bredde fungerer også.
- Alt kan betjenes med tastatur, og fokus er synlig. Skjemafelt har etiketter. Fargekontrasten oppfyller WCAG 2.1 AA. Trykkflatene er minst 44 × 44 px.
- Feil og tomme tilstander har forståelige meldinger, for eksempel ingen brukbare nivåer eller at serveren ikke svarer.

#### FR-9: Fasit (K08)

**Konsekvenser (testbare):**
- Fasiten viser 20 rader med spørsmål, svar og kilde som lenke, ordnet etter posisjon.
- En automatisk test sammenligner fasiten med den lagrede quizen for alle 20 posisjoner: spørsmåls-ID, spørsmålstekst, svar, kilde og rekkefølge skal være identiske med de lagrede dataene. Det er ikke nok å sjekke at feltene finnes (issue #3, B-22).
- Faglig korrekthet i svar og kilde kontrolleres under K01, ikke her.
- Kildelenker åpnes i ny fane med `rel="noopener"`.

### 4.5 Leveranse (gjennomgående)

#### FR-10: Kjørbar fra ren klon (K09)

- README beskriver Node 24, `npm ci`, `npm start`, lokal URL og `npm test`. Ingen `.env` er nødvendig.
- README sier at ny import av spørsmålsbanken krever at den lokale databasefilen slettes, og at det også sletter alle tidligere opprettede quizer og koder (B-12).
- Appen kjører i én prosess på én port, uten byggesteg, Docker eller nøkler. Den har ingen internettavhengighet og gjør ingen kall til eksterne tjenester under kjøring (issue #4, B-21).
- Sensor tester K05 med to nettleserøkter mot samme lokale instans på samme maskin. Flere fysiske enheter forutsetter at de har lokal nettverkstilgang til maskinen som kjører appen. Dette er en forutsetning og ikke et testkrav, og appen publiseres ikke.
- Repo og Git-historikk inneholder ingen hemmeligheter. Databasefil, `node_modules` og `.env` er ignorert.

#### FR-11: Sporbarhet (K10)

- Hver K-ID kan følges fra brief via PRD (FR) og story til commit, test og resultat i `docs/testresultater.md`.
- Prompts, KI-økter og beslutninger ligger i `docs/ki-okter/` og `docs/beslutninger.md`. Mangler markeres eksplisitt.

## 5. Ikke-mål

- PubQuiz v2 er ikke et kommersielt produkt og tar ikke betalt, heller ikke simulert.
- Appen lager ikke spørsmål og kaller ingen KI-tjeneste.
- Appen synkroniserer ikke deltakere og har ingen quizmastervisning.
- Appen lagrer ingen persondata og har ingen kontoer.

## 6. Omfang

### 6.1 Med

FR-1 til FR-11.

### 6.2 Utenfor

Betaling (også simulert), hosting og publisering, KI-generering, eksterne API-er, innlogging, poeng, stigende nivå, kart, pubrunde, PDF og e-post. Se tabellen i briefen for begrunnelse.

## 7. Måling av suksess

Suksess er at K01–K10 er bestått og dokumentert i `docs/testresultater.md`. Codex kontrollerer dette uavhengig.

- **SM-1:** Alle automatiske tester består med `npm test` fra ren klon. Validerer FR-1 til FR-9.
- **SM-2:** Komplett brukerreise UJ-1 til UJ-3 er gjennomført manuelt i to nettlesere, også etter omstart. Validerer FR-6 til FR-9.
- **SM-C1 (skal ikke optimaliseres):** antall spørsmål. Kvalitet og dekning (K01–K02) går foran 120 spørsmål.

## 8. Åpne spørsmål

1. Endelige kategorier og størrelse på banken avgjøres etter P1. Mads godkjenner.
Avklart 13.12: rekkefølgen stokkes (B-09). Ny import skjer ved å slette databasefilen, noe som også sletter lagrede quizer, og README skal si dette (B-12).

## 9. Antakelser og avgjørelser

Mads tok stilling til antakelsene 13.12.2026. Se `docs/beslutninger.md`.

- FR-5: alle 20 stokkes etter trekningen, og rekkefølgen lagres (B-09, **endret** av Mads fra forslaget om gruppering).
- §3 og FR-4: «Godt og blandet» trekker fire tilfeldige valgbare kategorier, og brukeren kan ikke låse enkeltkategorier (vedtatt av Mads etter Codex-kontrollen, B-17).
- FR-6: fremdriften lagres i nettleserens `sessionStorage` og ikke på serveren (B-10, godkjent).
- §1 og brief: under ett minutt er en designambisjon, ikke et krav (B-19).
- FR-7: koden normaliseres til store bokstaver uten mellomrom rundt. Dette er et implementeringsvalg i AD-7 og ikke et eget vedtak. B-14 gjelder bare alfabet, generering og kollisjon.
