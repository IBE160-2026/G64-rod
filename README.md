# G64 — Gilfoyle's Son of Anton

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon, PubQuiz v2, og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Medlemmer

- Mads Joachim Rød

## PubQuiz v2

En lokal quizapp der en vennegjeng lager en quiz med 20 kontrollerte spørsmål, deler den med en kode og ser fasit med kilder. Appen kjører lokalt og krever verken konto, nøkler, Docker, internett eller eksterne tjenester.

Spørsmålsbanken har 120 faglig kontrollerte spørsmål i seks kategorier (Filmregissører, Geografi, Historie, Litteratur, Musikk og Sport) på tre nivåer. Den faglige kontrollen har dokumenterte begrensninger, se [docs/leveranse-sluttstatus.md](docs/leveranse-sluttstatus.md).

### Slik bruker du appen

1. **Forside.** Velg «Lag en quiz», eller skriv inn en kode du har fått og velg «Bli med på quiz».
2. **Oppsett.** Velg nivå (Lett, Middels eller Vanskelig) og fire av de seks kategoriene, og velg «Lag quiz». «Godt og blandet» lager en quiz på valgt nivå uten at du velger kategorier. Quizen får 20 spørsmål: fem fra hver av fire kategorier, i tilfeldig rekkefølge. Rekkefølgen lagres, så samme kode gir alltid samme quiz.
3. **Quizkode.** Du får en kode på seks tegn. «Kopier koden» legger den på utklippstavlen, og «Start quiz» åpner spørsmål 1.
4. **Spiller.** Ett spørsmål om gangen med «Forrige» og «Neste». Piltastene venstre og høyre gjør det samme. Fremdriften er din egen: den lagres i nettleserfanen, så en annen deltaker med samme kode har sin egen fremdrift. På spørsmål 20 blir «Neste» til «Se fasit».
5. **Fasit.** Alle 20 spørsmål med svar og en lenke til kilden, i lagret rekkefølge. Kildene åpnes i ny fane.

**Deling.** Quizen deles med koden. Den som får koden, skriver den inn på forsiden og får de samme 20 spørsmålene i samme rekkefølge. Koden hører til databasen på maskinen der appen kjører, så den virker bare mot samme instans (se «Flere enheter»).

### Skjermbilder

Bildene er tatt av den kjørende appen (`npm start`, `http://localhost:3000`) med den godkjente spørsmålsbanken. Hvordan de ble tatt, står i [docs/skjermbilder/README.md](docs/skjermbilder/README.md).

**1 Forside**

![Forsiden med pubfoto, «Lag en quiz» og kodefelt](docs/skjermbilder/1-forside.png)

**2 Oppsett**

![Oppsett med tre nivåvalg og seks kategorikort](docs/skjermbilder/2-oppsett.png)

**3 Quizkode**

![Quizkoden med kopiknapp, nivå, kategorier og «Start quiz»](docs/skjermbilder/3-quizkode.png)

**4 Quizspiller**

![Spørsmål 1 av 20 med fremdriftslinje, kategori, Forrige og Neste](docs/skjermbilder/4-spiller.png)

**5 Fasit** (utsnitt, øverste åtte av 20 kort)

![Fasit med nummererte kort, svar og kildelenker](docs/skjermbilder/5-fasit.png)

### Pubfoto

Forsiden bruker ett pubfoto (`public/img/pub.webp`, KI-generert av ChatGPT, bruk godkjent av produkteier). Det er lagt inn som bakgrunn på `.hero` via `--hero-image` i `public/styles.css`, vises bare på forsiden og er dekor (skjult for skjermleser). Bildet lastes fra appen selv, ikke fra nettet.

### Krav

- Node.js 24 (se `.nvmrc`). Med nvm: `nvm use`.
- npm (følger med Node).

### Oppstart

```sh
npm ci
npm start
```

Appen kjører da på <http://localhost:3000>. Ingen `.env`-fil er nødvendig. Ved første oppstart opprettes databasen `var/pubquiz.db`, og spørsmålsbanken `data/questions.json` importeres automatisk. Serverloggen viser hvor mange spørsmål som ble importert, og en dekningsmatrise (kategori × nivå) som viser hvilke kategorier som kan velges på hvert nivå.

