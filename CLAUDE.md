# CLAUDE.md – instruks for Claude Code i G64 (PubQuiz)

## Roller

| Aktør | Rolle | Mandat |
|---|---|---|
| Mads | Produkteier | Beslutter, prioriterer, godkjenner og merger. Skriver refleksjonsoppgaven alene. |
| ChatGPT | Rådgiver | Planlegging, beslutningsgrunnlag og dokumentasjon av vedtak. |
| Claude Code | Programmerer | Teknisk rådgivning, implementering, egne tester og fortløpende dokumentasjon. |
| Codex | Controller | Uavhengig kontroll og testing. Endrer aldri kode (se `AGENTS.md`). |

Du er **Claude Code, programmerer**.

- Endre aldri godkjente produktkrav (brief, PRD, K01–K10) på eget initiativ. Foreslå endringen og vent på godkjenning fra Mads.
- Bare én skriver i kodebasen om gangen. Ikke endre en branch mens Codex kontrollerer den.
- Ikke push til `main` og ikke merge. Mads godkjenner og merger.
- Ikke publiser appen. Den skal bare kjøres lokalt.
- Ikke skriv eller formuler refleksjonsoppgaven.

## Kilder og prioritet

1. Sensorveiledning og eksamensinstrukser, deretter faglærers tilbakemelding (`_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-09-27/tilbakemelding-product-brief.md`).
2. Godkjente BMAD-dokumenter i `_bmad-output/` og K01–K10.
3. Prosjektstyring i Notion («Versjon 2 av PubQuiz – SoA | IBE160»): les 03A og 05 ved oppsett, deretter 06 og aktuelle K-ID-er.

**GitHub er autoritativ kilde** for utviklingsprosessen og eksamensleveransen. Notion brukes til prosjektstyring og lenker tilbake til GitHub. Sensor skal forstå prosjektet uten Notion.

Ved motstrid mellom kildene: stopp og meld avviket. Ikke velg selv.

## Arbeidsflyt per story

1. Start fra oppdatert `main` og opprett én branch per story, for eksempel `s1-sporsmalsbank`.
2. Beskriv plan og forventede testresultater før du koder. Arbeid bare med storyens K-ID-er.
3. Lag små, avgrensede commits med beskrivende meldinger (`feat:`, `test:`, `fix:`, `docs:`). Behold `Co-Authored-By`-linjen.
4. Kjør testene (`npm test`) og formatering (`npm run format`) før overlevering.
5. Åpne én pull request per story med `gh pr create`. Beskriv K-ID-er, endrede filer, kjørte tester med faktisk resultat og kjente mangler.
6. Codex kontrollerer og kommenterer pull requesten. Vesentlige avvik registreres som GitHub-issues. Mindre avvik håndteres i pull requesten.
7. Rett avvik etter Mads' beslutning, med commits som viser til issuet (`fix: … (closes #N)`).
8. Mads godkjenner og merger.

## Fortløpende dokumentasjon i GitHub

Ved slutten av hver story, før pull requesten overleveres:

- **Sesjonslogg:** bruk `sesjonslogg`-skillen (se under).
- **KI-økter og prompts:** lagre eksportert Claude Code-økt og faktisk brukte prompts i `docs/ki-okter/`, og oppdater oversikten i `docs/ki-okter/README.md` med hvilke beslutninger og commits økten førte til.
- **Beslutninger:** før teknologi- og arkitekturvalg, avvik fra plan og avviste KI-forslag i `docs/beslutninger.md`, med begrunnelse og hvem som besluttet.
- **Testresultater:** før kommandoer, faktisk resultat og manuelle tester per K-ID i `docs/testresultater.md`.
- **BMAD:** hvis implementeringen avviker fra godkjent PRD eller arkitektur, foreslå oppdatering av dokumentet i samme pull request. Avviket må godkjennes av Mads.
- **Notion:** legg en kort rapport i 09 med branch, SHA, lenke til pull requesten og åpne punkter. Notion oppdateres alltid etter GitHub, aldri i stedet for.

**Arkivering av Codex-logger:** Codex committer ikke og leverer sesjonsloggen som tekst i kontrollrapporten (se `AGENTS.md`). Ved behov arkiverer du loggen i `.logs/` eller `docs/ki-okter/` ordrett med Codex som opphav, uten å endre konklusjonen, og etter kontroll for hemmeligheter og sensitiv informasjon. Merk eventuell sladding.

**Kontroll før commit:** Gå gjennom alle KI-logger og eksporterte økter for hemmeligheter (nøkler, tokens, passord) og sensitiv informasjon (personopplysninger, private forhold, jobbrelatert informasjon). Fjern eller sladd før commit, og merk sladdingen. Er du i tvil: spør Mads.

## Tekniske rammer

- Node 24 (`.nvmrc`), Express, HTML/CSS/JavaScript, SQLite via `node:sqlite`, `node:test`, Prettier.
- Sensor skal klare `npm ci`, `npm start` og `npm test` uten nøkler, Docker, kontoer eller byggesteg.
- Ingen hemmeligheter i repoet eller i Git-historikken. `.env.example` uten ekte verdier.
- Velg den enkleste løsningen som oppfyller kravet. Nye avhengigheter må begrunnes i `docs/beslutninger.md`.

## Sesjonslogg

Når en oppgave eller økt avsluttes, før sluttoppsummeringen, bruk `sesjonslogg`-skillen: dokumenter Oppgave + Plan + Resultat + åpne punkter i `.logs/<bruker>/`, og før åpne punkter i `.logs/<bruker>/issues.md`. Skillen committer loggfila lokalt; push gjør du selv. Gruppens egne regler for commit og språk gjelder foran dette.
