# Datakontrakt for spørsmålsbanken

Mads godkjente og låste denne kontrakten 13.12.2026. Den er hentet ordrett fra Notion-planen (06 • BMAD og programmering, se [plangrunnlaget](../_bmad-output/planning-artifacts/inputs/godkjent-plan-v2-2026-12-13.md)). Endringer krever godkjenning fra Mads.

## Fil og format

- Én UTF-8-kodet JSON-fil, `data/questions.json`, med en array på toppnivå.
- Hvert spørsmål er et objekt med de seks feltene nedenfor. Alle er obligatoriske. Ekstra felt avviser ikke filen, men de ignoreres ved import og lagres ikke (presisert av Mads etter Codex-kontrollen, B-18).

```json
[
  {
    "id": "Q001",
    "category": "Geografi",
    "difficulty": 1,
    "question": "Hva heter hovedstaden i Australia?",
    "answer": "Canberra",
    "source_url": "https://snl.no/Canberra"
  }
]
```

Eksempelet viser bare formatet. Det er ikke godkjent produksjonsdata.

| Felt | Type | Regel |
| --- | --- | --- |
| `id` | streng | Unik, for eksempel `Q001`–`Q120` ved 120 spørsmål |
| `category` | streng | Ikke tom. Kategoriene avledes fra datasettet og hardkodes ikke i appen. |
| `difficulty` | heltall | 1 = lett, 2 = middels, 3 = vanskelig |
| `question` | streng | Ikke tom |
| `answer` | streng | Ikke tom |
| `source_url` | streng | Ikke tom. Kilden skal finnes og støtte svaret. Ingen konstruerte kilder. |

## Dekning

- Minst fem godkjente spørsmål per valgbar kombinasjon av kategori og nivå.
- Minst fire valgbare kategorier per nivå.
- Målet er 120 spørsmål. Endelig størrelse fastsettes etter P1. Foretrukket er seks per kombinasjon, for eksempel 7×3×6 = 126 eller 6×3×6 = 108. Alternativet er 8×3×5 = 120. Reserven 6×3×5 = 90 krever godkjenning fra Mads.

## Leveranse fra P1

ChatGPT leverer i tillegg til filen:

- en dekningsmatrise (kategori × nivå)
- en beskrivelse av den faktiske kildekontrollen, med avvik
- en egen oversikt over spørsmål som er lagt til med KI, adskilt fra Mads' opprinnelige spørsmål

Mads godkjenner datasettet. Claude Code henter godkjent JSON ordrett fra Notion og lagrer den som `data/questions.json` i Git.

## Slik bruker appen kontrakten

Arkitekturen er beskrevet i [arkitekturdokumentet](../_bmad-output/planning-artifacts/architecture/architecture-PubQuiz-2026-12-13/architecture.md).

- Første oppstart lager SQLite-databasen lokalt fra `src/schema.sql` og importerer filen. Senere oppstarter beholder lagrede quizer.
- Importen validerer hele filen først. Én feil stopper importen, og ingenting lagres. Automatiske kontroller (K01): obligatoriske felt og typer, gyldige verdier, URL-format (`http`/`https`), unike ID-er og duplikater etter normalisering av spørsmålsteksten.
- Faglig kontroll av fasit, entydighet, kildestøtte og nærduplikater gjøres i P1 og dokumenteres der. Appen kan ikke kontrollere dette.
- Testdata ligger i `tests/fixtures/` og holdes adskilt fra produksjonsbanken.
- Kjøringen er ikke avhengig av Notion, Google Sheets eller andre eksterne tjenester.