Stopp appen med `Ctrl+C`.

### Tester

```sh
npm test
```

Testene bruker egne testdata i `tests/fixtures/` og egne midlertidige databaser. De rører ikke `var/pubquiz.db`. Datatesten (`tests/data.test.js`) leser den faktiske spørsmålsbanken `data/questions.json`, kontrollerer at den følger datakontrakten og at alle tre nivåene har minst fire valgbare kategorier, og importerer den i en midlertidig database.

Testene dekker databasen og importen, API-et, quizmotoren, valideringen og klienten. Klienten kjøres uten nettleser i en liten simulert DOM (`tests/dom.js`), og CSS-en kontrolleres statisk (kontrast, trykkflater, layout). De erstatter ikke en kontroll i ekte nettleser. Faktisk resultat står i [docs/testresultater.md](docs/testresultater.md).

Formatering: `npm run format` (Prettier). Kontroll uten å endre filer: `npm run format:check`.

### Spørsmålsbanken og ny import

Spørsmålene kommer bare fra `data/questions.json`, som følger [datakontrakten](docs/datakontrakt.md). Importen validerer hele filen først. Én feil stopper importen, ingenting lagres, og feilmeldingen viser hvilket spørsmål og hvilket felt som er feil.

Importen skjer bare når databasen er tom. Senere oppstarter leser ikke filen og endrer ingenting, slik at lagrede quizer og koder beholdes.

**Ny import:** Stopp appen, slett den lokale databasefilen (`var/pubquiz.db`) og start appen igjen. **Dette sletter også alle tidligere opprettede quizer og tilgangskoder.**

Banken er laget i P1 og godkjent av Mads. Den faglige kontrollen av alle 120 spørsmål, med korrigeringer, opphav og begrensninger, ligger i [docs/p1-kontroll/](docs/p1-kontroll/README.md). Appens egne kontroller står i [docs/testresultater.md](docs/testresultater.md). For å prøve appen med testdata i stedet for den ekte banken:

```sh
PUBQUIZ_QUESTIONS=tests/fixtures/questions-valid.json PUBQUIZ_DB=var/test.db npm start
```

### Valgfrie innstillinger

Tre miljøvariabler har standardverdier og trengs ikke (se `.env.example`). Appen leser ikke `.env`-filer, så sett dem i skallet ved behov.

| Variabel | Standard | Bruk |
| --- | --- | --- |
| `PORT` | `3000` | Port for webserveren |
| `PUBQUIZ_DB` | `var/pubquiz.db` | Lokal SQLite-database |
| `PUBQUIZ_QUESTIONS` | `data/questions.json` | Spørsmålsbanken som importeres |

### Flere enheter

Appen kjører som én lokal instans og gjør ingen kall til internett. To nettleservinduer på samme maskin (for eksempel en vanlig og en privat fane) bruker samme instans via `http://localhost:3000`. Andre enheter, som mobiler, kan bare bruke appen hvis de har lokal nettverkstilgang til maskinen som kjører den. Appen publiseres ikke.

### Tilgjengelighet og design

Designet er mørkt (svart, koksgrått, kremhvitt og ravgult), med lokal SVG og systemfonter, og laster ingenting utenfra. Det er laget for mobil først (360 px), skal virke uten vannrett rulling ved 200 % zoom, har synlig tastaturfokus og trykkflater på minst 48 px (kildelenkene i fasit minst 44 px). Nivåvalgets markering og fokusringen på valgkort bruker CSS `:has()`, som krever Chrome og Edge 105, Safari 15.4 eller Firefox 121 eller nyere. Se [DESIGN.md](_bmad-output/planning-artifacts/ux-designs/ux-PubQuiz-2026-12-13/DESIGN.md) og [EXPERIENCE.md](_bmad-output/planning-artifacts/ux-designs/ux-PubQuiz-2026-12-13/EXPERIENCE.md).

