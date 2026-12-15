# Leveranse: sluttstatus for PubQuiz v2 (15.12.2026)

Dette dokumentet samler sluttstatus for K01–K10, sluttkontrollene og de kjente begrensningene ved leveransen. Det er skrevet av Claude Code (programmerer) 15.12.2026 på en egen dokumentasjonsbranch fra `main` (`ed59aff4a3425365abc6b56c0bff36aa4b7d88cb`). Produktutviklingen er avsluttet. Ingen produktkode, funksjonalitet, design eller krav er endret.

Dokumentet gjengir kontrollrapporter og beslutninger som allerede finnes i GitHub. Det rekonstruerer ikke manglende bevis. Der bevis mangler, står det.

## 1. Kontrollert versjon

| | |
| --- | --- |
| Slutt-SHA (`main`) | `ed59aff4a3425365abc6b56c0bff36aa4b7d88cb` (merge av PR #11, S4) |
| Mergede PR-er | #1 (agentroller), #2 (P2), #5 (S1), #7 (S2), #9 (S3), #11 (S4) |
| Åpne issues | [#14](https://github.com/IBE160-2026/G64-rod/issues/14) (K07, kontrollbegrensning, se 4) |
| Lukkede issues | #3, #4, #6, #8, #10, #12, #13 |

## 2. Samlet status K01–K10

«Bestått» betyr kontrollert omfang, ikke generell funksjonsgaranti. Statusene er hentet fra Codex' K10-kontroll ([PR #11, kommentar](https://github.com/IBE160-2026/G64-rod/pull/11#issuecomment-7731726039)) og er utvidet med produkteiers lokale fulltest (3.2).

| ID | Krav | Bevis | Status |
| --- | --- | --- | --- |
| K01 | Validert, kildebelagt spørsmålsbank | `data/questions.json`, `tests/data.test.js`, `tests/validate.test.js`, [docs/p1-kontroll/](p1-kontroll/README.md), PR #5. Hash `120ca113…cd6dd95` stemmer med den korrigerte banken | Teknisk bestått. Faglige begrensninger dokumentert (4.2) |
| K02 | Dekning og valgbarhet av kategorier | `src/quiz.js`, `tests/quiz.test.js`, `tests/data.test.js`. Seks valgbare kategorier på alle tre nivåer | Bestått automatisk |
| K03 | Gyldige valg (fire kategorier, «Godt og blandet») | `src/quiz.js`, `public/app.js`, `tests/quizmotor.test.js`, `tests/opprett.test.js`, PR #7 | Bestått automatisk |
| K04 | 20 unike spørsmål i lagret rekkefølge og unik kode | `src/quiz.js`, `src/database.js`, samme tester, PR #7 | Bestått automatisk |
| K05 | Samme quiz, uavhengig fremdrift | `src/database.js`, `public/quiz-client.js`, `tests/deling.test.js`, PR #9 | Bestått automatisk. Ikke gjentatt manuelt i sluttkontrollen |
| K06 | Feilhåndtering og normalisering av kode | `src/server.js`, `public/app.js`, `tests/deling.test.js`, PR #9 | Bestått automatisk |
| K07 | Quizspiller og tilgjengelighet | `public/app.js`, `public/styles.css`, `tests/spiller.test.js`, `tests/tilgjengelighet.test.js`, `tests/kontrast.test.js`, PR #11 | **Delvis bestått.** Manuelle akseptanseprøver er ikke dokumentert på slutt-SHA (issue #14, se 4.1) |
| K08 | Fasit samsvarer med lagrede felt og rekkefølge | `tests/fasit.test.js`, `public/app.js`, PR #11. Mutasjonstester fra issue #12 | Bestått for automatisert krav. Faglig riktighet av fasit hører under K01 |
| K09 | README i ren kopi uten nøkler | Ren klon, `npm ci`, `npm test` og oppstart (3.1, 3.2) | Bestått teknisk. Ingen komplett manuell brukerreise på slutt-SHA |
| K10 | Sporbarhet og autentisk prosess | Brief, PRD, `epics.md`, beslutninger, logger, PR-er, issues og testresultater i GitHub | **Delvis bestått.** Fullstendige KI-eksporter mangler (4.3) |

## 3. Sluttkontroller på slutt-SHA

### 3.1 Codex: uavhengig kontroll (K10, 15.12.2026)

Kilde: [kontrollrapport i PR #11](https://github.com/IBE160-2026/G64-rod/pull/11#issuecomment-7731726039). Kontrollert SHA `ed59aff4a3425365abc6b56c0bff36aa4b7d88cb`, både GitHub `main` og en separat ren klon.

- `npm ci --no-audit --no-fund`: bestått.
- `npm test`: **293 av 293 bestått** uten sandkassens portbegrensning.
- Oppstart: `npm start` importerte 120 spørsmål, men sandkassen ga EPERM. Utenfor sandkassen var port 3000 opptatt, `PORT=39761 npm start` startet, og `GET /` svarte HTTP 200.
- **Sikkerhetskontroll:** mønstersøk gjennom **504 unike tilgjengelige Git-blober** fant ingen treff for private key-headere, vanlige GitHub-, AWS- og tjenestetokener eller utvalgte nøkkel- og passordtilordninger. Søk etter databaser, `node_modules`, bygge- og miljøfiler i nåværende tre fant bare den tilsiktede `.env.example`. Codex understreker at dette ikke er en fullstendig hemmelighets- eller personvernrevisjon (binærfiler, ukjente tokenformater, utilgjengelige refs og kontekstavhengig sensitiv informasjon kan unnslippe), og at ingen spesialisert skanner var installert.
- Ikke gjentatt av Codex: manuell brukerreise, faktiske nettleserøkter (K05), tilgjengelighetskontroll, kildekontroll av de 120 spørsmålene.

### 3.2 Produkteier: lokal fulltest

Utført av Mads på `ed59aff4a3425365abc6b56c0bff36aa4b7d88cb` (opplyst av produkteier 15.12.2026):

| Kontroll | Resultat |
| --- | --- |
| Node | v24.21.0 |
| `npm ci` | Vellykket |
| `npm test` | **293 av 293 bestått** |
| Formatkontroll | Bestått |
| Serveroppstart | Vellykket. Den lokale databasen (`var/pubquiz.db`) fantes fra før, så importen av spørsmålsbanken ble ikke kjørt på nytt |

Produkteier har i tillegg gjennomført gjentatte manuelle kontroller underveis i arbeidet, men har **besluttet å ikke gjenta samtlige akseptansetester på slutt-SHA** (se 4.1).

### 3.3 Claude Code: kontroll ved avslutningen (15.12.2026)

Kjørt på `ed59aff` før dokumentasjonsendringene: Node v24.21.0, `npm run format:check` («All matched files use Prettier code style!») og `npm test` (`tests 293`, `suites 46`, `pass 293`, `fail 0`, `cancelled 0`, `skipped 0`). Eget søk i sporede filer etter private e-postadresser, regnearklenker, GitHub- og AWS-tokener, API-nøkler og private nøkler ga ingen treff. Kommandoene etter dokumentasjonsendringene står i `docs/testresultater.md`.

## 4. Kjente begrensninger og åpne punkter

### 4.1 K07: manuelle akseptansetester på slutt-SHA (issue #14)

S4 krever i `epics.md` en manuell tastaturflyt fra forside til fasit med synlig fokus, og kontroll av alle fem visninger med lange spørsmål og URL-er ved 360 px og desktop uten vannrett rulling. Disse prøvene er ikke dokumentert på slutt-SHA. Codex har registrert dette som [issue #14](https://github.com/IBE160-2026/G64-rod/issues/14), et kontrollavvik og ikke en påvist programfeil.

**Beslutning (Mads, 15.12.2026, L-01, godkjent):** Produkteier har gjennomført gjentatte manuelle kontroller, men gjentar ikke samtlige akseptansetester på slutt-SHA. Issue #14 holdes åpent som dokumentert kontrollbegrensning. Resultater som ikke er dokumentert, rekonstrueres ikke.

Det som finnes av nettleserbevis, er Claude Codes automatiserte Edge-målinger (headless, 25 målinger: 5 visninger × 5 bredder, 0 med vannrett rulling, 0 trykkflater under 44 px) og et skjermbilde fra produkteier. Målingene ble tatt før kontrastrettingen og er ikke gjentatt. De er ikke en erstatning for de manuelle prøvene. Ikke verifisert i det hele tatt: skjermleser, ekte 200 % zoom, Safari, Firefox og mobil. Kontrast er beregnet fra fargekodene, ikke målt på rendret skjerm. En direkte CSS-overstyring med kontrast 1:1 kan fortsatt passere kontrasttestene (Codex, 4001f28).

### 4.2 Historiske test- og kontrollbegrensninger

- **K01, faglig kontroll.** De underliggende Wikipedia-referansene er ikke revidert, vanskelighetsgraden er ikke testet empirisk, og genereringshistorikken for Q098–Q100 er ikke verifisert. Se [docs/p1-kontroll/](p1-kontroll/README.md).
- **S1, produkteiers lokale kontroll.** Skjermbildene fra kontrollen 13.12.2026 er ikke arkivert og viser ikke SHA. Se [produkteier-kontrollbevis.md](p1-kontroll/produkteier-kontrollbevis.md) for hva som kan og ikke kan utledes.
- **S1, sladding.** Lenken til Mads' private regneark med originalbanken er sladdet i de arkiverte K01-rapportene (se `docs/p1-kontroll/README.md`).
- **S2–S4, nettleser.** Claude Codes miljø hadde ingen nettleser da S2 og S3 ble laget. Klikkflyt for visning 1–3, kopiering, feilmeldinger og K05 med to faner er dokumentert som «ikke kjørt» i `docs/testresultater.md`. Klienten er testet mot en simulert DOM (`tests/dom.js`) og mot simulert `sessionStorage`. Kontrollen på slutt-SHA er den i 3.1–3.3 og i 4.1.
- **Codex-kontrollene** gjelder de SHA-ene som står i hver rapport, ikke automatisk slutt-SHA. Flere rapporter har fått portfrie utvalg fordi sandkassen ikke tillot lokal lytting.
- **README-skjermbilder.** Fire er tatt av Claude Code med Edge (headless), det femte (spilleren) er produkteiers eget. Se [docs/skjermbilder/README.md](skjermbilder/README.md).
- **Planlegging.** `epics.md` hadde `status: draft` og teksten «Ingen story er startet» også etter at S1–S4 var merget. Statuslinjen ble oppdatert 15.12.2026 etter Mads' godkjenning (L-04) og viser nå «implementert og merget». Den opprinnelige statusen er nevnt i samme linje, og ingen krav, stories eller akseptansetester er endret. Den gamle designrammen i planen er historisk (se `docs/beslutninger.md`).
- **Arbeidslogg.** `.logs/mads-joachim-rod/issues.md` er en løpende arbeidslogg. Flere punkter der er løst uten å være avkrysset. Gjeldende åpne punkter ved leveransen er de som står i dette dokumentet.

### 4.3 KI-økter og eksport (K10)

De arkiverte øktene i `docs/ki-okter/` er sammenfatninger med ordrette utdrag av promptene, ikke fullstendige eksporter. Ordlyden og fullstendigheten kan derfor ikke bekreftes uavhengig. Codex' egne sesjonslogger er levert som tekst i kontrollrapportene og ligger ikke som egne filer. Se [docs/ki-okter/README.md](ki-okter/README.md), avsnittet «Fullstendige eksporter».

**Kan autentiske økter eksporteres og arkiveres uten sensitiv informasjon?** Kontrollert 15.12.2026: ikke uten sladding og Mads' gjennomgang. Rå transkripsjoner finnes lokalt, men er ikke lagt inn i repoet. **Beslutning (Mads, 15.12.2026, L-03, godkjent):** rå transkripsjoner arkiveres ikke i repoet, av hensyn til personvern og tredjepartsinformasjon. Eksisterende autentisk dokumentasjon beholdes. Begrunnelsen står i `docs/ki-okter/README.md`.

### 4.4 Formelle krav

Faglærers tilbakemelding gjengir vurderingskriteriene for del 1. Den fullstendige sensorveiledningen og eksamensinstruksen, og bevis for separat innlevering, ligger ikke i repoet og er ikke verifisert av Claude Code eller Codex. Mads må kontrollere originalinstruksen. Den individuelle refleksjonsrapporten skrives av Mads alene og er ikke del av dette repoet.

## 5. Leveranseblokkerende mangler

Ingen funn som hindrer at appen kan kjøres, installeres eller testes: `npm ci`, `npm test` (293/293) og `npm start` er bekreftet av Codex, produkteier og Claude Code.

Følgende er åpne eller avgjort som begrensninger av Mads:

1. **Issue #14 (K07).** Codex anbefaler ikke å attestere alle akseptansekriterier før de manuelle prøvene er dokumentert. Produkteier har besluttet å holde det åpent som kontrollbegrensning (4.1).
2. **Fullstendige KI-eksporter (K10).** Mangler i repoet, og skal ikke arkiveres (L-03). Se 4.3.
3. **Sensorveiledning, eksamensinstruks og innlevering.** Ikke verifisert (4.4).

## 6. Beslutninger fra Mads 15.12.2026

- **L-01:** Issue #14 beholdes åpent som dokumentert kontrollbegrensning (4.1).
- **L-03:** Rå Claude-transkripsjoner arkiveres ikke i repoet (4.3).
- **L-04:** Statuslinjen i `epics.md` er oppdatert til å gjenspeile gjennomført utvikling og merge (4.2).

Se `docs/beslutninger.md`.
