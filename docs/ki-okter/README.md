# KI-økter og prompts

Mappen inneholder faktisk brukte prompts og KI-økter, sortert etter dato. Hver økt beskriver rolle, verktøy, fase, SHA og hva økten førte til. Ingen konstruerte logger. Innholdet kontrolleres for hemmeligheter og sensitiv informasjon før commit.

| Dato | Økt | Rolle | Fase | Førte til |
| --- | --- | --- | --- | --- |
| 13.12.2026 | [P2 – BMAD-revisjon](2026-12-13-p2-bmad-claude-code.md) | Claude Code | P2 | Brief, PRD, UX, arkitektur og stories for v2, datakontrakt, beslutninger B-07–B-15, rettede agentinstrukser og historisk merking av prosessnotatet. Branch `docs/p2-bmad`. |
| 13.12.2026 | [S1 – Spørsmålsbank, database og import](2026-12-13-s1-claude-code.md) | Claude Code | S1 (fixture) | Node/Express-oppsett, skjema, validering, import, dekningsmatrise, tester, README, implementeringsvalg S1-01–S1-08. Branch `s1-sporsmalsbank`. |
| 13.12.2026 | [S2 – Opprett quiz](2026-12-13-s2-claude-code.md) | Claude Code | S2 | Quizmotor, atomisk lagring, API for oppsett og opprettelse, visning 2 og 3, 54 nye tester, implementeringsvalg S2-01–S2-10. Branch `s2-quizmotor`. |
| 13.12.2026 | [S3 – Del og åpne quiz](2026-12-13-s3-claude-code.md) | Claude Code | S3 | `GET /api/quizzes/:code`, forside med kodefelt, minimal spørsmålsvisning, fremdrift i `sessionStorage`, 15 nye tester, valg S3-01–S3-05. Branch `s3-deling`. |
| 13.12.2026 | [S4 – Quizspiller og fasit](2026-12-13-s4-claude-code.md) | Claude Code | S4 | Visning 4 og 5, «Start quiz», piltaster og fokus, kontrasttest, 31 nye tester, valg S4-01–S4-06. Branch `s4-quizspiller`. Økt 2: godkjent femvisningsdesign, kontrasttest for endelig palett, 38 nye tester (259 totalt), README og DESIGN.md/EXPERIENCE.md, valg S4-08–S4-14. Økt 3: retting av issue #13 (reserveikon for arvede kategorinavn) og kontrasttest av faktisk CSS-bruk, 33 nye tester (293), valg S4-15–S4-16. |

Tidligere økter fra før V2 er dokumentert i `.logs/` og i `.memlog.md` under `_bmad-output/`.

## Fullstendige eksporter (status 15.12.2026)

Filene over er sammenfatninger av øktene med ordrette utdrag av promptene. De er **ikke** fullstendige eksporter, og det står i hver fil. Ordlyd og fullstendighet kan derfor ikke bekreftes uavhengig. Claude Code har ikke rekonstruert manglende innhold.

**Kontroll av om autentiske økter kan arkiveres (Claude Code, 15.12.2026).** Claude Code lagrer hver økt som en rå transkripsjon (JSONL) lokalt hos Mads, utenfor repoet. Åtte transkripsjoner finnes, fra 12.12 til 15.12.2026 (ca. 19 MB til sammen), og dekker oppsettet av agentroller, P2 og S1–S4 samt dagens økt. De ble skannet automatisk uten at innholdet ble skrevet ut eller kopiert. Funn per kategori:

- Private e-postadresser (Mads' kontoer) forekommer i flere transkripsjoner, blant annet i systemkonteksten som følger hver økt.
- Lenker til Mads' private Google-regneark forekommer i to av dem.
- Resultater fra Notion-verktøyet viser sidestier utenfor PubQuiz, blant annet én som tilhører en kundesak i Mads' næringsvirksomhet (tredjepartsinformasjon).
- Absolutte filstier fra Mads' maskin (hjemmekatalog) forekommer hundrevis av ganger.
- Transkripsjonene gjengir også fullt innhold fra Notion-sider og verktøyutdata. Mye av det er prosjektrelevant, men mengden gjør manuell gjennomgang nødvendig.
- Ingen GitHub-, AWS- eller API-tokener, passord eller private nøkler ble funnet. Treffet på «Token» i dagens økt er en maskert linje fra `gh auth status`.

**Konklusjon:** Rå transkripsjoner kan **ikke** legges inn i repoet slik de er. De må først sladdes og gjennomgås av Mads (CLAUDE.md: «Er du i tvil: spør Mads»), og 19 MB tekst er ikke gjennomgått linje for linje. Claude Code har derfor ikke arkivert noen transkripsjon. Det er heller ikke laget nye «eksporter» fra minnet. **Beslutning (Mads, 15.12.2026, L-03):** rå Claude-transkripsjoner arkiveres ikke i repoet, av hensyn til personvern og tredjepartsinformasjon. Eksisterende autentisk dokumentasjon beholdes, og begrensningen er beskrevet her. Se [leveranse-sluttstatus.md](../leveranse-sluttstatus.md), avsnitt 4.3 og 6.
