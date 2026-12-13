# KI-økt: S2 – Opprett quiz (Claude Code)

| | |
| --- | --- |
| Dato | 13.12.2026 |
| Rolle | Claude Code, programmerer |
| Verktøy og modell | Claude Code (CLI i WSL), modell Claude Opus 5.5 |
| Fase | S2 |
| SHA før arbeidet | `4b8b5ae` (`main`, merge av PR #5) |
| Branch | `s2-quizmotor` |
| K-ID | K03, K04, K10 |

## Prompt fra Mads (ordrett)

> **Arbeidsordre: S2 – Quizmotor (K03–K04)**
>
> P0, P1, P2 og S1 er godkjent og avsluttet. PR #5 er merget. Main: `4b8b5ae50dc86ec6d9293c06cd9e530de0388bec`.
>
> Oppdater main og opprett en egen branch for S2.
>
> Les CLAUDE.md, aktiv S2-story og relevante godkjente krav og arkitekturdokumenter. Ikke les historiske K01-rapporter.
>
> Implementer S2 etter låst BMAD-plan:
> - Quizoppsett med kategori- og nivåvalg.
> - Godt og blandet.
> - Quizmotor med randomisering og 20 unike spørsmål.
> - Atomisk lagring og unik tilgangskode på seks tegn.
> - Akseptansetester for K03–K04 og regresjonstester.
>
> Følg eksisterende arkitektur, designkrav og rapporteringssystem. Stopp ved beslutninger som krever produkteierens godkjenning.
>
> Dokumenter faktisk arbeid og testresultater. Opprett PR og rapporter kort i Notion 09.
>
> Ingen nye produktkrav. Ingen merge. Ikke start S3.

Prompt 2 (avgjørelser, ordrett):

> Produkteier har godkjent S2-04, S2-08 og S2-09.
>
> - Registrer godkjenningene i beslutningsloggen.
> - Oppdater API-tabellen i arkitekturdokumentet.
> - Oppdater UX-dokumentasjonen med ny feilmelding.
> - Behold S2-08 som midlertidig avvik med eksplisitt oppfølging i S3/S4.
>
> Ingen ytterligere funksjonsendringer.
>
> Commit og push til PR #7. Oppdater Notion 09 med ny kontroll-SHA.
>
> Ingen merge eller oppstart av S3. Ikke gjenta tidligere kontrollarbeid.

Etter prompt 2 oppdaterte Claude Code bare dokumentasjonen: `docs/beslutninger.md` (godkjent status), API-tabellen og feilformatet i arkitekturen, tilstandene og avsnittet om midlertidig avvik i `EXPERIENCE.md`, oppfølgingen under S3 og S4 i `epics.md` og `.memlog.md` i begge BMAD-mappene. Ingen kode ble endret, og testene ble ikke kjørt på nytt.

Prompt 3 (korrigering, ordrett):

> **Korrigering av issue #8 – S2**
>
> Les:
> https://github.com/IBE160-2026/G64-rod/issues/8
>
> Kontrollgrunnlag: 71abbc3c38c4ea92257663dfa5368107aaa38c14.
>
> Korriger nivåinformasjonen i kodevisningen slik at den utledes fra serverens returnerte difficulty, ikke brukerens gjeldende valg etter at forespørselen er sendt.
>
> Legg til en deterministisk regresjonstest som simulerer nivåendring mens POST-forespørselen venter.
>
> Kjør full testsuite og formatkontroll.
>
> Oppdater også den utdaterte PR-beskrivelsen slik at S2-04, S2-08 og S2-09 fremgår som godkjent.
>
> Dokumenter korrigeringen, commit og push til eksisterende PR #7. Rapporter ny SHA og testresultat i Notion 09.
>
> Ingen øvrige funksjonsendringer. Ingen merge. Ikke start S3. Ikke gjenta tidligere dokumentasjonsarbeid.

Etter prompt 3 flyttet Claude Code utledningen av nivåetiketten til den rene modulen `public/quiz-client.js`, slik at den kan testes uten DOM. Claude Code la til `tests/klient.test.js` og rettet `public/app.js` (`772a20a`). `npm test` ga 147/147. PR-beskrivelsen ble oppdatert.

## Hva Claude Code leste

`CLAUDE.md`, story S2 i `epics.md`, arkitekturen (AD-4 til AD-7, API og konvensjoner), PRD FR-4 og FR-5, `EXPERIENCE.md` og `DESIGN.md`, eksisterende `src/` og `tests/`, `docs/beslutninger.md` og Notion 06 og 09. Historiske K01-rapporter ble ikke lest.

## Plan oppgitt før koding

1. `src/quiz.js`: `shuffle` (Fisher–Yates med injisert `rng(max)`), `pickMixed`, `buildQuiz`, validering av valg og `generateCode`.
2. `src/database.js`: `saveQuiz` med `BEGIN IMMEDIATE`, opptil 10 kodeforsøk ved kollisjon og ROLLBACK, og `loadQuiz` for lagret rekkefølge.
3. `src/server.js`: `GET /api/options` og `POST /api/quizzes`.
4. `public/`: visning 2 (Oppsett) og 3 (Tilgangskode) med enkel stil.

Forventet: alle akseptansetestene for S2 består, og de 90 testene fra S1 består uendret.

## Hva Claude Code gjorde

- Kontrollerte at `node:sqlite` gir `errcode` 2067 ved brudd på UNIQUE, og at transaksjonen fortsetter etter feilen. Det gjør nye kodeforsøk mulige inne i samme transaksjon.
- Implementerte quizmotoren, lagringen, API-et og de to visningene.
- Regnet ut forventede permutasjoner med en egen Python-implementasjon av Fisher–Yates i en midlertidig mappe utenfor repoet, og sporet små tilfeller for hånd i testkommentarene.
- Skrev 54 nye tester. `npm test`: 144 av 144 bestått.
- Røyktestet API-et med `curl` mot fixturen og mot den godkjente banken. Miljøet har ingen nettleser, så visning 2 og 3 er ikke prøvd i nettleser.

## Feil underveis (rettet før commit)

- Forventet verdi for `pickMixed` ble først skrevet uten utregning (`C E A F`). Python-referansen og håndsporing ga `F C E A`.
- Testkoden `QUIZ23` inneholdt I. `saveQuiz` avviste den riktig, og testen ble rettet.
- Duplikattesten for `saveQuiz` bygde listen feil. Den ble forenklet.

## Commits

| SHA | Melding |
| --- | --- |
| `401a661` | feat: quizmotor med Fisher–Yates, Godt og blandet, kodegenerering og validering av valg (S2, K03, K04) |
| `b94265b` | feat: atomisk lagring med kodekollisjon og API for opprettelse (S2, K03, K04) |
| `29d77a9` | feat: visning for oppsett og tilgangskode med enkel stil (S2, K03, K04) |

Dokumentasjonen og sesjonsloggen ligger i egne commits etter disse.

## Beslutninger og forslag

S2-01 til S2-10 i [docs/beslutninger.md](../beslutninger.md#s2--opprett-quiz-13122026). S2-04 (503 ved ingen ledig kode), S2-08 (midlertidig avvik fra skissen) og S2-09 (ny knappetekst) ble lagt fram for Mads og godkjent i prompt 2.

## Mangler

- Full eksport av Claude Code-økten er ikke lagt inn. Denne filen inneholder den ordrette arbeidsordren og en oppsummering av økten skrevet av Claude Code.
- Manuell test av visning 2 og 3 i nettleser er ikke kjørt.

Kontroll før commit: ingen nøkler, tokens, passord eller personopplysninger i filen.
