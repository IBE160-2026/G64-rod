---
name: PubQuiz v2
status: draft
sources:
  - ../../prds/prd-PubQuiz-2026-12-13/prd.md
  - ../../inputs/godkjent-plan-v2-2026-12-13.md
updated: 2026-12-13
---

# PubQuiz v2 – opplevelse og skisser

Status: oppdatert til det godkjente femvisningsdesignet (Mads, 13.12.2026). Visuelle valg står i [DESIGN.md](DESIGN.md). Begrepene følger ordlisten i [PRD-en](../../prds/prd-PubQuiz-2026-12-13/prd.md#3-ordliste).

## Grunnlag

Én nettside (`public/index.html`) med fem visninger og et felles ravgult toppfelt (logo, lenke til forsiden) og bunntekst «PubQuiz · 2026». Ingen rammeverk og ingen byggesteg. Mobil er hovedflaten. På desktop er oppsett, kode, spiller og fasit en sentrert kolonne (520–600 px), mens forsiden har to kolonner (foto til venstre, handlinger til høyre). Visningen styres av adressen (`#/`, `#/lag`, `#/kode/ABC234`, `#/quiz/ABC234/7`, `#/fasit/ABC234`), slik at tilbakeknappen i nettleseren fungerer. Quizen deles med tilgangskoden. Deling av nettadressen er ikke obligatorisk funksjonalitet og testes ikke (B-20).

## Informasjonsarkitektur

| Visning | Nås fra | Formål | K-ID |
| --- | --- | --- | --- |
| 1 Forside | Åpne appen | Velge «Lag en quiz» eller skrive inn kode | K06 |
| 2 Oppsett | «Lag en quiz» | Velge nivå og fire kategorier, eller «Godt og blandet» | K03, K02 |
| 3 Tilgangskode | «Lag quiz» eller «Godt og blandet» | Vise og kopiere koden, starte quizen | K04 |
| 4 Quizspiller | «Start quiz» eller gyldig kode | Ett spørsmål om gangen | K05, K07 |
| 5 Fasit | «Se fasit» etter spørsmål 20 | Alle spørsmål, svar og kilder | K08 |

## Skisser

Skissene viser 360 px bredde og er tegnet for hånd, ikke generert fra appen. Toppfeltet (ravgult, med logo og ordmerket «PubQuiz») og bunnteksten «PubQuiz · 2026» er felles for alle visninger og er utelatt. Se [DESIGN.md](DESIGN.md) for farger og komponenter.

```text
1 FORSIDE                         2 OPPSETT
┌──────────────────────────┐      ┌──────────────────────────┐
│ ┌──────────────────────┐ │      │ ‹ Tilbake                │
│ │       pubfoto        │ │      │ Sett opp quiz            │
│ └──────────────────────┘ │      │                          │
│ En god kveld.            │      │ Nivå                     │
│ En god quiz.             │      │ [ Lett ][Middels][Vansk.]│
│ Lag en quiz og del koden │      │                          │
│ med gjengen.             │      │ Velg fire kategorier 2/4 │
│ [    Lag en quiz      ]  │      │ [✓Geografi ][✓Historie ] │
│          eller           │      │ [ Musikk   ][ Sport    ] │
│ Har du en kode?          │      │ [ Litteratur][ Film…   ] │
│ ┌──────────────────────┐ │      │                          │
│ │ ABC234               │ │      │ [      Lag quiz       ]  │
│ └──────────────────────┘ │      │ [  Godt og blandet    ]  │
│ ! Vi fant ingen quiz med │      └──────────────────────────┘
│   denne koden.           │      Kort med ikon og navn. Valgt:
│ [  Bli med på quiz    ]  │      ravgul ramme og hake.
└──────────────────────────┘
3 TILGANGSKODE                    4 QUIZSPILLER
┌──────────────────────────┐      ┌──────────────────────────┐
│           (✓)            │      │ Spørsmål 7 av 20         │
│      Quizen er klar!     │      │ ━━━━━━━━━━───────────    │
│ Del koden med gjengen:   │      │ ┌──────────────────────┐ │
│ ┌──────────────────────┐ │      │ │ ⌛ HISTORIE          │ │
│ │     A B C 2 3 4      │ │      │ │ Hvilket år ble       │ │
│ │ [  Kopier koden   ]  │ │      │ │ Norges grunnlov      │ │
│ │ Kopiert.             │ │      │ │ vedtatt?             │ │
│ └──────────────────────┘ │      │ └──────────────────────┘ │
│ Middels · Geografi,      │      │ [ Forrige ]  [  Neste  ] │
│ Historie, Sport, Musikk  │      │ [    Til forsiden     ]  │
│ [     Start quiz      ]  │      └──────────────────────────┘
│ [    Til forsiden     ]  │      På spørsmål 20: «Neste» blir
└──────────────────────────┘      «Se fasit». På 1: «Forrige»
                                  er deaktivert.
5 FASIT
┌──────────────────────────┐
│ Fasit · ABC234           │
│ ┌──────────────────────┐ │
│ │ ① Hva heter hoved-   │ │
│ │   staden i Australia?│ │
│ │   Svar: Canberra     │ │
│ │   Kilde: snl.no      │ │
│ └──────────────────────┘ │
│ ② … (20 kort)            │
│ [ Tilbake til spørsmål ] │
│ [   Til forsiden      ]  │
└──────────────────────────┘
```

Kategorinavnene og spørsmålet i skissene er bare eksempler. Kategoriene hentes fra spørsmålsbanken, og hver har et enkelt ikon (globus, timeglass, note, ball, bok, klappetavle). Pubfotoet brukes bare på forsiden.

## Flyt og regler

1. **Forside.** «Lag en quiz» går til oppsett. «Bli med på quiz» åpner quizen med koden. Kodefeltet valideres i nettleseren før oppslag og på serveren etterpå (K06). Etter en feil får feltet fokus igjen, med teksten markert.
2. **Oppsett.** Nivået velges først. Lett er forhåndsvalgt hvis det er brukbart. Kategorilisten oppdateres for valgt nivå. Kategorier som ikke er valgbare, vises deaktivert med «(for få)», så brukeren forstår hvorfor. Telleren viser 0–4. Ved fire valgte deaktiveres resten til ett valg fjernes. «Lag quiz» er aktiv først ved fire valgte. Før det er knappen markert med `aria-disabled`, men den kan nås med Tab. Trykkes den, vises «Velg fire kategorier først.» (S2-09). «Godt og blandet» (sekundærknapp, under «Lag quiz») oppretter quizen direkte på valgt nivå. Bytter brukeren nivå, beholdes valg som fortsatt er gyldige.
3. **Tilgangskode.** «Kopier koden» bruker utklippstavlen og bekrefter med «Kopiert.». Feiler kopieringen, markeres koden slik at den kan kopieres manuelt.
4. **Quizspiller.** Fremdriften lagres i `sessionStorage` per kode. En ny fane starter derfor på spørsmål 1, uten at andre deltakere påvirkes (K05). Piltastene venstre og høyre fungerer som «Forrige» og «Neste» når fokus ikke står i et felt. Når spørsmålet byttes, flyttes fokus til spørsmålsteksten, og skjermlesere leser fremdriften (`aria-live="polite"`).
5. **Fasit.** Fasiten er en nummerert liste i lagret rekkefølge. Kilden vises som lenke med domenet som tekst og åpnes i ny fane. «Tilbake til spørsmål» går til spørsmål 20.

## Tilstander

| Tilstand | Visning | Tekst |
| --- | --- | --- |
| Tom kode | Forside | «Skriv inn koden du har fått.» |
| Feil format | Forside | «Koden har seks tegn, bokstaver og tall.» |
| Ukjent kode | Forside | «Vi fant ingen quiz med denne koden.» |
| Server svarer ikke | Alle | «Får ikke kontakt med PubQuiz. Sjekk at appen kjører, og prøv igjen.» |
| Ingen brukbare nivåer | Oppsett | «Spørsmålsbanken har for få spørsmål til å lage en quiz.» |
| Nivå ikke brukbart | Oppsett | Radioknappen er deaktivert og har teksten «(for få kategorier)» |
| «Lag quiz» før fire kategorier er valgt | Oppsett | «Velg fire kategorier først.» (S2-09) |
| Ingen ledig kode | Oppsett | «Klarte ikke å lage en ledig kode. Prøv igjen.» (S2-04) |
| Laster | Alle | «Henter …» som tekst, ingen spinner |

## Stemme

Korte, hele setninger på bokmål. Ingen utropstegn (unntatt det godkjente «Quizen er klar!») og ingen tekniske feilkoder i grensesnittet. Si hva som skjedde og hva brukeren kan gjøre.

## Tilgjengelighet (K07)

- Semantisk HTML: `main`, `h1` per visning, `fieldset` og `legend` for nivå og kategorier, `label` på alle felt.
- Alle handlinger er knapper eller lenker som kan nås med Tab. Rekkefølgen følger det visuelle.
- Synlig fokus på alle interaktive elementer, se DESIGN.md.
- Trykkflatene (knapper, valgkort, tilbakelenke, kildelenker) er minst 48 px høye, og kildelenkene minst 44 px.
- Valgkortene har det opprinnelige valgfeltet (radio/avkrysning) over hele kortet, så skjermleser og tastatur får vanlige skjemaelementer. Ikon og hake er dekor (`aria-hidden`).
- Toppfeltets logo er dekor. Lenken har navnet «PubQuiz, til forsiden».
- Kontrasten oppfyller WCAG 2.1 AA, se DESIGN.md.
- Ingen informasjon formidles med farge alene.
- 200 % zoom: ved ca. 180 px bredde krymper toppfeltet og nivå og kategorier legges i én kolonne.

## Midlertidig avvik etter S2 (S2-08)

Mads godkjente 13.12.2026 at S2 leveres med to midlertidige avvik fra skissene. De lukkes slik:

- ~~Startvisningen (`#/`) har bare «Lag quiz». Kodefeltet og feiltilstandene i visning 1 kommer i **S3**.~~ **Lukket i S3** (13.12.2026): `#/` er visning 1 med kodefelt og feiltilstander.
- ~~S3 leverer også en minimal spørsmålsvisning (spørsmål, «Forrige» og «Neste», ingen fasit) slik at K05 kan testes. S4 erstatter den med visning 4.~~ **Lukket i S4** (13.12.2026): visning 4 og 5 er ferdige. Se S3-04 og S4-01 i `docs/beslutninger.md`.
- ~~Visning 3 har «Til forsiden» i stedet for «Start quiz».~~ **Lukket i S4** (13.12.2026): visning 3 har «Start quiz», og nivå og kategorier hentes med oppslaget fra S3, slik at de også vises etter ny innlasting. «Til forsiden» er beholdt som sekundærknapp.

## Kontroll i S4

Automatisk (se `docs/testresultater.md`): struktur og lenker i alle fem visninger, kontrast av faktiske farger, trykkflater og layout som statisk CSS-kontroll. Mål i Microsoft Edge (headless, iframe-bredder 180, 320, 360, 640 og 1280 px): ingen vannrett rulling og ingen trykkflater under 44 px. **Gjenstår for produkteier:** vanlig nettleser, bare tastatur fra forside til fasit, skjermleser, ekte 200 % zoom og utseende med pubfotoet på plass. Skjermbilder til README tas av produkteier (se `docs/skjermbilder/`).
