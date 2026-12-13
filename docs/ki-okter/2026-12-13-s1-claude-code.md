# KI-økt: S1 – Spørsmålsbank, database og import (Claude Code)

| | |
| --- | --- |
| Dato | 13.12.2026 |
| Rolle | Claude Code, programmerer |
| Verktøy og modell | Claude Code (CLI i WSL), modell Claude Opus 5.5 |
| Fase | S1, påbegynt med fixture (B-05) |
| SHA før arbeidet | `8d947e4` (`main`, merge av PR #2) |
| Branch | `s1-sporsmalsbank` |
| K-ID | K01 og K02 (automatisk del, med fixture), tidlig K09, K10 |

## Prompt fra Mads (ordrett)

> P2 er godkjent etter Codex sin etterkontroll og merget.
>
> Start S1 etter godkjent story i GitHub. Følg K01–K02 og tidlig K09.
>
> - Synkroniser lokal main og opprett egen S1-branch.
> - Bygg Node/Express-infrastruktur, SQLite-skjema, automatisk import, datavalidering og automatiserte tester.
> - Bruk den godkjente JSON-datakontrakten. Benytt separat testdatasett frem til den faktiske spørsmålsbanken er tilgjengelig.
> - Dokumenter lokal oppstart i README.
> - Korriger referansen til AD-1–AD-11 i epics.md.
> - Oppdater Notion med avsluttet P2 og påbegynt S1.
>
> Arbeid selvstendig innenfor godkjent arkitektur. Ikke bruk tid på å revurdere tidligere beslutninger.
>
> S1 kan ikke lukkes før den faktiske spørsmålsbanken er godkjent, importert og testet. Ikke start S2.
>
> Rapporter resultat, teststatus, eventuelle blokkeringer og nødvendige beslutninger.

Prompt 2 (avgjørelser, ordrett):

> S1-04 og S1-06 godkjennes.
>
> S1-05 godkjennes med justering: Bevar meningsbærende symboler ved duplikatkontroll, eksempelvis + i C++. Bruk konservativ normalisering og dokumenter valget.
>
> Vi gjennomfører én samlet Codex-kontroll etter at den endelige P1-banken er importert og samtlige S1-tester er kjørt.
>
> Behold eksisterende branch og PR #5. Ikke start S2.

Prompt 3 (godkjent bank, ordrett):

> P1-banken er godkjent.
>
> - Legg godkjent questions.json ordrett inn i data/questions.json.
> - Dokumenter gjennomført faglig kildekontroll og eventuelle begrensninger.
> - Kjør samtlige S1-tester.
> - Gjennomfør ren klon med npm ci, npm test og npm start.
> - Bekreft korrekt import av alle 120 spørsmål og datadekning.
> - Oppdater testresultater, beslutningslogg og PR #5.
> - Gjør PR #5 klar for Codex-kontroll dersom alle tester består.
>
> Rapporter SHA, testresultater og eventuelle avvik. Ikke start S2.

Claude Code fant ingen godkjent JSON i Notion, men to ulike filer lokalt, og stoppet med to spørsmål. Spørsmålet om filvalg viste feilaktig til «Q087», «Q096» og «Q131-området». De riktige ID-ene er Q065, Q072 og Q098, og de ble rettet i den påfølgende kontrollen. Svarene fra Mads (ordrett):

> Bruk questions final.json. Kontroller at forskjellene mellom filene er begrenset til de tre kildejusteringene og omformuleringen av Hellemyrsfolket. Bekreft at ID-er, kategorier og vanskelighetsgrader er uendret.Fortsett deretter med S1 dersom kontrollen består.

> Jeg limer den inn

(Svar på spørsmålet om hvor ChatGPTs rapport om kildekontrollen finnes.)

Prompt 4: Mads limte inn ChatGPTs kontrollrapport for P1 uten egen tekst. Rapporten ligger ordrett i [`docs/p1-kildekontroll.md`](../p1-kildekontroll.md).

Prompt 5 (etter Codex-kontrollen, ordrett):

> Rett issue #6 etter Codex sin kontroll av PR #5.
>
> - Bruk en datastruktur som håndterer alle gyldige kategorinavn uten kollisjon med innebygde JavaScript-egenskaper.
> - Legg til regresjonstester for __proto__ og tilsvarende kategorinavn.
> - Kjør alle eksisterende og nye tester.
> - Gjenta ren klon og HTTP-oppstart for å dokumentere de tre portavhengige testene som Codex ikke kunne verifisere.
> - Dokumenter kontrollmiljøets begrensning separat fra eventuelle programfeil.
> - Oppdater testresultater, sesjonslogg og PR #5.
>
> Behold K01 som åpent faglig kontrollpunkt.
>
> Rapporter ny SHA og testresultater. Stopp for avgrenset etterkontroll. Ikke start S2.

Prompt 6 (arbeidsordre for K01-korrigering, ordrett):

> **Arbeidsordre: Ferdigstilling av P1 og S1 – K01**
>
> Produkteier godkjenner de ti nødvendige korrigeringene og den valgfrie presiseringen HIS-03.
>
> Fortsett på eksisterende branch og PR #5.
>
> Les samlet korrigeringsgrunnlag i Notion:
> https://app.notion.com/p/435ec2d0e1258106a69ed222d438ae72
>
> 1. Verifiser SHA256 for faktisk `data/questions.json` mot kontrollgrunnlaget:
>    `7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f`
>
>    Stopp og rapporter dersom kontrollsummen avviker.
>
> 2. Implementer nøyaktig de elleve godkjente korrigeringene. Behold alle ID-er, fasiter, kategorier og vanskelighetsgrader. Ingen øvrige innholdsendringer.
>
> 3. Dokumenter gammel og ny SHA256 samt semantisk diff. Kontroller at ingen andre spørsmål er endret.
>
> 4. Arkiver alle seks kategorirapportene og samlet K01-sluttrapport i Git. Behold autentisk attribusjon, opphavsoversikt og dokumenterte begrensninger.
>
> 5. Arkiver produkteierens tidligere lokale kontrollbevis. Ikke tilskriv skjermbildene en SHA som ikke fremgår av beviset.
>
> 6. Gjennomfør full testkjøring, ren oppstart, importkontroll og kontroll av kategorier og vanskelighetsgrader.
>
> 7. Commit og push til eksisterende PR #5. Rapporter ny commit-SHA, testresultater, filhash, endringer, eventuelle avvik og lenker til dokumentasjon.
>
> Lagre rapporten under Notion 09 etter etablert rapporteringsstandard.
>
> Ikke merge. Ikke start S2. Avvent uavhengig etterkontroll fra Codex og produkteierens endelige godkjenning.

Mellom prompt 5 og 6 sendte Mads ved en feil en arbeidsordre ment for Codex og ba Claude Code stryke den. Claude Code utførte den ikke. Meldingen er utelatt her etter Mads' ønske.

## Hva Claude Code gjorde

1. Synkroniserte `main` (fast-forward til `8d947e4`) og opprettet `s1-sporsmalsbank`.
2. Leste S1 i `epics.md`, datakontrakten, arkitekturen (AD-1–AD-11), PRD FR-1–FR-3 og FR-10 og `docs/beslutninger.md`. Leste Notion 01 og 09 for status. P1-banken var ikke godkjent, så arbeidet ble gjort mot fixture.
3. Skrev plan og forventede testresultater før koding (gjengitt i PR-en).
4. Implementerte oppsett, skjema, validering, import, dekning og minimal server etter arkitekturen. Genererte en fixture med 75 tydelig merkede testspørsmål med et engangsskript utenfor repoet. Fixturen dekker 4, 5 og 6 spørsmål per kategori og nivå.
5. Skrev tester for alle akseptansetestene i S1 som kan kjøres uten den faktiske banken, kjørte `npm run format` og `npm test`, og kontrollerte en ren klon.
6. Skrev README, rettet AD-referansen i `epics.md` og dokumenterte implementeringsvalg (S1-01–S1-08) og testresultater.
7. Etter prompt 2: endret normaliseringen til konservativ (fjerner bare setningstegnsetting rundt ord, bevarer `+`, `#`, `-`, `/`, `%` og tegn inne i ord og tall), la til tester for C++, C#, 2+2, 3.5 med flere og førte Mads' avgjørelser i `docs/beslutninger.md`.
8. Etter prompt 3: lette etter banken i Notion (fant ingen JSON) og lokalt (fant to filer), validerte begge uten å endre repoet og stoppet for Mads' valg. Sammenlignet filene felt for felt (nøyaktig fire endringer i Q065, Q072 og Q098), la inn «questions final.json» byte for byte, gjorde datatesten obligatorisk med en ekstra importsammenligning, kjørte alle tester og ren klon med `npm ci`, `npm test` og `npm start`, og dokumenterte resultatet. Skrev ikke kildekontrollen selv.
9. Etter prompt 4: la ChatGPTs rapport ordrett i `docs/p1-kildekontroll.md` med opphav og sensitivitetskontroll, med egne merknader i en merket seksjon. Meldte at rapporten konkluderer med «delvis verifisert» faglig kildekontroll, og at oversikten over KI-tillagte spørsmål mangler. Dette er avgjørelser for Mads. Markerte PR #5 som klar for Codex-kontroll.
10. Etter prompt 5: reproduserte issue #6 og fant at også `constructor`, `toString`, `hasOwnProperty` og `valueOf` var rammet. Byttet til `Map` i `coverage` og la til 12 regresjonstester, som alle feilet på den gamle koden. Rettet også `TypeError` ved lyttefeil, som Codex nevnte under K09, med en regresjonstest. Kjørte ren klon med 90 av 90 tester, `npm start` og HTTP 200, og dokumenterte miljøbegrensningen adskilt fra programfeilene.
11. Etter prompt 6: verifiserte sha256 (lik kontrollgrunnlaget) og hentet sluttrapporten og de seks kategorirapportene fra Notion. Gjennomførte de elleve korrigeringene som eksakte verdierstatninger i råteksten (`da4c957`) og kontrollerte felt for felt at bare de 15 godkjente feltene var endret. Arkiverte rapportene ordrett med attribusjon og sladdet lenken til det private regnearket (S1-12, til bekreftelse). Kontrollerte avskriften maskinelt mot banken. Dokumenterte produkteierens kontroll uten å tilskrive skjermbildene en SHA. Skjermbildene ble ikke funnet. Kjørte ren klon med 90 av 90 tester, `npm start`, HTTP 200 og importkontroll i databasen.

## Commits

| SHA | Melding |
| --- | --- |
| `0e7afea` | feat: Node 24-oppsett med Express, Prettier og testskript (S1, K09) |
| `103df3b` | feat: skjema, validering, automatisk import og dekningsmatrise (S1, K01, K02) |
| `45980a8` | test: validering, valgbarhet, import, omstart og oppstart med fixture (S1) |
| `400d6ed` | docs: README for lokal oppstart, beslutninger og testresultater for S1, rett AD-referanse i epics |
| `c7febbd` | fix: konservativ normalisering ved duplikatkontroll, bevar meningsbærende tegn (S1-05, K01) |
| `4f1b992` | docs: Mads' avgjørelser av S1-04–S1-06 og konservativ normalisering |
| `84716c0` | feat: godkjent P1-spørsmålsbank lagt inn ordrett (S1, K01, K02) |
| `b6205db` | test: datatesten kjører alltid og sammenligner importen med banken felt for felt (S1, K01, K02) |
| `68ad019` | docs: godkjent bank, importkontroll, ren klon og dekning i README, beslutninger og testresultater (S1) |
| `fe9d6c3` | docs: ChatGPTs kontrollrapport for P1 lagt inn ordrett (S1, K01) |
| `837a727` | fix: dekningsmatrisen bruker Map, så alle gyldige kategorinavn telles (closes #6) |
| `fda72d5` | fix: forståelig feil og feilkode når porten ikke kan åpnes (S1, K09) |
| `b7d5165` | docs: testresultater etter Codex-kontroll, issue #6 og ren klon med HTTP (S1) |
| `da4c957` | fix: elleve godkjente K01-korrigeringer i spørsmålsbanken (S1, K01) |
| `11558a8` | docs: arkiver K01-kontrollrapporter, korrigeringsdiff og produkteierens kontrollbevis (S1, K01) |
| `781eb9c` | docs: K01-korrigering, ren klon og S1-11/S1-12 i testresultater, beslutninger og README (S1) |

Dokumentasjonscommiten og sesjonsloggen kommer etter disse. Se PR-en for fullstendig liste.

## Beslutninger og forslag

- Implementeringsvalg S1-01–S1-08 i `docs/beslutninger.md`. Mads godkjente S1-04 og S1-06.
- S1-05 ble korrigert av Mads: meningsbærende symboler skal bevares, og normaliseringen skal være konservativ.
- Mads godkjente de elleve K01-korrigeringene (S1-11). Sladdingen av regnearklenken (S1-12) er Claude Codes valg og er til bekreftelse.
- Mads valgte «questions final.json» som godkjent bank, med kontrollkravet i S1-10.
- Mads avgjorde at Codex kontrollerer S1 samlet etter at den endelige P1-banken er importert og alle S1-tester er kjørt.

## Mangler

- Full eksport av Claude Code-økten er ikke lagt ved. Økten er gjengitt med ordrett prompt og sammendrag av handlingene. Samme mangel gjelder P2 (åpent punkt i `.logs/`).
