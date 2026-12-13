# PubQuiz – planlegging av versjon 2

> **Historisk notat – erstattet 13.12.2026.** Notatet ble skrevet før P0 og beskriver ikke lenger gjeldende krav. Det beholdes uendret nedenfor som dokumentasjon av hvordan planen utviklet seg.
>
> **Gjeldende dokumenter:**
>
> - Krav og omfang: [revidert brief for v2](../_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-12-13/brief.md) og [PRD for v2](../_bmad-output/planning-artifacts/prds/prd-PubQuiz-2026-12-13/prd.md).
> - Suksesskriterier: K01–K10 slik Mads godkjente dem 13.12.2026, gjengitt ordrett i [plangrunnlaget](../_bmad-output/planning-artifacts/inputs/godkjent-plan-v2-2026-12-13.md).
> - Roller, kontroll og rapportering: [`CLAUDE.md`](../CLAUDE.md) og [`AGENTS.md`](../AGENTS.md).
>
> **Hva som er endret siden notatet:**
>
> - **All betaling utgår, også simulert kjøp.** Notatet nevner simulert kjøp i punkt 1 og i K03–K04. Faglærer foreslo dette 06.10 som en forenkling av ekte betaling. I den låste planen 13.12 vedtok Mads at all betaling utgår. Et kjøpssteg uten betaling gir ingen funksjon som kan testes mot K01–K10, og det gir en ekstra skjerm og tilstand. Tiden brukes heller på kvalitet i kjerneflyten. Se tabellen over fjernede funksjoner i den reviderte briefen.
> - **K03–K04 gjelder nå:** K03 Gyldige valg (nøyaktig fire ulike kategorier og ett gyldig nivå, «Godt og blandet» og randomisering). K04 Quizgenerering (20 unike spørsmål, fem per kategori på valgt nivå, lagret rekkefølge og unik seks tegns kode uten 0/O/1/I). Notatets K01–K02 og K05–K10 er presisert tilsvarende i 02.
> - **Begreper:** «tema» heter nå «kategori», og kategoriene avledes fra spørsmålsbanken.
> - **Rapportering:** Claude Code rapporterer med PR og en kort status i Notion 09. Codex rapporterer kontrollen som PR-kommentar, vesentlige avvik som GitHub-issues og en kort lenke i Notion 10. Codex leverer sesjonslogg som tekst og committer ikke. Claude Code arkiverer loggen ved behov. GitHub er autoritativ kilde, og Notion oppdateres etter GitHub.
> - **Faser:** P1 er spørsmålsbanken (ChatGPT, parallelt). P2 er BMAD-revisjonen. Implementeringen skjer deretter i fire stories (S1–S4), med én PR per story.

---

13. desember 2026 · G64 · IBE160

Dette er et prosessnotat utarbeidet med ChatGPT etter Mads sine beslutninger. Notatet beskriver planlegging før P0. Ingen implementering eller testresultater rapporteres her.

## Fra produktvisjon til semesterleveranse

Den opprinnelige [produktbriefen](../_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-09-27/brief.md) beholdes i historikken. Den første planen i Notion er arkivert som «Versjon 1 av PubQuiz». Versjon 2 er en revisjon av planen. Den gjelder første lokale appversjon.

[Faglærers tilbakemelding 6. oktober](../_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-09-27/tilbakemelding-product-brief.md) førte til tre endringer.

1. Én mobilflyt med forhåndskontrollerte spørsmål, tema og nivå, simulert kjøp, delt kode, individuell navigasjon og fasit med kilder. Publisering, ekte betaling, generering av spørsmål med KI, pubrunder, kart, PDF og e-post utsettes.
2. Testbare forslag i stedet for generelle mål om kundetilfredshet. Endelig omfang avgjøres etter kontroll av datasett og eksamenskrav.
3. Sensor skal kunne kjøre appen lokalt etter README uten private nøkler, betalte tjenester eller Notion.

## Planlagte kontroller

| ID | Hva skal kontrolleres? |
| --- | --- |
| K01–02 | Unike ID-er, kilder, datakvalitet og minst fem spørsmål per valgbare kombinasjon. Avvis utilstrekkelig dekning. |
| K03–04 | Fire ulike temaer, ett nivå, simulert kjøp og 20 unike spørsmål med fem fra hvert tema. |
| K05–06 | Samme kode gir identisk rekkefølge i to nettlesere med uavhengig navigasjon. Ugyldig kode gir nytt forsøk. |
| K07–08 | Ett spørsmål om gangen på 360 px bredde og fasit med riktige kilder i samme rekkefølge. |
| K09–10 | Kjøring fra ren kopi og spor fra krav gjennom story og kode til testresultat. |

## Arbeidsdeling og KI-bruk

Mads tar beslutningene. Mads og ChatGPT forvalter planen i Notion. ChatGPT gir råd, lager utkast til arbeidsordre og sammenfatter rapporter. Codex har tidligere vært brukt i forarbeidet. Videre skal Claude Code programmere og Codex prøves som uavhengig kontrollør uten å redigere koden. Mads vurderer funnene og skriver egen refleksjon.

Notion brukes til avgrenset kontekst per oppgave, promptmaler, akseptansekriterier og beslutningslogg. Claude Code rapporterer forslag og leveranser i 09 med CL-ID. Codex rapporterer kritikk og etterkontroll i 10 med CX-ID. Mads og ChatGPT drøfter rapportene og fører beslutninger i 04. Den som dokumenterer arbeidet, oppdaterer relevante Git-filer og fører commit-ID tilbake i Notion.

## Videre arbeid

- P0–P1: Kontroller eksamensvilkår, utviklingsmiljø, kilder og rett til deling av testdata. Mads avgrenser omfanget.
- P2: Revider briefen før PRD, UX, arkitektur, epics og stories.
- P3–P4: Implementer og test én story om gangen. Kontroller hele flyten i to nettlesere.
- P5–P6: Kontroller ren kopi, rett og etterprøv avvik, bekreft innlevert versjon og separat refleksjon.

## Hva skal følge hver faktisk økt i Git?

Før dato, rolle og verktøy, oppgave, brukt prompt eller vesentlig instruks, relevante krav og rapport-ID, alternativer, Mads sitt valg og begrunnelse. Ta med avviste forslag når de påvirket arbeidet. Oppgi testet versjon, kommando eller steg, forventet og faktisk resultat, avvik, retting og etterkontroll. Merk det som ikke er testet. Behold repoets sesjonslogg og lenk til dokumentasjon i Git. Utelat hemmeligheter og uvedkommende personopplysninger.
