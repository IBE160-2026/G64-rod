# Godkjent plangrunnlag for PubQuiz versjon 2

Ordrett utdrag fra Notion-siden «Versjon 2 av PubQuiz – SoA | IBE160». Claude Code hentet teksten 13.12.2026, og den er brukt som input til BMAD-revisjonen i P2. Teksten er bare endret der Notion-formatering ikke lar seg gjengi i Markdown. Planen ble låst og godkjent av Mads 13.12.2026.

Filen gjør at sensor kan følge grunnlaget uten tilgang til Notion. Notion er styringskontekst. Revidert brief, PRD, UX, arkitektur og stories er de autoritative dokumentene i Git.

Innholdet er kontrollert for hemmeligheter og sensitiv informasjon før commit. Det inneholder bare navn på roller og verktøy.

## Mandat (forsiden)

> Bygg lokal mobilquiz: fire kategorier, ett av tre nivåer (lett/middels/vanskelig), 20 unike spørsmål (fem per kategori), Godt og blandet, unik seks tegns tilgangskode, individuell navigasjon og fasit med kilder. Ingen betaling (heller ikke simulert), hosting, publisering, KI-generering i appen, eksterne API-er, innlogging, poeng, stigende nivå, kart, pubrunde, PDF eller e-post. Ekstra tid brukes på kvalitet.
> Stack: Node 24, Express, HTML/CSS/JS, SQLite via node:sqlite, SQL, JSON, node:test. Én lokal prosess/port. Ingen Docker eller Supabase. Ingen hemmeligheter i repo eller historikk.

### Roller – bindende

> - Mads – Produkteier: eneste beslutningstaker. Godkjenner krav, arbeidsordre, vesentlige avvik, datasett og merges. Refleksjon håndteres av Mads alene.
> - ChatGPT – Rådgiver: beslutningsgrunnlag, datakartlegging via Google Drive og Notion-dokumentasjon. Ingen programmering eller selvstendig beslutningsmyndighet.
> - Claude Code – Programmerer: teknisk rådgivning, BMAD, implementering, egne tester, branches/PR og Git-dokumentasjon. Ingen endring av godkjente krav eller merge uten Mads.
> - Codex – Controller: uavhengig kontroll av konkret SHA, tester, PR-kommentarer og vesentlige issues. Ingen endring av versjonerte filer, commit, push, krav eller merge. Sesjonslogg som rapporttekst; Claude arkiverer ved behov (se 07).

## 02 • MVP, suksesskriterier og tester

> **Autoritativ K01–K10-liste, godkjent 13.12.2026.** Ikke renummerer. Ingen tester er ennå bekreftet bestått.

### S1 – Spørsmålsbank

> - K01 Datakvalitet: unik ID, kategori, nivå, spørsmål, svar, kilde-URL. Automatisk: obligatoriske felt, gyldige verdier/URL-format, unike ID-er og normaliserte duplikater. Faglig: fasit, entydighet, kildestøtte og nærduplikater; dokumenter faktisk kontrollomfang og avvik. Mads godkjenner.
> - K02 Datadekning: minst fem godkjente spørsmål per valgbar kategori/nivå. Tre nivåer; minst fire valgbare kategorier per nivå. Test fire, fem og seks spørsmål; ingen ufullstendig quiz ved manglende dekning.

### S2 – Opprett

> - K03 Gyldige valg: nøyaktig fire ulike kategorier, ett gyldig nivå. Godt og blandet velger fire gyldige kategorier for valgt nivå. Test tre/fire/fem, gjentatte kategorier, ukjent nivå og randomisering.
> - K04 Quizgenerering: 20 unike spørsmål, fem per valgt kategori på valgt nivå, lagret rekkefølge og unik seks tegns kode uten 0/O/1/I. Test antall, fordeling, nivå, unikhet, format og kodekollisjon.

### S3 – Del

> - K05 Samme kode gir samme 20 ID-er i samme rekkefølge i to nettlesere mot samme appinstans, også etter serveromstart. A går videre uten at B flyttes.
> - K06 Tom, ugyldig eller ukjent kode gir forståelig feil og nytt forsøk; test gyldig kode etter feil.

### S4 – Spill og fasit

> - K07 Ett spørsmål om gangen, kategori, fremdrift, neste/forrige, første/siste. Mobil 360 px uten vannrett rulling og desktop. Tastatur, synlig fokus, skjemaetiketter, kontrast, store trykkflater, forståelige feil og tomtilstander.
> - K08 Etter siste spørsmål vises 20 spørsmål, svar og kilde i riktig rekkefølge. Automatisk samsvar med lagret quiz; faglig korrekthet under K01.

