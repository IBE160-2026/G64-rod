---
name: PubQuiz v2
description: Lokal mobilquiz for vennegjenger. Gammel pub-atmosfære i et moderne, ryddig grensesnitt. Lesbar på puben, én hånd. Ett pubfoto (bare forsiden), ingen animasjoner.
status: godkjent av Mads 13.12.2026 (femvisningsprototype, låst)
updated: 2026-12-13
colors:
  surface-base: '#171717'   # svart, sidebakgrunn
  surface-raised: '#292522' # varm koksgrå, kort og felt
  ink-primary: '#FFF5E3'    # kremhvit, tekst
  ink-secondary: '#A49A8C'  # dempet tekst
  ink-on-accent: '#171717'  # svart tekst og logo på ravgul flate
  accent: '#F4BB55'         # ravgul: toppfelt, primærknapp, svar, valgt, fokus
  error: '#FF9A8F'          # feilmeldinger, lys korall (ikke grønn)
  border: '#494037'         # dekorative kortkanter
  border-strong: '#857462'  # grenser på felt og valg (minst 3:1)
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

Godkjent av Mads 13.12.2026 (interaktiv femvisningsprototype i prosjektlederchatten, se Notion 04). Designet er låst. Det erstatter den tidligere grønn/krem/gull-paletten og regelen «ingen bilder». Prototypen hadde eksempeldata og et illustrativt foto, så den er et mål for uttrykket, ikke en fasit for hver piksel.

## Stil

Gammel pub-atmosfære (mørkt treverk, varmt lys, messing) kombinert med moderne, ryddig UI: store flater, tydelige kort og få elementer per visning. PubQuiz skal leses ved et bord på en pub, ofte med én hånd og i dårlig lys, så bakgrunnen er mørk og teksten lys.

- **Toppfelt:** felles for alle visninger. Ravgul flate med svart logo: to snakkebobler (spørsmålstegn og hake), en vertikal skillelinje og ordmerket «PubQuiz». Hele feltet er en lenke til forsiden. Bunnteksten er «PubQuiz · 2026».
- **Logo og ikoner:** lokal SVG, tegnet i koden (`public/index.html`, `public/icons.js`). Ingen eksterne ressurser og ingen nedlastede fonter.
- **Pubfoto:** brukes bare på forsiden. Produkteier opplyser at bildet er KI-generert av ChatGPT og har godkjent bruken. Filen er ikke levert til repoet ennå. Inntil videre vises en varm lysflate på samme plass (se README, «Pubfoto»).
- **Ingen grønnfarge.** Ingen animasjoner.

## Farger og kontrast

Fargene er de samme som i `styles.css`. `tests/tilgjengelighet.test.js` beregner kontrasten med WCAG 2.1-formelen for de faktiske tekst- og bakgrunnskombinasjonene under, og kontrollerer at CSS bruker de samme verdiene.

| Par | Forhold | Bruk |
| --- | --- | --- |
| Krem `#FFF5E3` på svart `#171717` | 16,6:1 | Brødtekst og overskrifter |
| Krem på koksgrå `#292522` | 14,1:1 | Tekst i kort og felt |
| Dempet `#A49A8C` på svart | 6,5:1 | Fremdrift, hjelpetekst, bunntekst |
| Dempet på koksgrå | 5,5:1 | Hjelpetekst i kort, deaktiverte valg |
| Svart på ravgul `#F4BB55` | 10,3:1 | Toppfelt, logo, primærknapp, valgt nivå |
| Ravgul på svart | 10,3:1 | Fokusring, kodens farge, kategoriikon |
| Ravgul på koksgrå | 8,8:1 | Svar og kildelenke i fasit, kategori på spørsmålskort |
| Korall `#FF9A8F` på svart / koksgrå | 8,8:1 / 7,4:1 | Feilmeldinger |
| Grense `#857462` mot svart / koksgrå | 4,0:1 / 3,4:1 | Kanter på felt og valg, minst 3:1 |
| Kantfarge `#494037` | – | Bare dekorative kortkanter. Bærer ingen informasjon |

