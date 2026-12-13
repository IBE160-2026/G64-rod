---
name: PubQuiz v2
description: Lokal mobilquiz for vennegjenger. Rolig, lesbar på puben, én hånd. Ingen bilder, ingen animasjoner.
status: draft
colors:
  surface-base: '#FBF7EE'   # kremhvit, bakgrunn
  surface-raised: '#FFFFFF' # kort og felt
  ink-primary: '#1F4D3A'    # mørkegrønn, tekst og primærknapp
  ink-secondary: '#4A5D52'  # dempet tekst
  accent: '#C9A227'         # gull, bare ikke-tekst på grønn flate
  error: '#9B2C2C'          # feilmeldinger
  border: '#D9D2C3'
typography:
  family: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
  base: 18px
  question: 22px
  title: 28px
  meta: 15px
rounded:
  sm: 6px
  md: 12px
spacing: ['4px', '8px', '12px', '16px', '24px', '32px']
---

# PubQuiz v2 – visuelt uttrykk

## Stil

PubQuiz skal leses ved et bord på en pub, ofte med én hånd og i dårlig lys. Uttrykket er enkelt og rolig. Kremhvit bakgrunn, mørkegrønn tekst og en gullaksent som minner om messing og øl. Ingen bilder, illustrasjoner eller animasjoner. Godkjent ramme fra planen: «Enkel mørkegrønn/kremhvit/gull, konsekvente komponenter, ingen bilder eller animasjoner.»

## Farger og kontrast

Kontrasten er beregnet med WCAG 2.1-formelen. Den kontrolleres på nytt i S4.

| Par | Forhold | Bruk |
| --- | --- | --- |
| Mørkegrønn `#1F4D3A` på krem `#FBF7EE` | 9,0:1 | All brødtekst, overskrifter og fokusring |
| Krem på mørkegrønn | 9,0:1 | Tekst på primærknapp |
| Dempet `#4A5D52` på krem | 6,6:1 | Kategori, fremdrift og hjelpetekst |
| Feil `#9B2C2C` på krem | 7,0:1 | Feilmeldinger |
| Gull `#C9A227` på mørkegrønn | 4,0:1 | Bare ikke-tekst: fremdriftsfyll og markering av valgt kategori |
| Gull på krem | 2,3:1 | **Ikke tillatt** for tekst, fokus eller viktige grenser |

Feil vises alltid med både tekst og farge, aldri med farge alene.

## Typografi

Systemfont i stedet for nedlastede fonter. Det gir ingen eksterne kall og rask lasting. Grunnstørrelse 18 px og spørsmålstekst 22 px. Linjehøyde 1,5. Teksten skal kunne forstørres til 200 % uten tap av innhold.

## Layout

Én kolonne, maks 40rem bredde, sentrert på desktop. Sidemarg 16 px på mobil. Ved 360 px bredde skal ingenting gi vannrett rulling, heller ikke lange ord i spørsmål eller kilde-URL-er (`overflow-wrap: anywhere`).

## Komponenter

| Komponent | Utseende |
| --- | --- |
| Primærknapp | Mørkegrønn flate, krem tekst, minst 48 px høy, full bredde på mobil, avrunding 12 px |
| Sekundærknapp | Krem flate, mørkegrønn tekst og 2 px mørkegrønn ramme |
| Deaktivert knapp | Dempet ramme og tekst, `aria-disabled`, med forklaring i tekst ved behov |
| Kategorivalg | Avkrysningsboks i et kort med minst 48 px høyde. Valgt: mørkegrønn flate, krem tekst og gull venstrekant |
| Nivåvalg | Tre radioknapper i en gruppe med `fieldset` og `legend` |
| Kodefelt | Stort felt med monospace, store bokstaver og etikett over feltet |
| Kodevisning | Koden i 32 px monospace med mellomrom mellom tegnene, og en «Kopier»-knapp |
| Fremdrift | «Spørsmål x av 20» og en linje med gullfyll på mørkegrønn bakgrunn |
| Fokus | 3 px mørkegrønn ring med 2 px avstand på alle interaktive elementer |
| Feilmelding | Feilfarge, ikon-fri, i `role="alert"` rett under feltet det gjelder |