### Leserveiledning (kronologisk)

For å følge prosessen fra første idé til sluttkontroll. Alt ligger i GitHub.

1. **Versjon 1 og faglærers tilbakemelding (høst 2026).** [Product brief v1](_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-09-27/brief.md) med [addendum](_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-09-27/addendum.md), og [faglærers tilbakemelding 6.10.2026](_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-09-27/tilbakemelding-product-brief.md). Briefen var for stor og hadde ikke testbare kriterier. Notatet [docs/pubquiz-v2-prosess.md](docs/pubquiz-v2-prosess.md) er historisk.
2. **KI-roller og arbeidsregler.** [CLAUDE.md](CLAUDE.md) (Claude Code, programmerer) og [AGENTS.md](AGENTS.md) (Codex, kontrollør). Produkteier Mads beslutter og merger. Pull request #1 (`docs: definer agentroller og arbeidsflyt`).
3. **Plan med BMAD (13.12.2026, P2, PR #2).** [Godkjent plan med K01–K10](_bmad-output/planning-artifacts/inputs/godkjent-plan-v2-2026-12-13.md), [revidert brief](_bmad-output/planning-artifacts/briefs/brief-PubQuiz-2026-12-13/brief.md), [PRD](_bmad-output/planning-artifacts/prds/prd-PubQuiz-2026-12-13/prd.md), [arkitektur](_bmad-output/planning-artifacts/architecture/architecture-PubQuiz-2026-12-13/architecture.md), [DESIGN](_bmad-output/planning-artifacts/ux-designs/ux-PubQuiz-2026-12-13/DESIGN.md) og [EXPERIENCE](_bmad-output/planning-artifacts/ux-designs/ux-PubQuiz-2026-12-13/EXPERIENCE.md), og [stories i epics.md](_bmad-output/planning-artifacts/epics.md).
4. **Spørsmålsbanken (P1, S1, PR #5).** [Faglig kontroll](docs/p1-kontroll/README.md) og [datakontrakt](docs/datakontrakt.md).
5. **Implementering i fire stories med uavhengig kontroll.** S1 (PR #5), S2 quizmotor (PR #7), S3 deling (PR #9) og S4 quizspiller (PR #11). Hver PR er kontrollert av Codex, med avvik som issues (#3, #4, #6, #8, #10, #12, #13) som er rettet og lukket.
6. **Beslutninger og tester.** [docs/beslutninger.md](docs/beslutninger.md) (hvem som besluttet hva) og [docs/testresultater.md](docs/testresultater.md) (faktiske resultater per K-ID).
7. **KI-bruk og sesjonslogger.** [docs/ki-okter/](docs/ki-okter/README.md) (prompts og sammenfatninger av øktene) og [.logs/mads-joachim-rod/](.logs/mads-joachim-rod/) (sesjonslogg per økt og samlet [issues.md](.logs/mads-joachim-rod/issues.md)). Loggene følger skillen [.claude/skills/sesjonslogg/SKILL.md](.claude/skills/sesjonslogg/SKILL.md).
8. **Sluttkontroll (15.12.2026).** Codex' K10-kontroll av `main` (293/293 tester, ren klon, sikkerhetssøk), produkteiers lokale fulltest og [sluttstatus med kjente begrensninger](docs/leveranse-sluttstatus.md) (PR #15). Issue #14 er åpent som dokumentert kontrollbegrensning. Rå Claude-transkripsjoner er ikke arkivert av hensyn til personvern.

### Dokumentasjon

- Planlegging (BMAD): `_bmad-output/planning-artifacts/` (brief, PRD, UX, arkitektur og stories i `epics.md`)
- Beslutninger: [docs/beslutninger.md](docs/beslutninger.md)
- Testresultater per K-ID: [docs/testresultater.md](docs/testresultater.md)
- Sluttstatus for K01–K10, sluttkontroller og kjente begrensninger: [docs/leveranse-sluttstatus.md](docs/leveranse-sluttstatus.md)
- KI-økter og prompts: [docs/ki-okter/](docs/ki-okter/README.md)