Feil vises alltid med både tekst og farge, aldri med farge alene. Valgt vises med ravgul ramme, hake (kategorier) eller ravgul flate (nivå) og i selve valgfeltet (`checked`).

## Typografi

Systemfont i stedet for nedlastede fonter. Det gir ingen eksterne kall og rask lasting. Grunnstørrelse 18 px, spørsmålstekst 21 px (21–22 px i prototypen) og tittel 28 px (32–40 px på forsiden). Linjehøyde 1,4–1,5. Teksten skal kunne forstørres til 200 % uten tap av innhold.

## Layout

Mobil først. Sidemarg 16 px. Ved 360 px bredde skal ingenting gi vannrett rulling, heller ikke lange ord i spørsmål eller kilde-URL-er (`overflow-wrap: anywhere`, `min-width: 0` i rutenett og knapperader).

| Visning | Bredde | Oppsett |
| --- | --- | --- |
| 1 Forside | maks 1040 px | Mobil: foto (16:9) over overskrift, «Lag en quiz», «eller» og kodefelt. Fra 800 px: foto til venstre, opprettelse og kodefelt til høyre |
| 2 Oppsett | maks 520 px | Tre nivåvalg i rad, seks kategorikort i to kolonner, «Lag quiz» og «Godt og blandet» |
| 3 Tilgangskode | maks 520 px | Sentrert: hake, «Quizen er klar!», kode i koksgrått kort, «Kopier koden», nivå og kategorier, «Start quiz» |
| 4 Quizspiller | maks 600 px | Fremdriftstekst og tynn ravgul linje, spørsmålskort med kategoriikon, «Forrige» og «Neste» side om side |
| 5 Fasit | maks 600 px | 20 nummererte kort i lagret rekkefølge |

## Komponenter

| Komponent | Utseende |
| --- | --- |
| Primærknapp | Ravgul flate, svart tekst, minst 52 px høy, full bredde, avrunding 12 px |
| Sekundærknapp | Gjennomsiktig flate, kremhvit tekst og 2 px ramme i `border-strong` |
| Deaktivert knapp | Dempet stiplet ramme og tekst, `aria-disabled`, med forklaring i tekst ved behov |
| Nivåvalg | Tre radioknapper i `fieldset` og `legend`, i rad. Valgt: ravgul flate med svart tekst |
| Kategorikort | Kort med ikon og navn, minst 84 px høyt, i to kolonner. Valgfeltet (avkrysningsboks) ligger over hele kortet og er trykkflaten. Valgt: ravgul ramme og hake i hjørnet. Teller «Velg fire kategorier x/4» i `legend` |
| Kategoriikoner | Linjeikoner i `currentColor`: globus (Geografi), timeglass (Historie), note (Musikk), ball (Sport), bok (Litteratur), klappetavle (Filmregissører), spørsmålstegn for ukjente. Dekor med `aria-hidden`: navnet står alltid som tekst |
| Kodefelt | Stort felt (52 px), store bokstaver, etikett over feltet, ramme i `border-strong` |
| Kodevisning | Koden i 40 px monospace i ravgult, i et koksgrått kort, med «Kopier koden» |
| Spørsmålskort | Koksgrått kort, kategori med ikon øverst, midtstilt spørsmål |
| Fremdrift | «Spørsmål x av 20» og en tynn ravgul linje (6 px) |
| Fasitkort | Koksgrått kort med nummer (CSS-teller), kremhvitt spørsmål, ravgult svar og ravgul understreket kildelenke |
| Fokus | 3 px ravgul ring med 2 px avstand. På ravgul flate (toppfeltet) er ringen svart |
| Feilmelding | Korall tekst, ikon-fri, i `role="alert"` rett under feltet det gjelder |
