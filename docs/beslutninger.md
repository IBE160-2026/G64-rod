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
