# P1 – faglig kontroll av spørsmålsbanken (K01)

Arkiv over den faglige kontrollen av `data/questions.json` i P1. Rapportene er hentet fra Notion (side «11 • P1 – faglige kontrollrapporter og kildeavvik») og arkivert i Git av Claude Code 13.12.2026 etter arbeidsordre fra Mads.

## Innhold

| Fil | Innhold | Opphav |
| --- | --- | --- |
| [00-samlet-sluttrapport.md](00-samlet-sluttrapport.md) | Samlet K01-sluttrapport og korrigeringsgrunnlag | Prosjektlederchat (ChatGPT), sammenstilt fra de seks kategorirapportene |
| [01-geografi.md](01-geografi.md) | Geografi, Q001–Q020 | ChatGPT (dataagent) |
| [02-historie.md](02-historie.md) | Historie, Q021–Q040 | ChatGPT (dataagent) |
| [03-musikk.md](03-musikk.md) | Musikk, Q041–Q060 | ChatGPT (dataagent) |
| [04-sport.md](04-sport.md) | Sport, Q061–Q080 | ChatGPT (dataagent) |
| [05-litteratur.md](05-litteratur.md) | Litteratur, Q081–Q100 | ChatGPT (dataagent) |
| [06-filmregissorer.md](06-filmregissorer.md) | Filmregissører, Q101–Q120 | ChatGPT (dataagent) |
| [korrigering-2026-12-13.md](korrigering-2026-12-13.md) | Gammel og ny sha256 og semantisk diff for de elleve korrigeringene | Claude Code |
| [produkteier-kontrollbevis.md](produkteier-kontrollbevis.md) | Mads' lokale kontroll av S1 og hva som kan og ikke kan verifiseres | Se filen |

Den første, kortere kontrollrapporten fra P1 ligger i [../p1-kildekontroll.md](../p1-kildekontroll.md). Den er erstattet av denne fullstendige kontrollen, men beholdes uendret som historikk.

## Hvordan rapportene er overført

- Innholdet er gjengitt ordrett. Konklusjoner, tall, begrensninger og attribusjon er ikke endret.
- Notion-markup er gjort om til vanlig Markdown: `<b>` er blitt `**`, `<code>` er blitt backticks, linjeskift er beholdt, datoer er skrevet som tekst, og henvisninger til andre rapporter er gjort om til lenker til filene i denne mappen. Notions escaping av `_` i lenketekst er fjernet.
- **Sladding:** Lenken til det private Google-regnearket med originalbanken er erstattet med `[lenke til privat regneark sladdet]` i alle rapportene. Regnearket er Mads' private dokument, og lenken gir tilgang til mer enn det som er relevant for sensor. Fane- og radreferansene er beholdt. Ingenting annet er sladdet. Ingen hemmeligheter eller personopplysninger ble funnet ved kontrollen før commit.
- Linjenumrene i rapportene viser til tekstuttrekk fra nettverktøyet på kontrolldatoen. De er ikke permanente linjenumre på nettsidene.

## Status

Alle seks rapportene ble skrevet mot sha256 `7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f`. Det er den samme filen som lå i PR #5 før korrigeringen. De elleve korrigeringene som Mads godkjente, er gjennomført i commit `da4c957`. Ny sha256 er `120ca113936e9b0101f3405216535f28c268082ca59ee354ad0925f6233cdd95`.

K01 er fortsatt åpen til Codex har etterkontrollert og Mads har gitt endelig godkjenning. Begrensningene står i den samlede sluttrapporten: underliggende Wikipedia-referanser er ikke revidert, vanskelighetsgraden er ikke testet empirisk, og opphavet til Q098–Q100 er støttet av et avgrenset søk, men genereringshistorikken er ikke verifisert.
