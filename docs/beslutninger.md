# Beslutninger

Logg over teknologi- og arkitekturvalg, avvik fra plan og avviste KI-forslag. Hver oppføring sier hvem som besluttet. Vedtak i Notion-planen er gjengitt i [plangrunnlaget](../_bmad-output/planning-artifacts/inputs/godkjent-plan-v2-2026-12-13.md). Fullstendig BMAD-historikk ligger i `.memlog.md` i hver dokumentmappe under `_bmad-output/planning-artifacts/`.

## P2 – BMAD-revisjon, 13.12.2026

### Vedtatt av Mads (låst plan 13.12.2026)

| ID | Beslutning | Begrunnelse |
| --- | --- | --- |
| B-01 | V2 er en lokal quizapp. Betaling, også simulert, utgår sammen med publisering, KI-generering i appen, eksterne API-er, innlogging, poeng, stigende nivå, kart, pubrunde, PDF og e-post. | Faglærers tilbakemelding 06.10: velg én kjerneflyt, testbare kriterier og lokal kjøring for sensor. Se tabellen i [briefen](../_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-12-13/brief.md). |
| B-02 | Stack: Node 24, Express, HTML/CSS/JS, SQLite via `node:sqlite`, `node:test` og Prettier. Ingen Docker eller Supabase. | Enklest mulig lokal kjøring. SQLite valgt fremfor Supabase. |
| B-03 | K01–K10 er autoritative og renummereres ikke. | Godkjent i 02. |
| B-04 | Datakontrakten for `questions.json` er låst, og kategoriene avledes fra datasettet. | Se [datakontrakt.md](datakontrakt.md). |
| B-05 | P1 og P2 går parallelt. S1 kan utvikles med fixture etter at P2 er godkjent, men lukkes først når den faktiske banken er godkjent og importert. | Tidsfrist 15.12. |
| B-06 | Codex committer ikke. Codex leverer sesjonslogg som tekst, og Claude Code arkiverer den. | Rolleopprydding 13.12. Gjennomført i `AGENTS.md` og `CLAUDE.md` i denne PR-en. |

### Forslag fra Claude Code i P2 – avgjort av Mads 13.12.2026

Mads godkjente B-07, B-08 og B-10–B-15 som foreslått. B-09 ble endret, og B-12 fikk et tillegg. Se kolonnen «Status».

| ID | Forslag | Begrunnelse | Alternativ som ble vurdert | Status |
| --- | --- | --- | --- | --- |
| B-07 | Ny brief i egen mappe (`brief-PubQuiz-2026-12-13`). Den gamle briefen beholdes og merkes som historisk. | Endringen er grunnleggende. En egen mappe bevarer historikken synlig for sensor. | Patche den gamle briefen. Forkastet fordi historikken da bare finnes i Git-loggen. | Godkjent |
| B-08 | Begrunnelse for at simulert kjøp utgår: gir ingen testbar funksjon mot K01–K10, og gir ekstra skjerm og tilstand. | Briefen krever en begrunnelse. Vedtaket er Mads', formuleringen er Claudes. | – | Godkjent |
| B-09 | Rekkefølgen i quizen grupperes per kategori (5 + 5 + 5 + 5), med tilfeldige spørsmål i hver gruppe. | Kategorien vises i spilleren, og grupperingen gjør quizen lettere å følge. | Stokke alle 20. Fortsatt mulig om Mads ønsker det. | **Endret av Mads:** Trekk fem spørsmål fra hver av de fire kategoriene, stokk deretter alle 20 og lagre den endelige rekkefølgen. Samme tilgangskode gir alltid samme rekkefølge. Grupperingen ble ikke valgt. |
| B-10 | Fremdriften lagres bare i nettleserens `sessionStorage`. | K05 krever uavhengig fremdrift, og serveren trenger da ikke kjenne deltakerne. | `localStorage` (husker fremdrift mellom faner, men to faner i samme nettleser deler da posisjon). | Godkjent |
| B-11 | Ett endepunkt returnerer spørsmål med svar og kilde. Fasiten vises først etter spørsmål 20. | Enklest. Ingen poeng gjør juks uinteressant. | Eget fasitendepunkt. Forkastet som unødvendig. | Godkjent |
| B-12 | Import bare ved tom database. Ny import betyr at den lokale databasefilen slettes. | Oppfyller «ikke overskriv lagrede quizer» uten et eget importverktøy. | Versjonering av banken med hash. Utsatt. | Godkjent, med tillegg fra Mads: README skal si at sletting av databasefilen også sletter tidligere opprettede quizer. |
| B-13 | Integrasjonstester med innebygd `fetch` mot `app.listen(0)`, uten supertest. | Unngår en ny avhengighet. | supertest. | Godkjent |
| B-14 | Kodealfabet med 32 tegn (A–Z og 2–9 uten O og I), generert med `crypto.randomInt`, og opptil 10 nye forsøk ved kollisjon. | Oppfyller K04 og gir 32⁶ ≈ 1,07 mrd. koder. | – | Godkjent |
| B-15 | Konfigurasjon med `PORT`, `PUBQUIZ_DB` og `PUBQUIZ_QUESTIONS`, alle med standardverdier. Ingen `.env` er nødvendig. | Tester kan bruke egen database og fixture (krav om adskilte testdata). | – | Godkjent |

### Nye vedtak fra Mads 13.12.2026

