# KI-økt: S4 – Quizspiller og fasit (Claude Code)

| | |
| --- | --- |
| Dato | 13.12.2026 |
| Rolle | Claude Code, programmerer |
| Verktøy og modell | Claude Code (CLI i WSL), modell Claude Sonnet 5.5 |
| Fase | S4 |
| SHA før arbeidet | `56c2516` (`main`, merge av PR #9) |
| Branch | `s4-quizspiller` |
| K-ID | K07, K08 |

**Merknad:** Sammenfatning av økten, ikke full eksport (som i S3).

## Prompter fra Mads (utdrag, ordrett)

Prompt 1: oppstartsteksten («Du er programmerer i PubQuiz v2, IBE160 …»).

Prompt 2: «Arbeidsordre: S4 – Quizspiller og fasit (K07–K08) … Ett spørsmål om gangen, kategori og fremdrift. Neste/forrige, første og siste spørsmål. Fasit med alle 20 spørsmål, svar og kilde i lagret rekkefølge. «Start quiz» og gjenstående midlertidige UX-avvik. Responsivt design, mobil 360 px, tastaturnavigasjon og tilgjengelighet. Bevar individuell fremdrift og beskyttelsen mot utdaterte asynkrone responser fra S3. … Ingen nye produktkrav. Ingen omfattende historikkinnhenting eller Notion-administrasjon. Ingen merge. Ikke start sluttkontrollen.»

## Hva Claude Code leste

`CLAUDE.md`, S4 i `epics.md`, `EXPERIENCE.md` og `DESIGN.md`, `public/`, `src/server.js` (API-formatet), `loadQuiz`, testene `klientflyt` og `navigasjon`. Notion ble ikke brukt.

## Resultat

- Visning 4 og 5, «Start quiz» med oppsummering etter ny innlasting, piltaster, fokus og `#announce`, endelig stil.
- 31 nye tester. Totalt 208 av 208 består.
- Beslutninger S4-01 til S4-06. Ingen avvik fra godkjente krav.
- Feil funnet underveis: to simulerte klienter i én test etterlot en simulert `fetch` og hengte neste test (S4-05).
- Ikke gjort: nettlesertest og README med skjermbilde.

## Økt 2 – ferdigstilling med godkjent frontenddesign (13.12.2026)

| | |
| --- | --- |
| Rolle | Claude Code, programmerer |
| Verktøy og modell | Claude Code (CLI i WSL), Claude Sonnet 5.5 |
| SHA før arbeidet | `c19db06` på `s4-quizspiller` (lik remote), PR #11 |
| Merknad | Sammenfatning, ikke full eksport. Prompten er arbeidsordren fra Mads, gjengitt i utdrag |

**Prompt (utdrag, ordrett):** «Arbeidsordre – Ferdigstill S4 og godkjent frontend … Fortsett på eksisterende S4-branch og PR #11. … Designet er godkjent og låst. Ikke endre krav, arkitektur, API, datamodell eller avhengigheter. … Gjennomfør godkjent femvisningsdesign i eksisterende frontend. … Pubfoto: Produkteier opplyser at bildet er KI-generert av ChatGPT og har godkjent bruken. Bruk bare originalfilen produkteier leverer, ikke en tilfeldig erstatning. Dersom filen ikke er tilgjengelig, rapporter dette som eneste åpne asset-avhengighet og ferdigstill resten. … Bevar den verifiserte rettelsen av issue #12 … Gjeninnfør regresjonstester for kildelenkenes `target`/`rel` og eksisterende tilbake-/forsidelenker. … Ikke påstå ekte nettleserkontroll dersom miljøet ikke støtter det. … Ingen svekkelse eller fjerning av eksisterende tester for å oppnå grønn testsuite. … Stopp etter commit, push og rapportering. Ikke merge.»

**Hva Claude Code leste:** Notion 00 og 04, `CLAUDE.md`, `public/`, `tests/` (særlig `fasit.test.js`, `dom.js`, `tilgjengelighet.test.js`), DESIGN.md og EXPERIENCE.md, README og `docs/`.

**Hva KI foreslo og hva som ble forkastet eller korrigert:**
- Første mutasjonskontroll av de gjeninnførte `target`/`rel`-testene var ugyldig: testen feilet allerede av en annen grunn (ledende mellomrom i `link.text`), så «mutasjonen ble oppdaget» uten å bevise noe. Oppdaget ved å lese feilmeldingen, testen rettet, og mutasjonene kjørt på nytt.
- Fasit-mutasjonstestene feilet (10 av 14) fordi den midlertidige kopien ikke hadde `icons.js`. Rettet i testoppsettet (kopierer `icons.js`), ikke ved å endre mutasjonene eller sjekkene.
- Første skjermbildeforsøk i Edge viste innhold klippet ved høyre kant. Årsaken var at headless Edge har minimumsbredde ca. 500 px, ikke feil i appen. Bredden ble i stedet målt med iframes. Det fant to reelle feil ved 180 px, som ble rettet (S4-14).
- Den foreslåtte rammefargen `#665747` ble ikke brukt til viktige grenser fordi den ikke når 3:1 (S4-13).

**Resultat:** se `docs/beslutninger.md` (S4-08–S4-14) og `docs/testresultater.md`. 259/259 tester, formatkontroll OK, 0 av 25 nettlesermålinger med vannrett rulling. Åpent: pubfoto, manuell nettleserkontroll, README-skjermbilder.

**Tillegg (samme kveld):** Mads ga stien til pubfotoet i en ny melding («Her er bildet som skal brukes som forside bilde»). Filen ble sett gjennom (interiør, ingen tydelige personer), kopiert uendret til `public/img/pub.webp` og koblet til forsiden. S4-09 oppdatert, 260/260 tester.

