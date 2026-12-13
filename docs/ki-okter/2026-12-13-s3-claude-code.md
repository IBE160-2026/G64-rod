# KI-økt: S3 – Del og åpne quiz (Claude Code)

| | |
| --- | --- |
| Dato | 13.12.2026 |
| Rolle | Claude Code, programmerer |
| Verktøy og modell | Claude Code (CLI i WSL), modell Claude Sonnet 5.5 |
| Fase | S3 |
| SHA før arbeidet | `df12d36` (`main`, merge av PR #7) |
| Branch | `s3-deling` |
| K-ID | K05, K06 |

**Merknad:** Dette er en sammenfatning av økten, ikke en full eksport. Full eksport av Claude Code-økter mangler fortsatt i `docs/ki-okter/` (åpent punkt fra før S3).

## Prompter fra Mads (utdrag, ordrett)

Prompt 1 var oppstartsteksten fra Notion 00 («Du er Programmerer for PubQuiz v2 …») med arbeidsordren: «Implementer S3 – Deling av quiz (K05–K06). Oppdater main og opprett egen S3-branch. … Implementer kodeoppslag, forside med kodefelt, persistens, individuell fremdrift og feilhåndtering etter godkjent BMAD-plan. Følg opp det midlertidige UX-avviket S2-08 som tilhører S3. … Ingen nye produktkrav. Ingen historisk rapportgjennomgang eller Notion-opprydding. Ingen merge. Ikke start S4.»

Prompt 2 (etter at Claude Code hadde oppsummert forståelsen): «Implementer S3 – Deling av quiz (K05–K06). Main er godkjent på df12d36c582df63c0be6cf4fe2d3a983fd43f077. … Lukk S3-delen av S2-08. Kjør akseptansetester og full regresjonstest. Dokumenter nye beslutninger og faktiske resultater. Opprett PR og rapporter kontroll-SHA, testresultater, avvik og åpne beslutninger. Ikke les historiske rapporter eller administrer Notion. Ingen nye produktkrav. Ingen merge. Ikke start S4.»

## Hva Claude Code leste

`CLAUDE.md`, Notion 00, story S3 og S2-08 i `epics.md` og `EXPERIENCE.md`, API-tabellen og AD-8 i arkitekturen, FR-6 og FR-7 i PRD, `src/`, `public/` og testhjelperne, og `docs/beslutninger.md` og `docs/testresultater.md`. Ingen historiske rapporter og ingen andre Notion-sider.

## Resultat

- `GET /api/quizzes/:code`, kodenormalisering og feilmeldinger (`ff252a0`).
- Forside med kodefelt, minimal spørsmålsvisning og fremdrift i `sessionStorage` (`ca9fd94`).
- 15 nye tester. Totalt 162 av 162 består.
- Beslutninger S3-01 til S3-05. **S3-04 (minimal spørsmålsvisning) krever godkjenning fra Mads.**
- `EXPERIENCE.md` oppdatert: S3-delen av S2-08 er lukket (forslag til godkjenning).

## Avviste eller korrigerte KI-forslag

Ingen i denne økten så langt.