| ID | Beslutning | Begrunnelse |
| --- | --- | --- |
| B-16 | S2 starter først når S1 er godkjent med den faktiske spørsmålsbanken. S1 kan utvikles med fixture mens P1 pågår. | Mads' avgjørelse av det åpne spørsmålet fra P2. |

### Vedtak fra Mads etter Codex-kontrollen av `c180910` (13.12.2026)

Codex' kontrollrapport står som kommentar på PR #2. Vesentlige funn er registrert som issue #3 og #4. Mads godkjente funnene og avgjorde punktene nedenfor. K01–K10 og produktomfanget er ikke endret.

| ID | Beslutning | Utløst av | Berørte dokumenter |
| --- | --- | --- | --- |
| B-17 | «Godt og blandet» velger fire tilfeldige valgbare kategorier. Brukeren kan ikke låse enkeltkategorier. | Codex: PRD §9 hevdet godkjenning som ikke var dokumentert. | PRD §9 |
| B-18 | JSON har seks obligatoriske felt. Ekstra felt avviser ikke filen, men ignoreres ved import. | Codex: «nøyaktig seks felt» var strengere enn kilden. | Datakontrakt, PRD FR-1, arkitektur AD-2 |
| B-19 | Opprettelse på under ett minutt er en designambisjon, ikke et bindende krav. | Codex: ny konkret ambisjon utover K01–K10. | Brief, PRD §1 og §9 |
| B-20 | Deling av nettadresse er ikke obligatorisk funksjonalitet. Quizen deles med tilgangskoden. | Codex: UX-en lovet deling av lenke. | EXPERIENCE.md |
| B-21 | Appen har ingen internettavhengighet under kjøring. Sensor tester to nettleserøkter mot samme lokale instans. Flere fysiske enheter forutsetter lokal nettverkstilgang. | Issue #4 | Brief, PRD §1 og FR-10, arkitektur AD-1 og ny AD-11, `epics.md` NFR-1 |
| B-22 | Fasittesten sammenligner automatisk ID, spørsmål, svar, kilde og rekkefølge for alle 20 spørsmål mot lagret quiz. | Issue #3 | PRD FR-9, `epics.md` S4 |

I tillegg er disse rettet etter Codex-funn, uten nytt vedtak:

- S2-testen for stokking bruker nå en fast fixture, en deterministisk generator og en forhåndsberegnet forventet permutasjon. Den forbyr ikke lenger lovlige utfall som tilfeldigvis er gruppert (`epics.md`, B-09).
- PRD §9 viste feilaktig til B-14 for normalisering av koden. Normaliseringen er nå merket som implementeringsvalg i AD-7.
- PR-beskrivelsen er oppdatert med gjeldende beslutningsstatus.

Berørte dokumenter er oppdatert i PR #2: PRD (FR-5, FR-10, §8 og §9), arkitektur (AD-3 og AD-4), `epics.md` (S1, S2 og rekkefølgen) og brief (merknaden om B-08).

## Avviste eller korrigerte KI-forslag

- **B-09 (13.12.2026):** Claude Code foreslo å gruppere quizen per kategori. Mads valgte i stedet å stokke alle 20 spørsmålene etter trekningen og lagre den rekkefølgen.
- **Codex-kontroll av `c180910` (13.12.2026):** Codex fant at Claude Code hadde markert en antakelse som godkjent (PRD §9), viste til feil beslutning (B-14), skrevet en stokketest som kunne feile på lovlige utfall, lagt inn ambisjoner som så ut som krav («under ett minutt», deling av lenke), formulert datakontrakten strengere enn kilden, og spesifisert fasittesten og nettverksformuleringen uklart. Alt er rettet etter B-17–B-22. Funn fra Codex og korrigeringer fra Mads føres her.

## S1 – Spørsmålsbank, database og import (påbegynt 13.12.2026)

### Implementeringsvalg fra Claude Code innenfor godkjent arkitektur

Valgene under endrer ikke datakontrakten, K01–K10 eller arkitekturen. De presiserer det kontrakten ikke sier noe om. Mads avgjorde S1-04 til S1-06 13.12.2026.

| ID | Valg | Begrunnelse | Status |
| --- | --- | --- | --- |
| S1-01 | Express 5.3.0 og Prettier 3.10.2 låses med eksakte versjoner i `package.json` og `package-lock.json`. Ingen andre avhengigheter. | AD-1 og stack-tabellen i arkitekturen. Eksakte versjoner gir lik installasjon for sensor med `npm ci`. | Innenfor AD-1 |
| S1-02 | `npm start` stopper med en tydelig melding og feilkode hvis `data/questions.json` mangler eller er ugyldig. Den starter ikke med tom bank. | En app uten spørsmål kan ikke oppfylle K02–K08, og AD-10 forbyr at `npm start` faller tilbake på testdata. | Innenfor AD-2 og AD-10 |
| S1-03 | Datatesten mot `data/questions.json` (`tests/data.test.js`) ble hoppet over med synlig begrunnelse så lenge filen manglet. Etter at banken ble lagt inn (`84716c0`), kjører testen alltid og feiler hvis filen mangler (`b6205db`). | `npm test` skulle bestå under utviklingen med fixture (B-05), samtidig som kravet i FR-2 og K02 sto i koden. Nå kan en slettet bank ikke skjules bak en hoppet test. | Innenfor B-05 og FR-2 |
| S1-04 | Tekstfeltene trimmes før lagring. `id` må også være en ikke-tom streng. | FR-1 krever ikke-tomme felt «etter trimming». Uten trimming ville «Geografi» og «Geografi » bli to kategorier. | **Godkjent av Mads** 13.12.2026 |
| S1-05 | Ved duplikatkontroll fjernes både tegnsetting og symboler (Unicode-klassene P og S, for eksempel `?`, `«»` og `+`). | FR-1 sier «fjernet tegnsetting» uten å definere den. Strengere normalisering fanger flere duplikater. Faglig kontroll av nærduplikater skjer uansett i P1. | **Godkjent av Mads med justering** 13.12.2026: meningsbærende symboler skal bevares, for eksempel `+` i C++. Normaliseringen skal være konservativ. Se gjennomføringen under. |
| S1-06 | En tom array avvises. | En tom bank kan aldri gi en quiz. Kontrakten sier ikke noe om dette. | **Godkjent av Mads** 13.12.2026 |
| S1-07 | Prettier kjøres bare på `src/`, `tests/` og `public/`. | Godkjente BMAD-dokumenter og `data/questions.json` skal ikke endres av formatering (banken skal ligge ordrett). | Innenfor CLAUDE.md |
| S1-08 | Oppstartstesten kjører `node src/server.js` som egen prosess med `PORT=0`, slik `npm start` gjør. | Tester hele oppstarten, inkludert loggen med dekningsmatrisen og feilkode ved ugyldig bank, uten ekstra testbibliotek (B-13). | Innenfor B-13 |