### Leveranse

> - K09 Ren klon starter etter README med Node 24, npm ci, npm start; automatisk databaseopprettelse, ingen egne nøkler/Docker/betalte tjenester. Kjør komplett flyt og npm test. Kontroller både repo og Git-historikk for hemmeligheter. Test tidlig etter S1 og ved slutt.
> - K10 Sporbarhet fra brief/PRD via story til kode, test og resultat. Codex kontrollerer autentiske prompts, KI-økter, beslutninger, commits, PR og avvik. Mangler markeres eksplisitt.

### Omfang

> Mål 120 spørsmål; endelig størrelse og kategorier låses etter P1. Foretrukket buffer seks per kombinasjon (7×3×6=126 eller 6×3×6=108); alternativ 8×3×5=120; reserve 6×3×5=90 kun etter Mads' godkjenning. Ingen betaling, publisering, KI-generering i appen, eksterne tjenester, stigende nivå, poeng eller kontoer.

## 06 • BMAD og programmering (utdrag)

### Låst datakontrakt – godkjent 13.12

> ChatGPT leverer én UTF-8 JSON-fil `questions.json` (toppnivå array). Hvert objekt følger:
>
> ```json
> [
>   {
>     "id": "Q001",
>     "category": "Geografi",
>     "difficulty": 1,
>     "question": "Hva heter hovedstaden i Australia?",
>     "answer": "Canberra",
>     "source_url": "https://snl.no/Canberra"
>   }
> ]
> ```
>
> Alle seks felt obligatoriske; ID unik (Q001–Q120 ved 120 spørsmål), kategori/spørsmål/svar/kilde som ikke-tomme strenger, difficulty heltall 1=lett, 2=middels, 3=vanskelig. Kategorier avledes fra faktisk datasett; ikke hardkod navn. Minst fem godkjente spørsmål per valgbar kategori/nivå og minst fire valgbare kategorier per nivå. Mål 120, endelig størrelse etter P1. Rapporter dekningsmatrise og faktisk kildekontroll/avvik/ev. KI-tillegg separat. Ingen konstruerte kilder. Eksempelet er formatillustrasjon, ikke godkjent produksjonsdata.
>
> ChatGPT legger godkjent JSON i Notion som kodeblokk eller fil hvis tilgjengelig; Claude henter den ordrett og lagrer `data/questions.json` i Git. Claude alene lager schema.sql, database.js, validering/import, testdata og README. Testdata holdes separat fra produksjonsbanken. Første oppstart genererer SQLite lokalt fra repoets JSON og skjema. Bruk relative stier, ingen avhengighet til SoA/Notion/Sheets ved kjøring. Ved utvikling kan Claude bruke separat testdatabase og gjenopprette den fra fixture; ikke overskriv allerede lagrede quizer ved vanlig oppstart. Ingen ekstra importverktøy hvis det ikke trengs. Endelig P1-bank må importeres og testes før S1 lukkes.

### P2 – BMAD

> **Presisering av agentinstrukser (godkjent opprydding 13.12):** I P2, erstatt siste logginstruks i `AGENTS.md` med: «Codex leverer sesjonslogg som tekst i kontrollrapporten (oppgave, plan, resultat, åpne punkter, SHA). Ikke kjør sesjonslogg-skill som automatisk committer; ikke endre versjonerte filer, committe eller pushe. Claude Code arkiverer ved behov autentisk logg med Codex som opphav, uten å endre konklusjonen, etter sensitivitetssjekk.» Legg tilsvarende kort arkiveringsansvar i `CLAUDE.md`. Behold øvrig mandat. Ta dette i samme dokumentasjons-PR som P2, Codex kontrollerer, Mads merger. Frem til da gjelder presiseringen i 07 for logghåndtering; ingen endring av produktkrav.
>
> **Åpent avvik fra Codex, bekreftet av ChatGPT 13.12:** `docs/pubquiz-v2-prosess.md` på main er et notat fra før P0 og omtaler simulert kjøp og eldre K03–04. I P2: merk notatet eksplisitt historisk/erstattet, lenk til revidert autoritativ brief/PRD, oppdater aktive krav og rapporteringsinstrukser mot godkjent 02. Bevar historikk og begrunn at all betaling utgår. Codex etterprøver før Mads godkjenner. P1 kan fortsette.
>
> Behold eksisterende BMAD 6.12.0. Revider brief med tabell over fjernede funksjoner og begrunnelse fra faglærers tilbakemelding 06.10. Oppdater PRD, kort UX-beskrivelse/skisser, arkitektur og fire stories med K-ID, akseptansetester og avhengigheter. Bevar historikk. Mads godkjenner før kode.

