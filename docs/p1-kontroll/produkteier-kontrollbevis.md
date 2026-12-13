# Produkteierens lokale kontroll av S1 (13.12.2026)

Etter Codex' etterkontroll av `418b2a6` kjørte Mads S1 lokalt i en egen katalog, `~/projects/pubquiz-s1-kontroll`. Bakgrunnen var at Codex' sandbox ikke tillot lokal lytting, slik at servertestene og HTTP-oppstarten ikke kunne reproduseres der.

Dokumentet skiller mellom tre ting: det som er beskrevet i Notion, det Claude Code selv kunne kontrollere i katalogen, og det som ikke er arkivert.

## 1. Beskrivelse i Notion (ordrett)

Fra Notion-siden «01 • Fremdrift og beslutninger før koding», punktet om S1, slik det sto da Claude Code leste siden 13.12.2026 (versjon 2026-12-13T18:20). Siden vedlikeholdes av ChatGPT som rådgiver.

> S1 (teknisk kontroll gjennomført, faglig K01 gjenstår): PR #5, kontrollgrunnlag SHA 418b2a6. Codex bekrefter issue #6 rettet og 86/90 tester; fire servertester og HTTP-oppstart ikke reprodusert i sandkassen. Produkteier har supplert med lokal kontroll i pubquiz-s1-kontroll: skjermbilder viser to kjøringer med 90/90 bestått, 12 suiter, 0 feilet/hoppet over, import av 120 spørsmål, dekning 7–7–6 i alle seks kategorier, oppstart på port 3000 og fungerende forside. SHA ikke synlig i skjermbildene. Gjenstår arkivering av kontrollbevis, faglig K01-godkjenning, eventuelle datakorrigeringer med ny test og merge. S2 ikke startet.

**SHA ikke synlig i skjermbildene.** Skjermbildene viser altså testresultater og oppstart, men ikke hvilken commit som ble kjørt. Dette dokumentet knytter ikke skjermbildene til noen SHA.

## 2. Det Claude Code kunne kontrollere i katalogen

Claude Code leste katalogen uten å endre noe, 13.12.2026 etter klokka 19.

| Kontroll | Observert |
| --- | --- |
| `git rev-parse HEAD` | `418b2a6f422f4ee46bf82f10d6fdfc2a2a0f5930` (detached HEAD, commit datert 2026-12-13 18:33:58 +01:00) |
| Siste endring av `.git/HEAD` | 2026-12-13 18:44:33 +01:00 |
| sha256 for `data/questions.json` | `7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f` |
| `var/pubquiz.db`, sist endret | 2026-12-13 18:44:47 +01:00 |
| Innhold i `var/pubquiz.db` (kun lesing) | 120 spørsmål, 6 kategorier, 0 quizer |

**Hva dette viser:** Da Claude Code leste katalogen, sto den på `418b2a6` med den ukorrigerte banken. Databasen der var opprettet etter at `418b2a6` ble sjekket ut, og den inneholder alle 120 spørsmålene.

**Hva dette ikke viser:** at skjermbildene ble tatt av akkurat denne tilstanden. Katalogen kan ha vært på en annen commit da skjermbildene ble tatt. Observasjonene er tidspunktet for lesingen og bekrefter ikke skjermbildene.

## 3. Ikke arkivert

Skjermbildene finnes ikke i noen mappe Claude Code har tilgang til: Nedlastinger, Bilder, Skrivebord, OneDrive og kontrollkatalogen ble søkt gjennom. De er derfor ikke arkivert i Git. Hvis de skal arkiveres, kan Mads legge dem i `docs/p1-kontroll/bevis/`. Claude Code kontrollerer dem da for sensitiv informasjon før commit.

## Tilsvarende kontroll av Claude Code

Claude Code kjørte selv en ren klon med HTTP-oppstart av `fda72d5` og av korrigert bank. Resultatene står i [testresultater.md](../testresultater.md).