### S1-05 etter Mads' justering: konservativ normalisering

Normaliseringen av spørsmålsteksten før duplikatkontrollen (FR-1) gjør dette:

1. Små bokstaver.
2. Fjerner bare setningstegnsetting: `. , ; : ! ? ¡ ¿ …`, anførselstegn (`" ' « » “ ” „ ‘ ’`) og parenteser (`( ) [ ] { }`).
3. Et slikt tegn fjernes ikke hvis det står mellom to bokstaver eller sifre. Da er det en del av ordet eller tallet, som i `3.5`, `U.S.A` og `Don't`.
4. Slår sammen mellomrom og trimmer.

Alle andre tegn bevares, blant annet `+`, `#`, `-`, `/`, `%`, `&`, `*`, `=` og valutategn. Dermed er «Hvem laget C++?», «Hvem laget C#?» og «Hvem laget C?» tre ulike spørsmål, og det samme gjelder «2+2» og «22» og «3.5» og «35». Tegnsetting rundt ord, som i «Hva heter hovedstaden (i Norge)?», gir fortsatt treff mot samme spørsmål uten tegnsetting.

Konsekvens: Den automatiske kontrollen fanger færre duplikater enn i Claude Codes opprinnelige forslag. Det er i tråd med Mads' krav om konservativ normalisering. En falsk avvisning ville dessuten stoppe hele importen. Faglig kontroll av nærduplikater skjer i P1 (FR-1, «Utenfor»). Testene står i `tests/validate.test.js` («konservativ normalisering (S1-05)»).

### Retting fra Mads' arbeidsordre

- `epics.md` viste til «AD-1 til AD-10». Arkitekturen har AD-1 til AD-11 etter B-21. Rettet.

### Godkjent spørsmålsbank fra P1 (13.12.2026)

| ID | Beslutning | Grunnlag |
| --- | --- | --- |
| S1-09 | Mads godkjente P1-banken og valgte filen «questions final.json» som `data/questions.json`. | Notion hadde ingen godkjent JSON-blokk, og to ulike filer lå lokalt. Claude Code stoppet og meldte avviket i stedet for å velge selv (CLAUDE.md). |
| S1-10 | Forutsetning fra Mads: forskjellene fra den eldre «questions.json» skulle bare være tre kildejusteringer og omformuleringen av Hellemyrsfolket, og ID-er, kategorier og vanskelighetsgrader skulle være uendret. | Claude Code sammenlignet filene felt for felt per ID. Resultat: nøyaktig fire feltendringer, ellers identisk (se `docs/testresultater.md`). Kontrollen besto, og filen ble lagt inn byte for byte (`84716c0`). |

### K01-korrigering (13.12.2026)

| ID | Beslutning | Grunnlag |
| --- | --- | --- |
| S1-11 | Mads godkjente de ti nødvendige korrigeringene (GEO-01, HIS-01, HIS-02, MUS-01, MUS-02, SPO-01, SPO-02, LIT-01, LIT-02, LIT-03) og den valgfrie presiseringen HIS-03. ID-er, fasiter, kategorier og vanskelighetsgrader beholdes, og ingen andre innholdsendringer gjøres. | Samlet K01-sluttrapport fra P1 ([p1-kontroll/00-samlet-sluttrapport.md](p1-kontroll/00-samlet-sluttrapport.md)). Gjennomført i `da4c957`. |
| S1-12 | Lenken til det private Google-regnearket med originalbanken er sladdet i de arkiverte rapportene. Fane- og radreferansene er beholdt. | Valg av Claude Code etter regelen i CLAUDE.md om sensitiv informasjon. Regnearket er Mads' private dokument. **Til bekreftelse hos Mads.** Lenken kan settes inn igjen hvis han ønsker det. |

### Korrigerte KI-forslag i S1