### Arkitektur

> Node 24, Express, vanlig HTML/CSS/JS, node:sqlite, SQL, JSON, node:test. Én prosess/port, ingen byggesteg. Quizmotor separat fra UI. Fire tabeller som utgangspunkt: categories, questions, quizzes (unik seks tegns kode), quiz_questions (quiz-ID, spørsmål-ID, posisjon). Valider input på server; velg fem unike spørsmål per kategori; lagre hele quizen atomisk og ordnet; håndter kodekollisjon. Første oppstart importerer JSON automatisk, senere oppstart bevarer quizer. Individuell fremdrift i nettleser, deling mot samme appinstans.
>
> Foreslått struktur: src/server.js, database.js, quiz.js, schema.sql; public/index.html, app.js, styles.css; data/questions.json; tests/; docs/; eksisterende BMAD-mapper. Tilpass eksisterende repo. Ikke versjoner lokal DB, node_modules, .env, genererte quizer eller byggeartefakter. .nvmrc, package.json med Node 24, package-lock.json, .gitignore, .env.example uten hemmeligheter. Prettier som devDependency; npm run format.

### UX – fem visninger

> 1. Forside: Lag quiz / Jeg har en kode (kodefelt og feiltilstand).
> 2. Oppsett: velg nivå, fire kategorier, Godt og blandet, opprett quiz. Vis 0–4 valg, bare gyldige kombinasjoner.
> 3. Tilgangskode: vis/kopier seks tegn, start quiz.
> 4. Quizspiller: ett spørsmål, kategori, x/20, fremdrift, forrige/neste, fasit etter siste.
> 5. Fasit: alle spørsmål, svar og kilde i riktig rekkefølge.
>
> Enkel mørkegrønn/kremhvit/gull, konsekvente komponenter, ingen bilder eller animasjoner. 360 px uten vannrett rulling, desktop, tastatur, fokus, etiketter, kontrast, store trykkflater, forståelige feil og tomtilstander. Skisser dokumenteres i BMAD.

### Stories

> - S1: infrastruktur, bank, SQL, import og datatest. K01–02, tidlig K09.
> - S2: quizoppsett, randomisering, motor, kodeopprettelse. K03–04.
> - S3: kodeoppslag, persistens, individuell fremdrift, feilhåndtering. K05–06.
> - S4: quizspiller, fasit, UX, README-skjermbilde. K07–08.
>
> K09–10 gjennomgående. Én branch og PR per story; Codex kontrollerer; Mads merger. Se 07.

### Dokumentasjon per story

> Beskriv plan og forventede tester; implementer; kjør tester; avgrensede commits; autentiske prompts/økter i docs/ki-okter/ og eksisterende sesjonslogg .logs/ etter skill; sjekk hemmeligheter og privat kontekst før commit. Dokumenter valg i docs/beslutninger.md, oppdater BMAD ved godkjente avvik. PR med K-ID, SHA, endrede filer, faktisk testresultat og kjente feil. Ingen konstruerte logger. Bevar faktisk KI-medforfatterskap. Notion 04 får kort status/lenker etter Git.
>
> README: målgruppe, skjermbilde, Node 24, npm ci, npm start, lokal URL, npm test, automatisk import, ingen .env nødvendig, struktur og lenker til BMAD/prosess. Test fra ren klon etter S1 og ved slutt. Ingen offentlig publisering.

## 03A • Arbeidsordre B – P2 BMAD

> Start P2 uten å vente på P1. Les 02, 06 (datakontrakt og P2), eksisterende brief/addendum/faglærers tilbakemelding og agentinstrukser. Revider brief, PRD, UX, arkitektur og S1–S4. Rett begge dokumentasjonsavvik i 06. Bruk K01–10 uendret, kategorier fra JSON dynamisk. Dokumenter autentiske prompts og beslutninger i Git. Egen dokumentasjonsbranch og PR; stopp for Codex og Mads. Ingen appkode før P2 er godkjent og merget. S1 kan deretter utvikles med separat fixture mens P1 pågår; ikke lukk S1 før faktisk bank er godkjent, importert og kontrollert.
