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