- **S1-05 (13.12.2026):** Claude Code foreslo å fjerne både tegnsetting og symboler ved duplikatkontroll. Mads godkjente med justering: meningsbærende symboler som `+` i C++ skal bevares, og normaliseringen skal være konservativ. Rettet i S1.
- **Codex-kontroll av `5562b03` (13.12.2026):** Codex fant at Claude Codes `coverage` mistet gyldige kategorinavn som `__proto__` (issue #6), og at serveren kastet `TypeError` når porten ikke kunne åpnes. Mads ba om retting. Begge er rettet med regresjonstester (`837a727`, `fda72d5`). K01, faglig del, er fortsatt åpent kontrollpunkt for Mads.

## S2 – Opprett quiz, 13.12.2026

Branch `s2-quizmotor` fra `4b8b5ae`. Valgene under er gjort av Claude Code innenfor AD-4 til AD-7 og FR-4 og FR-5. De endrer ikke K01–K10, PRD-en eller arkitekturen. S2-04, S2-08 og S2-09 gikk ut over det dokumentene sa, og ble godkjent av Mads 13.12.2026. Ingen funksjonsendringer fulgte av godkjenningen.

| ID | Valg | Begrunnelse | Status |
| --- | --- | --- | --- |
| S2-01 | Tilfeldighet injiseres som `rng(max)` med samme kontrakt som `crypto.randomInt(max)`, altså et heltall i [0, max). Stokkingen er Fisher–Yates (Durstenfeld). Før trekningen sorteres hver kategori etter `id`, slik at samme generator alltid gir samme quiz. | AD-4 krever injisert tilfeldighet og en deterministisk stokketest (B-09). | Innenfor AD-4 |
| S2-02 | Fem spørsmål trekkes per kategori ved å stokke kategoriens spørsmål og ta de fem første. Deretter stokkes alle 20 én gang. | Gir lik sannsynlighet for alle utvalg og følger B-09. | Innenfor AD-4 og B-09 |
| S2-03 | Streng validering på serveren: `difficulty` må være JSON-heltallet 1, 2 eller 3 (`"2"` avvises, som i datakontrakten). `mixed` må være nøyaktig `true`, og `mixed` sammen med `categories` avvises. | AD-5: serveren avgjør alt. Tvetydige forespørsler avvises i stedet for å tolkes. | Innenfor AD-5 |
| S2-04 | Feilsvar utover 400 og 404 i API-tabellen: ugyldig JSON gir 400 `INVALID_JSON`, ingen ledig kode etter 10 forsøk gir **503** `CODE_UNAVAILABLE` («Klarte ikke å lage en ledig kode. Prøv igjen.»), uventet feil gir 500 `SERVER_ERROR`, og ukjent `/api`-adresse gir 404. Alle bruker feilformatet fra arkitekturen. | FR-5 krever at opprettelsen «feiler kontrollert». En kodekollisjon er ikke brukerens feil, så 400 passer ikke. | **Godkjent av Mads** 13.12.2026. API-tabellen og feilformatet i arkitekturen er oppdatert, og meldingen står i EXPERIENCE.md. |
| S2-05 | `src/database.js` importerer `generateCode`, `CODE_PATTERN` og `QUESTIONS_PER_QUIZ` fra `src/quiz.js`. `saveQuiz` avviser en kode med feil format og en liste som ikke har 20 unike ID-er før noe lagres. | `quiz.js` er en ren modul uten HTTP og database, som `validate.js`, som `database.js` allerede bruker. Avhengigheten peker ikke oppover. Diagrammet i arkitekturen viser ikke pilen D → Q. | Innenfor laginndelingen. Til orientering. |
| S2-06 | `loadQuiz(db, code)` er lagt inn nå. Den leser lagret `position` og stokker aldri. | Akseptansetestene i S2 krever at lagret rekkefølge kontrolleres og at gjentatte oppslag gir samme rekkefølge. S3 bruker funksjonen i `GET /api/quizzes/:code`. Endepunktet er ikke laget. | Innenfor S2 |
| S2-07 | Meldingen ved ukjent kategori gjentar ikke brukerens input («En av kategoriene finnes ikke i spørsmålsbanken.»). Ved ikke-valgbar kategori vises navnet, fordi det kommer fra banken. | Konvensjonen om ingen logging av brukerinput, og ingen ekko av vilkårlig tekst. | Innenfor konvensjonene |
| S2-08 | Midlertidig startvisning (`#/`) med bare «Lag quiz». Kodefeltet og hele forsiden kommer i S3. Visning 3 har ikke «Start quiz» ennå, fordi oppslag (S3) og spiller (S4) ikke finnes. Den har «Til forsiden» i stedet. Nivå og kategorier vises bare rett etter opprettelsen og ikke etter ny innlasting, fordi oppslaget kommer i S3. | Storyen avgrenser S2 til visning 2 og 3. En «Start quiz» som ikke virker, ville vært en falsk funksjon. | **Godkjent av Mads** 13.12.2026 som midlertidig avvik. Oppfølging: forsiden i S3, «Start quiz» og visning av valg etter ny innlasting i S4. Står i EXPERIENCE.md og under S3 og S4 i `epics.md`. |
| S2-09 | «Opprett quiz» er markert med `aria-disabled` til fire kategorier er valgt (DESIGN.md). Trykkes knappen før det, vises «Velg fire kategorier først.». Teksten står ikke i EXPERIENCE.md. | Knappen kan fortsatt nås med Tab, og brukeren får vite hvorfor ingenting skjer. | **Godkjent av Mads** 13.12.2026. Teksten står i EXPERIENCE.md. |
| S2-10 | `express.json` med grense på 10 kB, bare for `/api`. | En gyldig forespørsel er under 1 kB. Grensen hindrer unødvendig store forespørsler. | Innenfor AD-1 (ingen ny avhengighet) |

Ingen nye avhengigheter. Ingen endring i `src/schema.sql`.

### Korrigerte KI-forslag i S2

- Claude Code skrev først en forventet verdi for `pickMixed` i testen uten å regne den ut (`C E A F`). Den uavhengige Python-referansen og en håndsporing ga `F C E A`. Testen ble rettet før commit. Feilen viser hvorfor forventede permutasjoner må regnes ut utenfor koden som testes.
- **Issue #8 (Codex, kontroll av `71abbc3`):** Claude Codes `submit` i `public/app.js` hentet nivåetiketten fra skjemaets gjeldende valg etter at svaret kom, i stedet for fra nivået serveren returnerte. Mads ba om retting. Etiketten utledes nå fra serverens `difficulty` i `public/quiz-client.js`, med deterministisk regresjonstest (`772a20a`).
- En test brukte koden `QUIZ23`, som inneholder bokstaven I. `saveQuiz` avviste den riktig med 500, og testen ble rettet til `QWXZ23`.

## S3 – Del og åpne quiz, 13.12.2026

Branch `s3-deling` fra `df12d36`. Valgene under er gjort av Claude Code innenfor AD-4, AD-8 og FR-6/FR-7. De endrer ikke K01–K10 eller PRD-en. S3-04 gikk ut over det dokumentene sier, og ble godkjent av Mads 13.12.2026. Dokumentasjonsoppdateringene i S3 (EXPERIENCE.md og README) er også godkjent.

| ID | Valg | Begrunnelse | Status |
| --- | --- | --- | --- |
| S3-01 | `GET /api/quizzes/:code` trimmer og gjør om til store bokstaver før validering. Tom kode gir 400 `EMPTY_CODE`, feil format gir 400 `INVALID_CODE`, ukjent kode gir 404 `UNKNOWN_CODE`. Meldingene er ordrett fra EXPERIENCE.md og gjentar ikke det brukeren skrev. Svaret er `{ code, difficulty, questions }` som i API-tabellen. `code` er den normaliserte koden. | AD-5 og FR-7: serveren validerer selv. API-tabellen nevner bare 400 og 404 uten koder, så kodene er innenfor tabellen og samme feilformat som S2-04. | Innenfor arkitekturen |
| S3-02 | Normalisering og meldinger finnes både i `src/quiz.js` og `public/quiz-client.js`. En test sjekker at de gir samme resultat for 13 ulike inndata. | Klienten leveres fra `public/` og kan ikke importere fra `src/`. Duplikatet er lite, og testen hindrer at de glir fra hverandre. Ingen ny avhengighet eller byggesteg. | Innenfor AD-1 |
| S3-03 | Fremdrift lagres som tallet 1–20 under `pubquiz:<kode>` (AD-8). Ugyldig verdi eller utilgjengelig `sessionStorage` gir spørsmål 1, og quizen virker uten lagring. Posisjonen ligger også i adressen (`#/quiz/ABC234/7`). | AD-8 oppgir nøkkelen, men ikke verdiformatet. Adressen gjør at tilbakeknappen virker (EXPERIENCE.md). | Innenfor AD-8 |
| S3-04 | **Minimal spørsmålsvisning** (`#/quiz/ABC234`) med spørsmålstekst, kategori, «Forrige» og «Neste». Ingen svar, fasit, piltaster eller endelig stil, og ingen «Neste» på spørsmål 20. Kodevisningen (visning 3) er uendret og har fortsatt «Til forsiden». | K05 krever at deltaker A kan gå til spørsmål 5 mens B blir stående, og «gyldig kode åpner quizen» (K06) krever noe å åpne. Uten en slik visning kan verken fremdriften eller K06 testes manuelt. Epics plasserer visning 4 i S4, så dette er en forhåndsleveranse. S4 erstatter visningen. | **Godkjent av Mads** 13.12.2026. Den midlertidige spørsmålsvisningen ferdigstilles i S4. |
| S3-05 | S3-delen av S2-08 er lukket: `#/` er nå visning 1 med «Lag quiz» og kodefelt (`label`, `aria-invalid`, `role="alert"`). Etter en feil settes fokus på feltet og teksten markeres. Oppslaget gjøres før navigering, så feil vises på forsiden og ikke på en tom spørsmålsvisning. En adresse med ugyldig kodeformat (for eksempel `#/quiz/ABC`) viser forsiden uten melding, fordi `route()` ikke slår opp koder med feil format. En adresse med gyldig format og ukjent kode sendes til forsiden med meldingen «Vi fant ingen quiz med denne koden.» (presisert etter Codex-kontrollen av `89f5876`). | EXPERIENCE.md, flyt 1 og avsnittet om S2-08. S4-delen (Start quiz og nivå/kategorier etter innlasting) er ikke gjort. | Følger EXPERIENCE.md |

Ingen nye avhengigheter. Ingen endring i `src/schema.sql`.

### Korrigerte KI-forslag i S3

- **Issue #10 (Codex, kontroll av `89f5876`):** Claude Codes `showQuestion` tegnet skjermen og lagret fremdrift når et oppslag kom, uten å sjekke om adressen hadde endret seg. Et sent svar for `ABC234` kunne derfor vise spørsmål fra `ABC234` på adressen `#/quiz/XYZ789/1`, og «Neste» pekte til gammel quiz. Mads ba om retting. Hver navigasjon får nå et nummer (`createNavigation`), og `resolveQuestion` i `public/quiz-client.js` gir `null` uten å lagre fremdrift hvis navigasjonen er utdatert. Samme sjekk gjelder oppslaget på forsiden og `/api/options` og opprettelsen i oppsettet, slik at ingen utdatert respons kan endre visning eller adresse. Ingen øvrige funksjonsendringer.
- **Issue #10, etterkontroll av `34d4787` (Codex):** Rettingen var ufullstendig. `createNavigation` ble oppdatert først i `route()`, altså etter at `hashchange` var behandlet. Mellom at `location.hash` ble endret og at hendelsen kjørte, var et utdatert svar fortsatt «gjeldende», og kunne vise quizen, lagre fremdrift og sette adressen med `history.replaceState`. Mads ba om retting. `createNavigation` tar nå en funksjon for gjeldende adresse. En operasjon er gjeldende bare hvis ingen nyere navigasjon er startet **og** adressen er den samme som da den startet. `public/app.js` sender inn `() => location.hash || "#/"`, som `route()` bruker. Alle flyter med `await` kontrolleres: spørsmålsvisning (suksess og feil), kodefelt på forsiden (suksess og feil), `/api/options` og opprettelse i oppsettet (suksess og feil). Claude Codes første test dekket bare hjelpefunksjonene og ikke tiden før `hashchange`. Det er rettet med tester mot de faktiske modulene.

## S4 – Quizspiller og fasit (K07, K08)

| ID | Valg | Begrunnelse | Status |
| --- | --- | --- | --- |
| S4-01 | Visning 4 (`#/quiz/ABC234/7`) og 5 (`#/fasit/ABC234`) er ferdigstilt etter EXPERIENCE.md og DESIGN.md. Spilleren har kategori, «Spørsmål x av 20», fremdriftslinje (gull på mørkegrønn, `aria-hidden`, fremdriften står også som tekst), «Forrige» og «Neste». På spørsmål 20 er «Neste» byttet med «Se fasit». Fasiten er en nummerert liste med spørsmål, svar og kilde i lagret rekkefølge. Kilden er en lenke med domenet som tekst (uten `www.`), `target="_blank"` og `rel="noopener noreferrer"`, med skjult tekst «(åpnes i ny fane)». Bare `http` og `https` blir lenker. Visning 3 har «Start quiz», og nivå og kategorier hentes fra `GET /api/quizzes/:code` og `/api/options`, slik at de også vises etter ny innlasting. Lukker de midlertidige avvikene S2-08 og S3-04. | Følger godkjent UX og story S4. Kategoriene utledes fra spørsmålene i quizen, så API og database er uendret. Feiler oppslaget, vises koden og «Start quiz» uten oppsummering. | Implementert. Følger godkjente krav. |
| S4-02 | «Forrige» på spørsmål 1 er `aria-disabled="true"` uten handling, og kan nås med Tab (som «Opprett quiz» i S2-09). | Samme mønster som i oppsettet, og forklaringen er at knappen står på første spørsmål. DESIGN.md beskriver deaktivert knapp slik. | Implementert. |
| S4-03 | Piltastene venstre og høyre fungerer bare i spilleren, og ikke i felt, med modifikatortaster eller på grensene. Fokus flyttes til spørsmålsteksten (`tabindex="-1"`) ved bytte av spørsmål. Fremdriften annonseres i et fast `aria-live="polite"`-element utenfor `#app` (`#announce` i `index.html`), fordi `#app` byttes ut ved hvert spørsmål. | EXPERIENCE.md, flyt 4. Et live-element inne i `#app` ville blitt byttet ut og ikke lest opp. | Implementert. |
| S4-04 | Beskyttelsen mot utdaterte svar (issue #10) er brukt også i fasit og i oppsummeringen på visning 3: `isCurrent()` sjekkes etter hvert oppslag, og tastelytteren er slått av utenfor spilleren (`player = null` i `route()`). | Bevarer S3. Uten dette kunne et sent svar tegne fasit eller oppsummering over en annen visning. | Implementert. Testet. |
| S4-05 | Testhjelperen for simulert DOM er flyttet fra `tests/klientflyt.test.js` til `tests/dom.js` og delt med `tests/spiller.test.js`. Originalene av globalene hentes én gang, slik at flere klienter i samme test (to faner) ikke etterlater en simulert `fetch`. | Fant feilen under S4: to klienter i én test gav en hengende test. Ingen endring i testenes innhold. | Implementert. |
| S4-06 | Kontrasten er en automatisk test (`tests/tilgjengelighet.test.js`) som regner WCAG 2.1-forholdet fra fargene i DESIGN.md og sjekker at `styles.css` bruker de samme verdiene. Gull brukes bare i fremdriftsfyll og valgt-markering. **Fargene og gullregelen er erstattet av det godkjente designet, se S4-08 og S4-13.** Selve ideen (test av beregnet kontrast mot DESIGN.md) er beholdt. | K07 krever at kontrasten måles. Testen hindrer at dokument og kode driver fra hverandre. | Implementert. |

Ingen nye avhengigheter. Ingen endring i API, `src/` eller `src/schema.sql`. Ingen endring i godkjente krav. **Ikke gjort:** README med skjermbilde (FR-10, K09), se testresultater og åpne punkter.

### Etter Codex' kontroll av `313d80e` (issue #12)

| ID | Valg | Begrunnelse | Status |
| --- | --- | --- | --- |
| S4-07 | Hver fasitrad har et skjult `data-id` med spørsmålets interne ID. Ingenting nytt vises for brukeren. Fasittesten sammenligner rendrerte rader eksakt mot egen SQL, med mutasjonstester (se `docs/testresultater.md`). | Issue #12: ID-en må kunne kontrolleres per posisjon i det som faktisk rendres, uten å eksponere den. Mads (arbeidsordren): «Intern ID trenger ikke vises til brukeren.» | Implementert etter arbeidsordre fra Mads. |

### Ferdigstilling av S4: godkjent femvisningsdesign (13.12.2026)

Arbeidsordre fra Mads (via prosjektleder): implementer det låste designet i eksisterende frontend. Ingen endring i krav (K01–K10), API, datamodell, arkitektur eller avhengigheter.

| ID | Valg | Begrunnelse | Status |
| --- | --- | --- | --- |
| S4-08 | Designet fra interaktiv prototype er implementert: ravgul `#F4BB55`, svart `#171717`, koksgrå `#292522`, kremhvit `#FFF5E3`, dempet `#A49A8C`. Felles ravgult toppfelt med svart logo (to snakkebobler, skillelinje, ordmerke), felles bunntekst, lokal SVG, systemfonter, kategoriikoner. Ingen grønnfarge. Dette **erstatter** den tidligere grønn/krem/gull-paletten og regelen «ingen bilder» i DESIGN.md. | Mads godkjente prototypen 13.12 (Notion 04, «Endelig designvedtak for S4»). Designet er låst. | **Besluttet av Mads.** Implementert. |
| S4-09 | Pubfoto: Mads leverte originalfilen («Pub photo.webp», 265 kB) senere 13.12, og den er lagt inn uendret som `public/img/pub.webp`. Den vises som bakgrunn på forsidens `.hero` (`--hero-image`), er dekor (`aria-hidden`) og brukes ikke andre steder. Bildet er KI-generert av ChatGPT, bruk godkjent av produkteier (opplyst av Mads). Varm lysflate ligger bak som reserve. | Arbeidsordren: bare originalfilen fra produkteier. Ingen ekstern ressurs. | **Besluttet av Mads.** Implementert. Asset-avhengigheten er lukket. |
| S4-10 | Tekster etter designet: forside «Lag en quiz», «eller», «Har du en kode?» og «Bli med på quiz» (var «Åpne quiz»). Oppsett: «Lag quiz» (var «Opprett quiz») og «Godt og blandet». Kode: «Quizen er klar!», «Kopier koden». Claude Code valgte selv overskriften «Sett opp quiz» på oppsett (designet navngir den ikke, og «Lag quiz» står på knappen) og rekkefølgen primær over sekundær i oppsettet (før var «Godt og blandet» først). | Notion 04 oppgir tekstene. De to siste er ikke spesifisert i designet. | Mads kan endre de to siste. Ingen kravendring. |
| S4-11 | Nivå- og kategorikort bruker de vanlige valgfeltene (radio og avkrysning) lagt usynlig (`opacity: 0`) over hele kortet. Valgt-markering (ramme, hake, ravgul flate) og fokusring tegnes på kortet med `:has(input:checked)` og `:has(input:focus-visible)`. Kategorier har i tillegg klassen `selected` fra koden. | Bevarer semantiske skjemaelementer, tastatur og skjermleser, og gir hele kortet som trykkflate. **Begrensning:** nivåvalgets markering bruker bare `:has()`, som alle nåværende nettlesere støtter, men ikke eldre. | Implementert. |
| S4-12 | Ny fil `public/icons.js` med kategoriikonene, bygd med `createElementNS`, aldri `innerHTML`. Ukjent kategori får et reserveikon. Ikonene er `aria-hidden`, og navnet står alltid som tekst. `tests/dom.js` fikk `createElementNS`, og `tests/fasit.test.js` kopierer `icons.js` til den midlertidige mappen for kodemutasjonene. | Enklest mulig, ingen avhengighet. Sjekkene i fasittesten er uendret. | Implementert. |
| S4-13 | Kontrasttesten er oppdatert til den endelige paletten og de faktiske kombinasjonene (se `docs/testresultater.md`). To farger er Claude Codes valg innenfor «kontrollert kontrast»: feilfarge `#FF9A8F` (8,8:1 mot svart) og `border-strong` `#857462` (4,0:1 mot svart, 3,4:1 mot koksgrå) til grenser på felt og valg. Den foreslåtte rammen `#665747` gir bare 2,6:1 og 2,2:1 og er **ikke** brukt til viktige grenser. `#494037` brukes bare til dekorative kortkanter og fremdriftsspor. | Notion 04: viktige grenser og fokus må ha tilstrekkelig kontrast, og feiltekst må ha kontrollert kontrast. | Implementert. |
| S4-14 | Ved ca. 180 px bredde (200 % zoom på 360 px) krymper toppfeltet, og nivå og kategorier legges i én kolonne (`@media (max-width: 260px)`). Kildelenkene i fasit har minst 44 px trykkflate. | Funnet ved måling i Edge (headless) og rettet. Før rettingen rant ordmerket ut av toppfeltet og nivåknappene ble 39 px brede. | Implementert og målt på nytt. |

**Regresjoner bevart:** Issue #12 (eksakt fasittsammenligning mot SQLite per posisjon, 80 data-, 19 nabo- og 1 omvendt-mutasjon, 9 kodemutasjoner) er uendret, og `data-id`, `value` og rekkefølgen på radens tre avsnitt er beholdt. Regresjonssjekkene for kildelenkenes `target`/`rel` og tilbake-/forsidelenkene som falt bort i #12-rettingen er gjeninnført i `tests/design.test.js`, og er mutasjonskontrollert (`target` endret til `_self` og `rel` uten `noreferrer` gir feil).

**Foreslått, ikke utført (krever Mads):** `_bmad-output/planning-artifacts/inputs/godkjent-plan-v2-2026-12-13.md` (linje 99) siterer den gamle designrammen («enkel mørkegrønn/kremhvit/gull … ingen bilder eller animasjoner»). Designvedtaket 13.12 erstatter den. Dokumentet er et godkjent plangrunnlag og er ikke endret. PRD, arkitektur og epics er uendret og står ikke i strid med designet.

### Etter Codex' kontroll av `d60e45b` (issue #13 og kontrastdekning)

| ID | Valg | Begrunnelse | Status |
| --- | --- | --- | --- |
| S4-15 | `icon()` i `public/icons.js` slår bare opp egne nøkler (`Object.hasOwn`). Alle kategorinavn uten definert ikon, også arvede navn som `__proto__`, `constructor` og `toString`, gir reserveikonet. Hake- og reserveikonet ligger nå adskilt fra kategoritabellen, og hake-ikonet hentes med egen funksjon `checkIcon()`, slik at et kategorinavn som «check» eller «fallback» ikke gir dem. Ingen endring i utseende eller i andre visninger. | Issue #13 (K07, regresjon): oppslag i et vanlig objekt traff prototypen og ga `TypeError: spec.d is not iterable`, som kunne stoppe oppsettet eller et spørsmål. Kategorinavn er fri tekst etter datakontrakten. | Rettet etter arbeidsordre fra Mads. |
| S4-16 | Ny `tests/kontrast.test.js` med hjelper `tests/css-farger.js`: CSS-en leses, og for hvert av 52 par (tekst, kanter, fokus, markering, logo) hentes fargen komponenten **faktisk** setter (`color`, `background`, `border`, `outline`, `fill`, `stroke`, `box-shadow`) og kontrasten regnes av den. En dekningstest feiler for enhver ny fargedeklarasjon som verken står i tabellen, er en dekorativ kortkant (`--border`) eller er unntatt med begrunnelse. 20 mutasjonstester bytter én deklarasjon om gangen og må oppdages. Den eldre `tilgjengelighet.test.js` er beholdt uendret. | Codex: de gamle testene regnet forhåndsvalgte par og fanget ikke at `.answer { color }` ble endret til kortfargen (39/39 bestod). | Implementert. |

Begrensning (S4-16): CSS-leseren er ikke en full kaskade (ingen spesifisitet; siste regel som nevner velgeren vinner) og kjenner ikke til farger satt andre steder enn i `styles.css`. Pubfotoet er unntatt, siden ingen tekst ligger over det. Ekte rendret kontrast er ikke målt.

Kompatibilitet (Codex' merknad): README oppgir nå minimumsversjonene for `:has()` (Chrome/Edge 105, Safari 15.4, Firefox 121). Ingen fallback er lagt inn, fordi designet er låst og ordren ikke ba om det. README presiserer også at kildelenker er minst 44 px mens øvrige trykkflater er minst 48 px.

## Leveranseklargjøring, 15.12.2026

| ID | Beslutning | Begrunnelse | Besluttet av |
| --- | --- | --- | --- |
| L-01 | Issue #14 (K07, manuelle S4-prøver på slutt-SHA) holdes åpent som dokumentert kontrollbegrensning. Produkteier gjentar ikke samtlige akseptansetester på slutt-SHA | Produkteier har gjennomført gjentatte manuelle kontroller underveis. Repoet låses i dag. Manglende bevis rekonstrueres ikke | Mads (arbeidsordre og godkjenning 15.12.2026) |
| L-02 | Manglende KI-eksporter og historiske testbevis dokumenteres som begrensninger og rekonstrueres ikke | Autentisitet. Se `docs/leveranse-sluttstatus.md` | Mads (arbeidsordre 15.12.2026) |
| L-03 | Rå Claude-transkripsjoner arkiveres ikke i repoet. Eksisterende autentisk dokumentasjon beholdes, og begrensningen beskrives | Personvern og tredjepartsinformasjon: transkripsjonene inneholder private e-postadresser, lenker til private dokumenter, tredjepartsinformasjon fra Notion og lokale filstier. Se `docs/ki-okter/README.md` | Mads (godkjent 15.12.2026, etter forslag fra Claude Code) |
| L-04 | Statuslinjen i `epics.md` oppdateres til å gjenspeile gjennomført utvikling og merge (S1–S4, PR #5, #7, #9, #11). Ellers uendret | `epics.md` sto som «draft» og «Ingen story er startet» etter at alle stories var merget. Ingen krav, stories eller akseptansetester er endret | Mads (godkjent 15.12.2026, etter forslag fra Claude Code) |
| L-05 | S1-12 godkjent: sladdingen av lenken til det private regnearket i de arkiverte K01-rapportene beholdes | Regnearket er Mads' private dokument. Valget var tidligere «til bekreftelse hos Mads» (S1-12) | Mads (godkjent 15.12.2026) |
| L-06 | S4-10 godkjent: overskriften «Sett opp quiz» og rekkefølgen primær over sekundær i oppsettet beholdes. Den opprinnelige designrammen i `godkjent-plan-v2-2026-12-13.md` (linje 99) beholdes uendret som historisk dokumentasjon, erstattet av de senere designvedtakene (S4-01–S4-14) | Planen er et godkjent plangrunnlag. Designvedtaket 13.12.2026 erstatter den gamle rammen. Ingen kravendring | Mads (godkjent 15.12.2026) |
