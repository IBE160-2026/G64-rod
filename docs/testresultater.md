# Testresultater

Faktiske resultater per K-ID. Kommandoer og utfall er kopiert fra kjøringene. Manuelle tester står med dato og hvem som utførte dem.

## S1 – Spørsmålsbank, database og import

Branch `s1-sporsmalsbank`. Miljø: Node 24.21.0, npm, Linux (WSL2). Testdata: `tests/fixtures/questions-valid.json` (75 testspørsmål, fem testkategorier, kilder på `example.org`). Produksjonsbank: `data/questions.json` (godkjent P1-bank, 120 spørsmål, lagt inn i `84716c0` og korrigert etter K01-kontrollen i `da4c957`).

### Automatiske tester

Kommando: `npm test` (`node --test "tests/**/*.test.js"`).

Resultat 13.12.2026 etter rettingen av issue #6 (`fda72d5`):

```text
ℹ tests 90
ℹ suites 12
ℹ pass 90
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

Tidligere kjøringer: 65 bestått og 1 hoppet over med bare fixture (`45980a8`), 75 bestått og 1 hoppet over etter S1-05 (`4f1b992`), og 77 av 77 med den godkjente banken (`b6205db`).

| K-ID / FR | Akseptansetest i `epics.md` | Testfil | Resultat |
| --- | --- | --- | --- |
| K01, FR-1 | Manglende felt (alle seks), tom streng, feil type, `difficulty` 0, 4, `"2"`, 1.5 og `null`, ugyldig URL (fire varianter), dobbel `id`, samme normaliserte tekst, ugyldig JSON, toppnivå som ikke er array. Meldingen viser spørsmålets nummer, `id` og felt. | `tests/validate.test.js` | Bestått |
| K01, FR-1 | Samme feil ved import: filen avvises, og ingen rader lagres i `questions` eller `categories`. Feil midt i lagringen gir ROLLBACK. | `tests/database.test.js` | Bestått |
| K01, FR-1 (S1-05) | Konservativ normalisering: tegnsetting rundt ord fjernes, meningsbærende tegn bevares (`C++`, `C#`, `2+2`, `3.5`, `AC/DC`, `e-post`, `50 %`, `Don't`). «C++», «C#» og «C» godtas som ulike spørsmål. | `tests/validate.test.js` | Bestått |
| K01, FR-1 (B-18) | Ekstra felt avviser ikke filen og lagres ikke. | `tests/validate.test.js`, `tests/database.test.js` | Bestått |
| K02, FR-2 | Fire spørsmål gir ikke valgbar kategori, fem og seks gir valgbar. Tre valgbare kategorier gir ikke brukbart nivå, fire gir brukbart. | `tests/quiz.test.js` | Bestått |
| K02, FR-2 (issue #6) | Kategorinavn som kolliderer med innebygde JavaScript-egenskaper (`__proto__`, `constructor`, `toString`, `hasOwnProperty`, `valueOf`, `prototype`, `isPrototypeOf`, `__defineGetter__`) telles, er valgbare med fem spørsmål og ikke med fire, gir brukbart nivå og vises i matrisen. Beregningen endrer ikke `Object` eller `Object.prototype`. Import av `__proto__` og `constructor` lagrer og teller begge. | `tests/quiz.test.js`, `tests/database.test.js` | Bestått |
| K02, FR-2 | Dekningsmatrisen skrives til loggen ved oppstart og markerer celler og nivåer som ikke er valgbare. | `tests/quiz.test.js`, `tests/server.test.js` | Bestått |
| FR-3 | Uten databasefil: databasen opprettes, alle 75 spørsmål importeres, og matrisen logges. | `tests/server.test.js` | Bestått |
| FR-3 | Med lagret quiz (lagt inn med SQL, siden opprettelse kommer i S2): etter ny oppstart er quizen, de 20 posisjonene og banken uendret, og filen leses ikke. | `tests/database.test.js`, `tests/server.test.js` | Bestått |
| Tidlig K09 | Standardkonfigurasjon uten `.env`. `npm start` serverer `public/`. | `tests/server.test.js` | Bestått |
| Tidlig K09 | Opptatt port gir forståelig melding og avslutningskode 1, uten `TypeError`. | `tests/server.test.js` | Bestått |
| K01 automatisk, K02 | Den godkjente `data/questions.json` består valideringen, og alle tre nivåene har minst fire valgbare kategorier. | `tests/data.test.js` | Bestått. 6 valgbare kategorier på hvert nivå. |
| K01, FR-3 | Alle spørsmålene i banken importeres og er like med filen felt for felt (120 av 120). | `tests/data.test.js` | Bestått |

Formatering: `npm run format` kjørt uten feil.

### Manuelle kontroller

| Dato | Utført av | Kontroll | Resultat |
| --- | --- | --- | --- |
| 13.12.2026 | Claude Code | `npm start` uten `data/questions.json` | Stopper med «Fant ikke spørsmålsbanken … Se README, avsnittet om spørsmålsbanken.» |
| 13.12.2026 | Claude Code | `npm start` med `PUBQUIZ_QUESTIONS` satt til fixture | Database opprettet, 75 spørsmål importert, dekningsmatrise logget (nivå 1: 5, nivå 2: 4, nivå 3: 4 valgbare kategorier), appen svarer på oppgitt port. |
| 13.12.2026 | Claude Code | Ren klon av branchen (`45980a8`, før banken): `git clone`, `npm ci`, `npm test` | `npm ci` uten feil og 0 sårbarheter. `npm test`: 65 bestått, 0 feilet, 1 hoppet over (datatesten). |
| 13.12.2026 | Claude Code | Ren klon av branchen (`b6205db`, med banken), uten `.env`: `git clone`, `npm ci`, `npm test`, `npm start` | `npm ci`: 0 sårbarheter. `npm test`: 77 bestått, 0 feilet, 0 hoppet over. `npm start`: `var/pubquiz.db` opprettet, «Importerte 120 spørsmål», dekningsmatrise logget, `GET /` svarte HTTP 200. Kontroll i databasen: 120 spørsmål, 6 kategorier, 42 på nivå 1, 42 på nivå 2 og 36 på nivå 3. |
| 13.12.2026 | Claude Code | Ny oppstart i samme klon | «Spørsmålsbanken finnes fra før (120 spørsmål). Ingen ny import.» |

### Etter Codex' kontroll av `5562b03` (13.12.2026)

Codex' rapport står som kommentar på PR #5. Funnene er delt i programfeil og begrensninger i kontrollmiljøet.

#### Programfeil (rettet)

| Funn | Årsak | Retting | Regresjonstest |
| --- | --- | --- | --- |
| Issue #6 (K02): kategorien `__proto__` forsvant fra dekningen | `coverage` brukte kategorinavn som egenskaper i et vanlig objekt. Claude Code reproduserte feilen og fant at den også rammet `constructor`, `toString`, `hasOwnProperty` og `valueOf`. For `constructor` ble tellingene skrevet til den globale `Object`-funksjonen. | `837a727`: tellingene ligger i en `Map` med kategorinavnet som nøkkel. Bare nivåene 1–3 telles. | 12 nye tester. Alle 12 feilet på `5562b03` og består på `837a727`. |
| `TypeError` ved `server.address().port` når porten ikke kan åpnes (nevnt under tidlig K09) | Express 5 sender lyttefeilen til callbacken, som forutsatte at serveren lyttet. | `fda72d5`: feilen gir meldingen «Kunne ikke starte webserveren på port … (kode)», databasen lukkes, og prosessen avslutter med kode 1. | «opptatt port …» i `tests/server.test.js`. Feilet på `5562b03`, består på `fda72d5`. |

Den nåværende produksjonsbanken var ikke berørt av issue #6. Dekningen er uendret med seks valgbare kategorier per nivå.

#### Begrensning i kontrollmiljøet (ikke en programfeil)

Codex' sandbox tillot ikke lokal lytting: `net.createServer().listen(0, '127.0.0.1')` ga `EPERM`. Derfor kunne Codex ikke kjøre tre portavhengige tester i `tests/server.test.js`, og heller ikke HTTP-oppstarten. Codex verifiserte 74 av 77 tester. Hindringen gjelder miljøet. Med rettingen i `fda72d5` gir samme situasjon en tydelig melding i stedet for `TypeError`.

#### Ren klon og HTTP-oppstart i miljø som tillater lokal lytting

Kjørt av Claude Code 13.12.2026 på ren klon av `fda72d57265914ca700fcb18683e6669129f5b1e`. Miljø: Node v24.21.0, npm 12.2.3, Linux (WSL2), ingen `.env`.

| Steg | Resultat |
| --- | --- |
| `node -e "net.createServer().listen(0, '127.0.0.1')"` | OK, lokal lytting er tillatt |
| `npm ci` | 66 pakker, 0 sårbarheter |
| `npm test` | 90 tester, 90 bestått, 0 feilet, 0 hoppet over |
| Portavhengig: «uten databasefil: oppretter database, importerer og logger dekningsmatrisen» | Bestått |
| Portavhengig: «med eksisterende database: ingen ny import» | Bestått |
| Portavhengig: «ugyldig bank: avslutter med feilkode, peker på felt og lagrer ingenting» | Bestått |
| Ny: «opptatt port: avslutter med feilkode og forståelig melding, uten TypeError» | Bestått |
| `PORT=3941 npm start` | `var/pubquiz.db` opprettet, «Importerte 120 spørsmål», dekningsmatrise med 6/6/6 valgbare kategorier, «PubQuiz kjører på http://localhost:3941» |
| `curl http://localhost:3941/` | HTTP 200, `text/html; charset=utf-8`, `<title>PubQuiz</title>` |
| Ny oppstart på samme database | «Spørsmålsbanken finnes fra før (120 spørsmål). Ingen ny import.» |

### Godkjent spørsmålsbank (K01, K02)

Avsnittet beskriver banken slik den ble lagt inn i `84716c0`. Korrigeringen etter K01-kontrollen står i neste avsnitt.

**Fil:** `data/questions.json` er en kopi byte for byte av «questions final.json», som Mads godkjente 13.12.2026 (S1-09). sha256 `7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f`, både lokalt og i commit `84716c0`. Prettier formaterer ikke `data/` (S1-07).

**Kontroll mot forrige versjon (S1-10):** Claude Code sammenlignet filen med den eldre «questions.json» felt for felt per ID. Begge har 120 spørsmål med samme ID-er i samme rekkefølge. `id`, `category` og `difficulty` er uendret for alle 120. Det er nøyaktig fire feltendringer:

| ID | Felt | Før | Etter |
| --- | --- | --- | --- |
| Q065 | `source_url` | `https://en.wikipedia.org/wiki/Floorball` | `https://bandyforbundet.no/innebandy/?page_id=3772` |
| Q072 | `source_url` | `https://en.wikipedia.org/wiki/Harness_racing` | `https://old.travsport.no/Leangen/Nyheter/2014/Januar/Jomar-Blekkan-rundet-4000-seire/` |
| Q098 | `question` | Hvilken norsk forfatter skrev romanen Hellemyrsfolket, en romansyklus i fire bind? | Hvilken norsk forfatter skrev romanserien Hellemyrsfolket, som består av fire bind? |
| Q098 | `source_url` | `https://en.wikipedia.org/wiki/Hellemyrsfolket` | `https://snl.no/Hellemyrsfolket` |

**Automatisk kontroll (K01, automatisk del):** Alle seks felt finnes og har riktig type, ingen tomme tekstfelt, `difficulty` er 1, 2 eller 3, alle kilder er gyldige `https`-URL-er, ingen doble ID-er og ingen like spørsmål etter konservativ normalisering (S1-05). Ingen ekstra felt, ingen BOM og ingen tekst med mellomrom foran eller bak.

**Dekning (K02):** Seks kategorier, 120 spørsmål. Alle kategorier er valgbare på alle nivåer, og alle tre nivåene er brukbare.

```text
Kategori            | 1 Lett | 2 Middels | 3 Vanskelig
--------------------|--------|-----------|------------
Filmregissører      | 7      | 7         | 6
Geografi            | 7      | 7         | 6
Historie            | 7      | 7         | 6
Litteratur          | 7      | 7         | 6
Musikk              | 7      | 7         | 6
Sport               | 7      | 7         | 6
--------------------|--------|-----------|------------
Valgbare kategorier | 6      | 6         | 6
```

**Kildefordeling:** 117 kilder på `en.wikipedia.org`, én på `bandyforbundet.no`, én på `old.travsport.no` og én på `snl.no`. Appen henter ikke kildene. Den kontrollerer bare URL-formatet.

**Faglig kildekontroll (K01, faglig del):** ChatGPTs kontrollrapport fra P1 ligger ordrett i [p1-kildekontroll.md](p1-kildekontroll.md). Konklusjonen der er: teknisk datakvalitet bestått, faglig kildekontroll **delvis verifisert** og datadekning bestått. De tre korrigerte kildene (Q065, Q072 og Q098) er åpnet og bestått. De øvrige 117 kildene er ikke åpnet individuelt, og opphavet til KI-genererte tillegg er ikke verifisert. Endelig faglig godkjenning av K01 ligger hos Mads.

### K01-korrigering og full faglig kontroll (13.12.2026)

**Grunnlag:** ChatGPT kontrollerte alle 120 spørsmål faglig i seks kategorirapporter, og prosjektlederchatten sammenstilte dem i en samlet sluttrapport. Rapportene ligger i [p1-kontroll/](p1-kontroll/README.md). Mads godkjente de ti nødvendige korrigeringene og den valgfrie presiseringen HIS-03 (S1-11).

**Filidentitet før endring:** sha256 for `data/questions.json` i PR #5 (`418b2a6`) var `7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f`. Den er lik kontrollgrunnlaget i alle seks rapporter, så det var ikke nødvendig å stoppe.

**Korrigering:** commit `da4c957`. Ny sha256 er `120ca113936e9b0101f3405216535f28c268082ca59ee354ad0925f6233cdd95`. Den semantiske diffen står i [p1-kontroll/korrigering-2026-12-13.md](p1-kontroll/korrigering-2026-12-13.md). Felt-for-felt-sammenligningen av alle 120 spørsmål viste dette:

| Kontroll | Resultat |
| --- | --- |
| Antall spørsmål og ID-rekkefølge | Uendret (120) |
| `id`, `category`, `difficulty`, `answer` | Uendret for alle 120 |
| Feltnavn og feltrekkefølge | Uendret |
| Endrede felt | 15 (8 `question`, 7 `source_url`) i 11 ID-er: Q020, Q028, Q033, Q035, Q044, Q057, Q071, Q074, Q088, Q091, Q096 |
| Samsvar med godkjent liste | Eksakt |
| Andre spørsmål endret | Ingen |

**Kontroll av arkiveringen:** Spørsmålsteksten og den oppgitte kilden i alle 120 rader i de arkiverte kategorirapportene ble sammenlignet maskinelt med banken rapportene ble skrevet mot. Det var 0 avvik.

**Ren klon av `da4c957`** (Claude Code 13.12.2026 kl. 19.28, Node v24.21.0, ingen `.env`):

| Steg | Resultat |
| --- | --- |
| sha256 for `data/questions.json` i klonen | `120ca113…cdd95` |
| `npm ci` | 66 pakker, 0 sårbarheter |
| `npm test` | 90 tester, 90 bestått, 0 feilet, 0 hoppet over (12 suiter) |
| Portavhengige servertester (4) | Alle bestått |
| `PORT=3951 npm start` | «Importerte 120 spørsmål», dekningsmatrise 7/7/6 i alle seks kategorier, 6 valgbare kategorier per nivå |
| `GET /` | HTTP 200 |
| Importkontroll i `var/pubquiz.db` | 120 spørsmål og 6 kategorier. Databasen er lik filen felt for felt for alle 120, og de korrigerte verdiene i blant annet Q020, Q074 og Q096 er importert. |
| Kategorier × nivå i databasen | Filmregissører, Geografi, Historie, Litteratur, Musikk og Sport har hver 7/7/6 |
| Ny oppstart | «Spørsmålsbanken finnes fra før (120 spørsmål). Ingen ny import.» |

**Kildefordeling etter korrigering:** 110 `en.wikipedia.org`, 6 `snl.no`, og én hver på `www.vikingeskibsmuseet.dk`, `bandyforbundet.no`, `old.travsport.no` og `www.handball.no`.

**Faglig status ifølge sluttrapporten:** 120 av 120 tiltenkte fasiter er bekreftet. 118 av 120 opprinnelige URL-er er åpnet, og 113 var tilstrekkelige alene. Utilgjengelige og utilstrekkelige kilder er erstattet gjennom korrigeringene. Opphav: 117 spørsmål er sporbare til originalbanken, og tre er rapporterte KI-tillegg (Q098–Q100). Begrensninger: underliggende Wikipedia-referanser er ikke revidert, vanskelighetsgraden er ikke testet empirisk, og genereringshistorikken til Q098–Q100 er ikke verifisert. Claude Code har ikke åpnet kildene og bekrefter ikke det faglige innholdet.

**Produkteierens lokale kontroll:** dokumentert i [p1-kontroll/produkteier-kontrollbevis.md](p1-kontroll/produkteier-kontrollbevis.md). Skjermbildene er ikke tilgjengelige for Claude Code og er ikke arkivert.

### Gjenstår før S1 kan lukkes

- Uavhengig etterkontroll fra Codex av `da4c957` og dokumentasjonen.
- Mads' endelige godkjenning av datasettet (K01, faglig del) og merge.
- Valgfritt: skjermbildene fra produkteierens lokale kontroll arkiveres i `docs/p1-kontroll/bevis/`.

## S2 – Opprett quiz (K03, K04)

Branch `s2-quizmotor` fra `4b8b5ae`. Miljø: Node 24.21.0, npm, Linux (WSL2). Testdata: `tests/fixtures/questions-valid.json` (fem testkategorier; nivå 1 har fem valgbare kategorier, nivå 2 og 3 har fire). Regresjon også mot den godkjente `data/questions.json`.

### Automatiske tester

Kommando: `npm test`. Resultat 13.12.2026 på `29d77a9`:

```text
ℹ tests 144
ℹ suites 23
ℹ pass 144
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

De 90 testene fra S1 består uendret (regresjon). Nye testfiler: `tests/quizmotor.test.js` (24 tester, rene funksjoner) og `tests/opprett.test.js` (30 tester, database og API mot `app.listen(0)`). `npm run format:check`: «All matched files use Prettier code style!»

| K-ID | Akseptansetest i `epics.md` | Testfil | Resultat |
| --- | --- | --- | --- |
| K03 | Tre, fem, to like og ukjente kategorier gir 400 med forståelig melding, og ingen quiz lagres (`quizzes` og `quiz_questions` er tomme etter hver forespørsel). | `opprett.test.js`, `quizmotor.test.js` | Bestått |
| K03 | Nivå 0, 4, `"x"`, `"2"` og manglende nivå gir 400. | `opprett.test.js`, `quizmotor.test.js` | Bestått |
| K03, K02 | Ikke-valgbar kategori på valgt nivå gir 400 (Testkategori E på nivå 2, Testkategori D på nivå 3). Nivå med for få kategorier gir 400 og vises som ikke brukbart i `/api/options`. | `opprett.test.js`, `quizmotor.test.js` | Bestått |
| K03 | Ugyldig JSON, tomt objekt, array og `mixed` sammen med kategorier gir 400. | `opprett.test.js`, `quizmotor.test.js` | Bestått |
| K03 | «Godt og blandet»: 200 quizer via API på nivå 1 (fem valgbare kategorier). Alle har fire ulike valgbare kategorier, de lagrede spørsmålene tilhører de samme fire, og minst to ulike kombinasjoner forekommer. | `opprett.test.js` | Bestått |
| K04 | Gyldig valg gir 201 med kode, 20 unike spørsmål, fem per kategori, alle på valgt nivå, og posisjon 1–20 lagret. | `opprett.test.js`, `quizmotor.test.js` (50 quizer per nivå med fixturen) | Bestått |
| K04, B-09 | Fast fixture med 20 kjente ID-er (fem per kategori) og generatoren med sekvensen `3,1,4,1,5,9,…` gir nøyaktig `B3 G3 A3 B4 G4 B1 A1 G1 G2 D1 G5 D4 D2 D3 D5 B5 A4 B2 A2 A5` etter 35 kall. Fasiten er regnet ut på forhånd med en egen Python-implementasjon av Fisher–Yates, ikke med koden som testes. En liten stokking av fem elementer er i tillegg sporet for hånd i testen. | `quizmotor.test.js` | Bestått |
| K04, B-09 | Lagret rekkefølge (posisjon 1–20) er lik rekkefølgen `buildQuiz` returnerte, både direkte og via API med samme deterministiske generator. | `opprett.test.js` | Bestått |
| K04, B-09 | Fem oppslag av samme kode gir samme rekkefølge. Ukjent kode gir `null`. | `opprett.test.js` | Bestått |
| K04 | 1000 nye koder samsvarer med `^[A-HJ-NP-Z2-9]{6}$`. Alfabetet har 32 tegn uten 0, O, 1 og I. | `quizmotor.test.js` | Bestått |
| K04 | Første kode finnes fra før: quizen får en annen kode, direkte og via API. Alle 10 forsøk kolliderer: opprettelsen feiler med `CodeUnavailableError` (API: 503 og forståelig melding), og ingenting nytt lagres. | `opprett.test.js` | Bestått |
| K04, AD-6 | Feil midt i lagringen (ukjent spørsmåls-ID på posisjon 20) gir ROLLBACK uten quiz og uten koblinger. Feil antall, doble ID-er og kode med feil format avvises før lagring. | `opprett.test.js` | Bestått |
| Regresjon | Den godkjente banken: alle tre nivåene gir gyldig quiz med valgte kategorier og med «Godt og blandet». | `opprett.test.js` | Bestått |

### Manuelle kontroller (Claude Code, 13.12.2026)

| Kontroll | Resultat |
| --- | --- |
| `npm start` med den godkjente banken. `/`, `/app.js`, `/styles.css` og `/api/options` gir 200 med riktig innholdstype. Ukjent `/api`-adresse gir 404 i JSON. | OK |
| `curl -X POST /api/quizzes` med `{"difficulty":3,"mixed":true}` mot den godkjente banken. | 201, kode `BVWJLF`, fire ulike kategorier |
| `node --check public/app.js` | OK |

### Ikke kjørt

- **Visning 2 og 3 i nettleser.** Miljøet til Claude Code har ingen nettleser. Klikkflyten er ikke prøvd av Claude Code: nivåvalg, deaktivering ved fire valgte, telleren 0–4, «Godt og blandet», kopiering og feilmeldinger. Den må kontrolleres manuelt av Mads eller Codex. Full kontroll av 360 px, tastatur og kontrast hører til S4 (K07).

### Etter Codex' kontroll av `71abbc3` (issue #8, 13.12.2026)

**Avvik:** Kodevisningen kunne vise feil nivå. Etiketten ble satt med `current().label` etter at svaret på `POST /api/quizzes` kom. Byttet brukeren nivå mens forespørselen ventet, viste visningen det nye nivået, mens quizen var lagret med det opprinnelige.

**Retting (`772a20a`):** Etiketten utledes nå fra `difficulty` i serverens svar, med `createQuiz` og `levelLabel` i den nye rene modulen `public/quiz-client.js`. `public/app.js` bruker modulen. Ingen andre funksjonsendringer.

**Regresjonstest (`tests/klient.test.js`, 3 tester):** Den kontrollerte forespørselen holdes ventende. Skjemaet bytter fra Lett til Middels, og deretter kommer svaret med `difficulty: 1`. Testen krever at forespørselen ble sendt med nivå 1 og at etiketten er «Lett», ikke etiketten for nivået som er valgt nå. I tillegg: etiketten følger serverens nivå for alle tre nivåene, og en feil fra forespørselen sendes videre. Testen kjører den rene modulen uten DOM. Visningen i nettleser er fortsatt ikke kjørt av Claude Code.

Kommando: `npm test`. Resultat på `772a20a`:

```text
ℹ tests 147
ℹ suites 23
ℹ pass 147
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

`npm run format:check`: «All matched files use Prettier code style!». `/quiz-client.js` serveres med 200 og `text/javascript`.

## S3 – Del og åpne quiz (K05, K06)

Branch `s3-deling` fra `df12d36`. Miljø: Node 24.21.0, Linux (WSL2).

### Automatiske tester

Kommando: `npm test`. Resultat på `ca9fd94`:

```text
ℹ tests 162
ℹ suites 26
ℹ pass 162
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

147 eksisterende tester er uendret og består, og 15 nye ligger i `tests/deling.test.js`. `npm run format:check`: «All matched files use Prettier code style!».

| Akseptansetest | Test | Resultat |
| --- | --- | --- |
| K05: to oppslag gir samme 20 ID-er i samme rekkefølge, lik lagret rekkefølge | `GET /api/quizzes/:code` – «to oppslag …» | Bestått |
| K05: samme quiz etter omstart av serveren (ny databasetilkobling til samme fil) | «samme quiz etter omstart …» | Bestått |
| K05: A på spørsmål 5, B uberørt (automatisk del: separat lager per fane, separat per kode) | «ny fane starter på spørsmål 1 …», «separat per kode» | Bestått |
| K06: tom kode, `ABC`, `ABC12O`, ukjent gyldig kode gir riktig melding | «feil kode gir riktig melding …» | Bestått |
| K06: gyldig kode etter en feil åpner quizen | «en feil stopper ikke neste oppslag …» | Bestått |
| FR-7: ` abc234 ` behandles som `ABC234` | «koden normaliseres …», klient- og servernormalisering er like | Bestått |

### Manuelle kontroller (Claude Code, 13.12.2026)

| Kontroll | Resultat |
| --- | --- |
| `npm start` med den godkjente banken, `POST /api/quizzes` `{"difficulty":2,"mixed":true}`, deretter `GET` med koden. Serveren stoppes og startes på nytt mot samme databasefil, og `GET` gjentas med koden skrevet som `" rxcajl "`. | Kode `RXCAJL`. 20 ID-er i identisk rekkefølge før og etter omstart (`cmp` uten avvik). |
| `GET` med `%20`, `ABC`, `ABC12O`, `ZZZZZ2` mot kjørende server | 400 `EMPTY_CODE`, 400 `INVALID_CODE`, 400 `INVALID_CODE`, 404 `UNKNOWN_CODE`, alle med meldingen fra EXPERIENCE.md |
| `/` og `/quiz-client.js` | 200, `text/javascript` |
| `node --check public/app.js` | OK |

### Ikke kjørt

- **Visning 1 og spørsmålsvisningen i nettleser.** Miljøet til Claude Code har ingen nettleser, og ingen ny avhengighet er lagt til for å simulere DOM. Må kontrolleres manuelt av Mads eller Codex: fokus og markert tekst i kodefeltet etter feil, meldingene på skjermen, at gyldig kode etter en feil åpner quizen, tilbakeknappen, og **K05 manuell test**: to nettlesere (eller vanlig og privat fane), A til spørsmål 5, B står på spørsmål 1.
- Fremdriften i `sessionStorage` er testet bare mot en simulert lagring (`fakeStorage`), ikke mot ekte `sessionStorage`.

### Etter Codex' kontroll av `89f5876` (issue #10, 13.12.2026)

**Avvik:** Et utdatert svar på `GET /api/quizzes/:code` kunne tegne skjermen og lagre fremdrift etter en nyere navigasjon (`#/quiz/ABC234/1` til `#/quiz/XYZ789/1`).

**Retting:** `createNavigation` og `resolveQuestion` i `public/quiz-client.js`. `route()` i `public/app.js` gir hver visning en `isCurrent`-funksjon, som sjekkes etter hvert `await` (spørsmålsvisning, kodefelt på forsiden, `/api/options` og opprettelse i oppsettet).

**Regresjonstest (`tests/navigasjon.test.js`, 6 tester):** To oppslag holdes tilbake. Det nyeste fullføres først og det gamle etterpå. Testen krever at bare det nyeste vises og lagres og at fremdriften for den gamle koden ikke er lagret. Samme krav gjelder utdatert feil og fremdrift for samme kode. Kontroll: med sjekken fjernet fra `resolveQuestion` feilet to av testene. Med sjekken består alle.

**Dokumentasjon:** S3-05 i `docs/beslutninger.md` er presisert: ugyldig kodeformat i adressen gir forsiden uten melding, mens ukjent gyldig kode gir forsiden med melding.

Kommando: `npm test`. Resultat:

```text
ℹ tests 168
ℹ suites 27
ℹ pass 168
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

`npm run format:check`: «All matched files use Prettier code style!». `node --check public/app.js`: OK.

Ikke kjørt: rettingen er ikke prøvd i nettleser av Claude Code (ingen nettleser i miljøet). Testen kjører logikken uten DOM. Produkteiers lokale kontroll av `ca9fd94` (162 av 162 automatiske og 13 av 13 manuelle) gjelder koden før rettingen.

### Etter Codex' etterkontroll av `34d4787` (issue #10, 13.12.2026)

**Avvik:** Mellom at `location.hash` endres og at `hashchange` behandles, var navigasjonsnummeret ikke oppdatert. Et utdatert quizsvar kunne da vise quizen, lagre `pubquiz:ABC234=1` og sette adressen til `#/quiz/ABC234/1`.

**Retting:** `createNavigation(currentHash)` i `public/quiz-client.js` husker adressen ved start og krever at den er uendret, i tillegg til at ingen nyere navigasjon er startet. `public/app.js` sender inn `() => location.hash || "#/"`. Ingen øvrige funksjonsendringer.

**Regresjonstester (`tests/klientflyt.test.js`, 9 tester):** Testene importerer de faktiske `public/app.js` og `public/quiz-client.js` i en minimal simulert DOM (egne `document`, `location`, `history`, `sessionStorage` og `fetch`). Fetch-svar holdes tilbake, adressen endres uten at `hashchange` leveres, og hendelsen leveres for hånd etterpå. Dekket:

- quizsvar og feilsvar (404) på spørsmålsvisningen etter endret adresse, før `hashchange`
- kodefeltet på forsiden: suksess og feil etter endret adresse
- oppsettet: `/api/options`, og suksess og feil ved opprettelse
- motsatt svarrekkefølge med behandlet `hashchange`
- en kontrolltest uten navigasjon

Kontroll: med `createNavigation()` uten adressefunksjon feilet 7 av 9 tester. Med rettingen består alle.

Kommando: `npm test`. Resultat:

```text
ℹ tests 177
ℹ suites 28
ℹ pass 177
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

`npm run format:check`: «All matched files use Prettier code style!». `node --check public/app.js`: OK.

Begrensning: Testene bruker en simulert DOM og en simulert hendelsesrekkefølge, ikke en faktisk nettleser. Nettlesertest gjenstår hos produkteier.

## S4 – Quizspiller og fasit (K07, K08)

Branch `s4-quizspiller` fra `56c2516` (godkjent `main`). Miljø: Node 24.21.0, Linux (WSL2).

### Automatiske tester

Kommando: `npm test`. Resultat:

```text
ℹ tests 208
ℹ suites 33
ℹ pass 208
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
```

Før S4: 177 tester. Nye: 31 (`tests/spiller.test.js` 21, `tests/tilgjengelighet.test.js` 10). `tests/klientflyt.test.js` er uendret i innhold (9 tester), og hjelperen er flyttet til `tests/dom.js` (S4-05). `npm run format:check`: «All matched files use Prettier code style!». `node --check public/app.js`: OK.

| K-ID | Akseptansetest | Test | Resultat |
| --- | --- | --- | --- |
| K07 | Ett spørsmål, kategori og «Spørsmål x av 20» | `visning 4 … viser ett spørsmål` | Bestått |
| K07 | «Forrige» deaktivert på 1, «Se fasit» på 20 | `spørsmål 1 …`, `spørsmål 20 …` | Bestått |
| K07 | Fokus til spørsmålsteksten, piltaster | `fokus flyttes …`, `piltaster …`, `keyTarget …` | Bestått |
| K07 | Kontrast WCAG 2.1 AA fra DESIGN.md | `tilgjengelighet.test.js`: 7 tekstpar ≥ 4,5:1, fokusring ≥ 3:1, gull mot mørkegrønn ≥ 3:1, gull på krem brukes ikke | Bestått. Målt: mørkegrønn på krem 9,01, dempet på krem 6,59, dempet på hvit 7,05, feil på krem 7,04, gull på mørkegrønn 3,98, gull på krem 2,26 |
| K08 | Fasit med 20 rader i lagret rekkefølge | `20 rader i lagret rekkefølge …` (simulert DOM) | Bestått |
| K08 | Spørsmåls-ID, tekst, svar og kilde per posisjon 1–20 mot lagrede data (issue #3, B-22) | `sammenligning med lagrede data …`: ekte server og database, `answerRows` mot `loadQuiz`. Et avvik i ett av de fire feltene på rad 12 gir feil, og byttet rekkefølge gir feil | Bestått |
| K05/#10 | Individuell fremdrift og utdaterte svar | `fremdriften er individuell …`, `utdatert quizsvar i spilleren …`, `utdatert fasitsvar …`, `utdatert oppsummering …` | Bestått |
| S2-08 | «Start quiz» og oppsummering etter ny innlasting | tre tester under `visning 3` | Bestått |

### Manuelle kontroller (Claude Code, 13.12.2026)

| Kontroll | Resultat |
| --- | --- |
| `node src/server.js`, `/` og `/styles.css` inneholder `#announce` og `.sr-only`. `POST /api/quizzes` `{"difficulty":1,"mixed":true}` | 201, kode `ALSXLD` |

### Ikke kjørt

- **Nettleser.** Miljøet har ingen nettleser. Ikke kontrollert av Claude Code: 360 px og desktop uten vannrett rulling med lange spørsmål og URL-er i alle fem visninger (K07, manuelt), bare tastatur fra forside til fasit med synlig fokus (K07, manuelt), skjermleseroppleselse av `#announce`, 200 % forstørrelse, og utseendet (fremdriftslinje, fasitkort). Visningene er testet mot en simulert DOM, ikke ekte layout. Må kontrolleres av Mads eller Codex.
- **README med skjermbilde (FR-10).** Ikke laget, fordi skjermbilde krever nettleser. Ikke del av denne arbeidsordren, og K09 kontrolleres i sluttkontrollen.
- Kontrasten er beregnet fra fargekodene, ikke målt på rendret skjerm.

### Etter Codex' kontroll av `313d80e` (issue #12, 13.12.2026)

**Avvik:** Visningstesten for fasiten brukte `assert.match` uten sluttanker, så et feil vist svar («svar + FEIL») passerte. Databasetesten sammenlignet `answerRows`, ikke rendret tekst.

**Retting (bare tester, pluss et skjult `data-id` på hver fasitrad):** Ny `tests/fasit.test.js` leser de 20 rendrerte radene ut av DOM-treet og sammenligner dem eksakt (`===`) med forventede verdier fra egen SQL mot SQLite (ikke `loadQuiz` eller `answerRows`), per posisjon: posisjon, ID, spørsmål, svar (`Svar: …`), kildelenke og synlig kildetekst. Den svake visningstesten i `tests/spiller.test.js` er fjernet. HTTP-testen mot lagrede data er beholdt. Den nye testen binder ingen port.

**Mutasjonstester (faktisk resultat, alle oppdaget):**

| Mutasjon | Antall | Resultat |
| --- | --- | --- |
| Data: ID, spørsmål, svar og kilde, hvert felt på hver posisjon 1–20 | 80 | 80 av 80 oppdaget, og avviket peker på riktig posisjon |
| Data: bytte av nabopar (1/2 … 19/20) | 19 | 19 av 19 oppdaget |
| Data: omvendt rekkefølge | 1 | Oppdaget |
| Visningskode (`public/app.js` i midlertidig kopi): svar + « FEIL» (issuets mutasjon), svar uten prefiks, spørsmål + « FEIL», ID endret, kildelenke endret, kilde fra feil verdi, rad 1 og 2 byttet, omvendt rekkefølge, siste rad utelatt | 9 | 9 av 9 oppdaget, hver med avvik i forventet felt |
| Kontroll: umutert kopi av visningskoden | 1 | Ingen avvik |

Hver kodemutasjon må treffe nøyaktig ett sted i `app.js`, ellers feiler testen.

Kommando: `npm test`. Resultat:

```text
ℹ tests 221
ℹ suites 34
ℹ pass 221
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
```

`npm run format:check`: «All matched files use Prettier code style!». `node --check public/app.js`: OK.

Begrensning: Testen kjører i simulert DOM, ikke i nettleser. Ingen designendring. README-skjermbilde og manuelle nettleserkontroller gjenstår som før.

## S4 ferdigstilt: godkjent frontenddesign (13.12.2026)

Utgangspunkt: `c19db06` (PR #11-head før denne økten, 221/221). Miljø: Linux (WSL2), Node v24.21.0. Ingen testfiltrering: alle kommandoene under kjørte hele suiten.

| Kommando | Resultat |
| --- | --- |
| `npm ci` | Fullført, `found 0 vulnerabilities` |
| `npm test` | `tests 259`, `suites 42`, `pass 259`, `fail 0`, `cancelled 0`, `skipped 0` |
| `npm run format:check` | «All matched files use Prettier code style!» |
| `npm start` | Startet på `http://localhost:3000`. Databasen fantes fra før (120 spørsmål), dekningsmatrisen ble skrevet. `GET /api/options` og `POST /api/quizzes` svarte. Stoppet etterpå |

Endring i antall: 221 → 259 (+38). `tests/tilgjengelighet.test.js` 12 → 39 (+27, omskrevet til endelig palett), nye `tests/design.test.js` (+11). Ingen tester er fjernet for å få grønn suite. Fargetestene i `tilgjengelighet.test.js` beskrev den gamle paletten (mørkegrønn, krem, «gull på krem er forbudt») og er erstattet av tester for den godkjente paletten, med flere og strengere sjekker (12 → 39). Alle andre testfiler er uendret, bortsett fra tillegget i `tests/dom.js` og `tests/fasit.test.js` (S4-12). De 9 kodemutasjonene og de 100 datamutasjonene i `tests/fasit.test.js` er uendret og består (14 tester). Eneste endring der er at `icons.js` kopieres med til den midlertidige mappen.

### Nye og endrede kontroller per K-ID

| K-ID | Kontroll | Test | Resultat |
| --- | --- | --- | --- |
| K07 | Kontrast av faktiske kombinasjoner: tekst 9 par ≥ 4,5:1, grenser og fokus 7 par ≥ 3:1. Målt: krem/svart 16,6, krem/koksgrå 14,1, dempet/svart 6,5, dempet/koksgrå 5,5, svart/ravgul 10,3, ravgul/svart 10,3, ravgul/koksgrå 8,8, korall/svart 8,8, korall/koksgrå 7,4, `border-strong`/svart 4,0, `border-strong`/koksgrå 3,4 | `tilgjengelighet.test.js` | Bestått |
| K07 | `styles.css` har nøyaktig fargene i DESIGN.md, ingen andre heksverdier, ingen grønnfarge, tabellen i DESIGN.md oppgir de beregnede forholdene | samme | Bestått |
| K07 | Fokusring 3 px (ravgul, svart i toppfeltet), valgfelt over kortet og ikke `display: none`, trykkflater ≥ 48 px (kildelenker ≥ 44 px), ingen faste bredder > 360 px, `min-width: 0` og `minmax(0, 1fr)`, kort uten fast høyde, `@media (max-width: 260px)`, ingen animasjoner | samme. **Statisk lesing av CSS, ikke layout** | Bestått |
| K07 | Ingen eksterne ressurser: ingen `http(s)` i HTML og CSS, ingen `url()` eller `@font-face`, `icons.js` nevner bare SVG-navnerommet | samme | Bestått |
| K07 | Fem visninger: struktur, `data-view`, ikoner `aria-hidden`, fokus på overskrift, forsidens foto er dekor uten `img`, oppsettets teller og sperre ved fire, kodevisning, spillerens kategoriikon og fremdriftslinje | `design.test.js` (simulert DOM) | Bestått |
| K08 / #12 | 20 nummererte kort, kildelenkenes `target="_blank"` og `rel` med `noopener` og `noreferrer`, tilbakelenke `#/quiz/<kode>/20`, forsidelenke `#/`, ikke-http-kilde blir aldri lenke | `design.test.js` | Bestått. Mutasjonskontroll under |
| K08 / #12 | Eksakt rendret fasit mot SQLite per posisjon, 80 datafelt, 19 nabobytter, omvendt rekkefølge, 9 kodemutasjoner, umutert kontroll | `fasit.test.js` (uendret) | Bestått |

**Mutasjonskontroll av de gjeninnførte sjekkene (manuelt, midlertidig endring i `public/app.js`, tilbakestilt):** `target: "_blank"` → `"_self"` gir `Expected values to be strictly equal: actual '_self', expected '_blank'`. `rel: "noopener noreferrer"` → `"noopener"` gir `assert.ok(rel.includes("noreferrer"))` falsk. Begge oppdaget. Første forsøk var ugyldig (testen feilet allerede av en annen grunn, et ledende mellomrom i tekstsammenligningen), ble oppdaget og rettet, og mutasjonene ble kjørt på nytt med riktig feilmelding.

### Måling i ekte nettleser (Microsoft Edge, headless, automatisert)

Miljøet har Edge (`msedge.exe`) på Windows-siden. `npm start` kjørte i WSL, og Edge åpnet `http://localhost:…` med en hjelpeside utenfor repoet (iframe i faste bredder, same-origin via en liten proxy i scratch-mappen, ikke committet). Per visning og bredde ble `scrollWidth` mot `clientWidth` og størrelsen på alle lenker, knapper og valgkort målt (25 målinger: 5 visninger × bredde 180, 320, 360, 640 og 1280 px; 180 og 640 tilsvarer 200 % zoom av 360 og 1280).

| Resultat | |
| --- | --- |
| Før retting | Ved 180 px: vannrett rulling (ordmerket 201 px i et felt på 165 px) og nivåknapper på 39 px. Kildelenker i fasit 24 px høye |
| Etter retting (S4-14) | **0 av 25 med vannrett rulling. 0 trykkflater under 44 px.** (Forskjellen mellom `scrollWidth` og vindusbredden på fasit er rullefeltet) |

I tillegg: skjermbilder tatt og sett gjennom i 360 px bredde for alle fem visninger, oppsett med fire valgte kategorier og nivå Middels, og forsiden på 1000 px. Utseendet samsvarer med designbeskrivelsen. Skjermbildene er **ikke** committet og er ikke README-bildene.

### Ikke kontrollert (gjenstår for produkteier)

- **Manuell kontroll i vanlig nettleser med mus og tastatur.** Fokusringen er sett på et kort med programmatisk `focus()`, ikke med en ekte tabulatorsekvens. Hele tastaturflyten fra forside til fasit er ikke gått gjennom for hånd.
- **Skjermleser** (oppleselse av `#announce`, valgkort, ikoner) er ikke prøvd.
- **Ekte 200 % zoom** er etterlignet med 180 px bred visningsflate, ikke med nettleserens zoom. Ingen måling med lange spørsmål i nettleser (lange spørsmål er bare sjekket statisk og i simulert DOM).
- Safari, Firefox og mobil er ikke prøvd. `:has()` er nødvendig for nivåvalgets markering (S4-11).
- Kontrast er beregnet fra fargekodene, ikke målt på rendret skjerm.
- Samlet Codex-kontroll og produkteiers lokale fulltest på endelig SHA.

### Pubfoto lagt inn (13.12.2026, senere samme kveld)

Mads leverte originalfilen. Lagt inn uendret som `public/img/pub.webp` (264 846 byte, `Content-Type: image/webp` fra `npm start`) og koblet til forsidens `.hero` via `--hero-image`.

| Kommando | Resultat |
| --- | --- |
| `npm test` | `tests 260`, `pass 260`, `fail 0` (ny test: filen er WebP og er bare koblet til `.hero`; testen om eksterne ressurser tillater nå bare `url("img/pub.webp")`) |
| `npm run format:check` | OK |
| Edge (headless), samme 25 målinger | 0 med vannrett rulling, 0 trykkflater under 44 px |

Forsiden er sett med bildet i Edge på 360 px (foto 16:9 over overskriften) og 1000 px (foto til venstre, handlinger til høyre). Fortsatt ikke kontrollert: manuell nettleserkontroll med mus og tastatur, skjermleser og ekte zoom (som over).

## Retting etter Codex' kontroll av `d60e45b` (issue #13 og kontrastdekning)

Utgangspunkt `d60e45b`, 260/260. Node v24.21.0, ingen filtrering.

| Kommando | Resultat |
| --- | --- |
| `npm test` | `tests 293`, `suites 46`, `pass 293`, `fail 0`, `cancelled 0`, `skipped 0` |
| `npm run format:check` | «All matched files use Prettier code style!» |
| `git diff --check` | Ingen funn |

260 → 293 (+33): `tests/ikoner.test.js` 7, `tests/kontrast.test.js` 26. Ingen eksisterende test er endret, fjernet eller svekket. `tests/fasit.test.js` (issue #12, alle mutasjoner) består uendret.

**Issue #13.** Regresjonstestene kjører `icon()` direkte (8 arvede navn: `__proto__`, `constructor`, `toString`, `hasOwnProperty`, `valueOf`, `isPrototypeOf`, `toLocaleString`, `__defineGetter__`, og 6 vanlige ukjente navn inkludert tom streng, `fallback` og `check`), og gjennom oppsettvisningen (seks kort, valg og teller) og spillervisningen (fire spørsmål i `__proto__`, `constructor`, `toString` og et ordinært ukjent navn). De definerte kategoriene beholder egne, forskjellige ikoner.

**Bekreftet at testene fanger den opprinnelige feilen:** `public/icons.js` og `public/app.js` ble midlertidig satt tilbake til `d60e45b`, og `tests/ikoner.test.js` kjørt: **6 feilet, 1 bestod**. Fem av de seks feilet med `TypeError: spec.d is not iterable` (direkte oppslag, dekor-test, oppsett ×2, spiller). Den sjette (hakeikonet) feilet fordi `checkIcon` ikke fantes i den gamle koden, altså av en annen grunn, og regnes ikke som bevis. Testen som bestod, er den om definerte kategorier. Rettelsen ble så gjenopprettet: 7 av 7.

**Kontrastdekning.** Codex' eksakte mutasjon (`.answer { color: var(--accent) }` → `var(--surface-raised)`) ble gjort i selve `public/styles.css`: den gamle `tilgjengelighet.test.js` bestod fortsatt (40/40, som Codex rapporterte for 39), mens den nye `kontrast.test.js` feilet med «fasit: svar: surface-raised mot surface-raised er 1.00:1, kreves 4.5:1». CSS-en ble gjenopprettet og er uendret i commit. I tillegg 20 mutasjoner på parse-nivå (svar, kildelenke, kildetekst, kategori på spørsmålskort, kode, primærknapp ×2, fasitkort, spørsmålskort, deaktivert valg, feil, ingress, valgkortkant, kodefeltkant, fokus på kort, fokus i toppfelt, fremdriftsfyll, valgt nivå, hake, logo): alle 20 oppdaget med forventet melding. Dekningstesten fanger en ny, ikke vurdert fargedeklarasjon (`.ny-komponent { color: accent }`).

**Ikke kontrollert:** ingen ny nettleserkjøring. Pubfoto, design og fargeverdier er uendret, så Edge-målingene fra forrige runde gjelder fortsatt, men er ikke gjentatt. Manuell kontroll hos produkteier gjenstår som før.

## README-skjermbilder (14.12.2026)

Ingen produktkode, design eller funksjon er endret. Fem skjermbilder av den kjørende appen er lagret i `docs/skjermbilder/` og vist i README (relative filbaner). Fire er tatt av Claude Code med Edge (headless) mot appen på port 3000 (en `npm start` som produkteier allerede kjørte på denne arbeidskopien, med den godkjente banken, 120 spørsmål). Spilleren er produkteiers eget skjermbilde, lagt inn uendret. Detaljer i `docs/skjermbilder/README.md`. Quizen FGHFB9 ble laget i den lokale databasen `var/pubquiz.db`, som er git-ignorert.

`npm run format:check`: OK. Observasjon (ikke endret, design låst): ikonene for Sport og Geografi ligner hverandre (begge sirkel med linjer).

## Sluttkontroll og leveranseklargjøring (15.12.2026)

Dokumentasjonsbranch `docs-leveranse-sluttstatus` fra `main` (`ed59aff4a3425365abc6b56c0bff36aa4b7d88cb`). Ingen produktkode, design eller krav er endret. Samlet status for K01–K10 og alle kjente begrensninger står i [leveranse-sluttstatus.md](leveranse-sluttstatus.md).

| Kontroll | Utført av | Resultat |
| --- | --- | --- |
| Ren klon av `ed59aff`, `npm ci`, `npm test`, oppstart på alternativ port, mønstersøk gjennom 504 Git-blober ([PR #11](https://github.com/IBE160-2026/G64-rod/pull/11#issuecomment-7731726039)) | Codex | `npm test` 293/293. `GET /` HTTP 200 på `PORT=39761`. Ingen treff i mønstersøket. Ikke en fullstendig hemmelighetsrevisjon |
| Lokal fulltest på `ed59aff`: Node v24.21.0, `npm ci`, `npm test`, formatkontroll, serveroppstart (databasen fantes fra før) | Mads (produkteier), opplyst 15.12.2026 | `npm ci` vellykket. `npm test` 293/293. Formatkontroll og oppstart bestått |
| `npm run format:check` og `npm test` på `ed59aff` før dokumentasjonsendringene | Claude Code | «All matched files use Prettier code style!». `tests 293`, `suites 46`, `pass 293`, `fail 0`, `cancelled 0`, `skipped 0` |
| Søk i sporede filer etter private e-postadresser, regnearklenker, GitHub-/AWS-tokener, API-nøkler og private nøkler | Claude Code | Ingen treff |

**Manuelle akseptansetester på slutt-SHA:** Produkteier har gjennomført gjentatte manuelle kontroller, men har besluttet å ikke gjenta samtlige akseptansetester på slutt-SHA. De manuelle S4-prøvene (bare tastatur fra forside til fasit, lange spørsmål ved 360 px og desktop) er derfor ikke dokumentert på slutt-SHA. Issue [#14](https://github.com/IBE160-2026/G64-rod/issues/14) holdes åpent som dokumentert kontrollbegrensning. Ingen gamle testbevis er rekonstruert.

Kommandoene etter dokumentasjonsendringene (`npm run format:check`, `git diff --check`) er ført i PR-beskrivelsen.
