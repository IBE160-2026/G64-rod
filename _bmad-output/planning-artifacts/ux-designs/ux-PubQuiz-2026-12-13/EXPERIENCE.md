---
name: PubQuiz v2
status: draft
sources:
  - ../../prds/prd-PubQuiz-2026-12-13/prd.md
  - ../../inputs/godkjent-plan-v2-2026-12-13.md
updated: 2026-12-13
---

# PubQuiz v2 – opplevelse og skisser

Status: utkast til godkjenning av Mads (P2). Visuelle valg står i [DESIGN.md](DESIGN.md). Begrepene følger ordlisten i [PRD-en](../../prds/prd-PubQuiz-2026-12-13/prd.md#3-ordliste).

## Grunnlag

Én nettside (`public/index.html`) med fem visninger. Ingen rammeverk og ingen byggesteg. Mobil er hovedflaten, og desktop bruker samme layout sentrert. Visningen styres av adressen (`#/`, `#/lag`, `#/kode/ABC234`, `#/quiz/ABC234/7`, `#/fasit/ABC234`), slik at tilbakeknappen i nettleseren fungerer. Quizen deles med tilgangskoden. Deling av nettadressen er ikke obligatorisk funksjonalitet og testes ikke (B-20).

## Informasjonsarkitektur

| Visning | Nås fra | Formål | K-ID |
| --- | --- | --- | --- |
| 1 Forside | Åpne appen | Velge «Lag quiz» eller skrive inn kode | K06 |
| 2 Oppsett | «Lag quiz» | Velge nivå og fire kategorier, eller «Godt og blandet» | K03, K02 |
| 3 Tilgangskode | «Opprett quiz» | Vise og kopiere koden, starte quizen | K04 |
| 4 Quizspiller | «Start quiz» eller gyldig kode | Ett spørsmål om gangen | K05, K07 |
| 5 Fasit | «Se fasit» etter spørsmål 20 | Alle spørsmål, svar og kilder | K08 |

## Skisser

Skissene viser 360 px bredde. Desktop har samme innhold i en sentrert kolonne.

```text
1 FORSIDE                         2 OPPSETT
┌──────────────────────────┐      ┌──────────────────────────┐
│ PubQuiz                  │      │ ‹ Tilbake    Lag quiz    │
│ Lag quiz, del koden      │      │                          │
│                          │      │ Nivå                     │
│ [      Lag quiz       ]  │      │ (•) Lett ( ) Middels     │
│                          │      │ ( ) Vanskelig            │
│ ─ eller ─                │      │                          │
│ Jeg har en kode          │      │ Velg fire kategorier 2/4 │
│ ┌──────────────────────┐ │      │ [■ Geografi            ] │
│ │ ABC234               │ │      │ [■ Historie            ] │
│ └──────────────────────┘ │      │ [□ Sport               ] │
│ ! Vi fant ingen quiz med │      │ [□ Musikk              ] │
│   denne koden.           │      │ [□ Natur (for få)      ] │
│ [      Åpne quiz      ]  │      │                          │
└──────────────────────────┘      │ [   Godt og blandet   ]  │
                                  │ [    Opprett quiz     ]  │
                                  └──────────────────────────┘
3 TILGANGSKODE                    4 QUIZSPILLER
┌──────────────────────────┐      ┌──────────────────────────┐
│ Quizen er klar           │      │ Spørsmål 7 av 20         │
│                          │      │ ████████░░░░░░░░░░░░     │
│ Del koden med gjengen:   │      │ HISTORIE                 │
│                          │      │                          │
│     A B C 2 3 4          │      │ Hvilket år ble Norges    │
│                          │      │ grunnlov vedtatt?        │
│ [       Kopier        ]  │      │                          │
│ Kopiert.                 │      │                          │
│                          │      │ [ Forrige ]  [  Neste  ] │
│ Middels · Geografi,      │      └──────────────────────────┘
│ Historie, Sport, Musikk  │      På spørsmål 20: «Neste» blir
│ [     Start quiz      ]  │      «Se fasit». På 1: «Forrige»
└──────────────────────────┘      er deaktivert.

5 FASIT
┌──────────────────────────┐
│ Fasit · ABC234           │
│ 1  Hva heter hovedstaden │
│    i Australia?          │
│    Svar: Canberra        │
│    Kilde: snl.no/Canberra│
│ 2  …                     │
│ …                        │
│ 20 …                     │
│ [ Tilbake til spørsmål ] │
│ [   Til forsiden      ]  │
└──────────────────────────┘
```

Kategorinavnene og spørsmålet i skissene er bare eksempler. Kategoriene hentes fra spørsmålsbanken.

## Flyt og regler

1. **Forside.** «Lag quiz» går til oppsett. Kodefeltet valideres i nettleseren før oppslag og på serveren etterpå (K06). Etter en feil får feltet fokus igjen, med teksten markert.
2. **Oppsett.** Nivået velges først. Lett er forhåndsvalgt hvis det er brukbart. Kategorilisten oppdateres for valgt nivå. Kategorier som ikke er valgbare, vises deaktivert med «(for få)», så brukeren forstår hvorfor. Telleren viser 0–4. Ved fire valgte deaktiveres resten til ett valg fjernes. «Opprett quiz» er aktiv først ved fire valgte. Før det er knappen markert med `aria-disabled`, men den kan nås med Tab. Trykkes den, vises «Velg fire kategorier først.» (S2-09). «Godt og blandet» oppretter quizen direkte på valgt nivå. Bytter brukeren nivå, beholdes valg som fortsatt er gyldige.
3. **Tilgangskode.** «Kopier» bruker utklippstavlen og bekrefter med «Kopiert.». Feiler kopieringen, markeres koden slik at den kan kopieres manuelt.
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
| Opprett før fire kategorier er valgt | Oppsett | «Velg fire kategorier først.» (S2-09) |
| Ingen ledig kode | Oppsett | «Klarte ikke å lage en ledig kode. Prøv igjen.» (S2-04) |
| Laster | Alle | «Henter …» som tekst, ingen spinner |

## Stemme

Korte, hele setninger på bokmål. Ingen utropstegn og ingen tekniske feilkoder i grensesnittet. Si hva som skjedde og hva brukeren kan gjøre.

## Tilgjengelighet (K07)

- Semantisk HTML: `main`, `h1` per visning, `fieldset` og `legend` for nivå og kategorier, `label` på alle felt.
- Alle handlinger er knapper eller lenker som kan nås med Tab. Rekkefølgen følger det visuelle.
- Synlig fokus på alle interaktive elementer, se DESIGN.md.
- Trykkflatene er minst 44 × 44 px. Planen er 48 px.
- Kontrasten oppfyller WCAG 2.1 AA, se DESIGN.md.
- Ingen informasjon formidles med farge alene.

## Midlertidig avvik etter S2 (S2-08)

Mads godkjente 13.12.2026 at S2 leveres med to midlertidige avvik fra skissene. De lukkes slik:

- ~~Startvisningen (`#/`) har bare «Lag quiz». Kodefeltet og feiltilstandene i visning 1 kommer i **S3**.~~ **Lukket i S3** (13.12.2026): `#/` er visning 1 med kodefelt og feiltilstander.
- ~~S3 leverer også en minimal spørsmålsvisning (spørsmål, «Forrige» og «Neste», ingen fasit) slik at K05 kan testes. S4 erstatter den med visning 4.~~ **Lukket i S4** (13.12.2026): visning 4 og 5 er ferdige. Se S3-04 og S4-01 i `docs/beslutninger.md`.
- ~~Visning 3 har «Til forsiden» i stedet for «Start quiz».~~ **Lukket i S4** (13.12.2026): visning 3 har «Start quiz», og nivå og kategorier hentes med oppslaget fra S3, slik at de også vises etter ny innlasting. «Til forsiden» er beholdt som sekundærknapp.

## Kontroll i S4

S4 kontrollerer manuelt 360 px og desktop, bare tastatur, fokus, kontrast og alle tilstandene i tabellen. Skjermbilde til README tas i S4.
