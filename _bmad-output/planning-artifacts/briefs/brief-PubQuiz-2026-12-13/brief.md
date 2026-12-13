---
title: PubQuiz v2
status: draft
created: 2026-12-13
updated: 2026-12-13
replaces: ../brief-PubQuiz-2026-09-27/brief.md
---

# Produktbrief: PubQuiz v2

Status: utkast til godkjenning av Mads (P2). Briefen erstatter [briefen fra 27.09.2026](../brief-PubQuiz-2026-09-27/brief.md) for emneleveransen. Den gamle briefen, vedlegget og beslutningsloggen beholdes uendret som historikk. Grunnlaget er [faglærers tilbakemelding 06.10](../brief-PubQuiz-2026-09-27/tilbakemelding-product-brief.md) og den [godkjente planen for versjon 2](../../inputs/godkjent-plan-v2-2026-12-13.md) fra 13.12.

## Sammendrag

PubQuiz v2 er en lokal, mobilvennlig quizapp. En liten vennegjeng kan raskt lage sin egen quiz. Målet er at det skal ta under ett minutt, men det er en designambisjon og ikke et bindende krav (B-19). Brukeren velger ett nivå og fire kategorier, eller trykker på «Godt og blandet». Appen henter da 20 kontrollerte spørsmål fra en ferdig spørsmålsbank, fem per kategori. Quizen får en seks tegns tilgangskode. Alle som har koden, åpner den samme quizen på sin egen telefon og blar i sitt eget tempo. Etter siste spørsmål vises fasit med svar og kilde.

Dette er en versjon for emnet IBE160, ikke en kommersiell lansering. Den skal kjøres lokalt av sensor etter README, uten nøkler, kontoer eller betalte tjenester. Visjonen fra september med pubrunder, betaling og KI-genererte spørsmål ligger fast som retning, men hører ikke til denne versjonen.

## Problemet

En gruppe venner som vil ha en egen quizkveld, må i dag enten lage spørsmålene selv, bruke tilfeldige spørsmål fra nettet uten kilde, eller delta på et arrangert pubquiz. Å lage en god quiz tar tid, og fasit uten kilde skaper diskusjon. Rune (26) og vennene hans fra Bergen vil ha en quiz om temaer de selv liker, med en fasit de kan stole på, uten å planlegge kvelden.

## Løsningen

1. **Lag quiz.** Brukeren velger lett, middels eller vanskelig og deretter fire kategorier. Kategoriene kommer fra spørsmålsbanken. Appen viser bare kategorier som har nok spørsmål på valgt nivå. «Godt og blandet» velger fire gyldige kategorier for brukeren.
2. **Få kode.** Appen lagrer quizen med 20 spørsmål i fast rekkefølge og viser en seks tegns kode som kan kopieres og deles.
3. **Spill.** Alle med koden åpner samme quiz. Hver deltaker ser ett spørsmål om gangen og blar selv fram og tilbake.
4. **Fasit.** Etter siste spørsmål vises alle 20 spørsmål med svar og kilde i samme rekkefølge.

Spørsmålsbanken kontrolleres og godkjennes før den legges inn i appen. Appen lager ikke spørsmål selv.

## Hvorfor dette er verdt å bygge

Ærlig vurdert er ikke dette et unikt produkt. Det finnes mange quizapper. Verdien i emnet ligger i to ting som kan vises og testes: en ferdig kontrollert spørsmålsbank med kilde på hvert svar, og en delt kode som gir alle samme quiz uten innlogging. Det er kjernen i den opprinnelige ideen, og det er den delen faglærer anbefalte å gjøre ferdig og stabil.

## Hvem den er for

Studenter mellom 20 og 30 år som vil ha en quizkveld med venner, enten de sitter sammen på en pub eller hver for seg. De bruker mobilen, ofte med én hånd og i dårlig lys. De trenger store knapper, tydelig tekst og en flyt som ikke krever forklaring. Ingen trenger å lage konto.

## Suksesskriterier

Kriteriene er den godkjente K01–K10-listen fra 13.12.2026. De er gjengitt ordrett i [plangrunnlaget](../../inputs/godkjent-plan-v2-2026-12-13.md) og brytes ned til akseptansetester i [PRD-en](../../prds/prd-PubQuiz-2026-12-13/prd.md).

| K-ID | Kort | Story |
| --- | --- | --- |
| K01 | Datakvalitet i spørsmålsbanken | S1 |
| K02 | Datadekning: minst fem spørsmål per valgbar kategori og nivå | S1 |
| K03 | Gyldige valg: fire ulike kategorier og ett nivå | S2 |
| K04 | Quizgenerering: 20 unike spørsmål og unik kode | S2 |
| K05 | Samme kode gir samme quiz, med individuell fremdrift | S3 |
| K06 | Forståelig feil ved tom, ugyldig eller ukjent kode | S3 |
| K07 | Quizspiller på mobil og desktop, tilgjengelig | S4 |
| K08 | Fasit i riktig rekkefølge med svar og kilde | S4 |
| K09 | Ren klon kjører etter README uten nøkler | Gjennomgående |
| K10 | Sporbarhet fra brief til kode og test | Gjennomgående |

## Omfang

**Med i v2:** ferdig spørsmålsbank i `data/questions.json` (mål 120 spørsmål), tre nivåer, valg av fire kategorier eller «Godt og blandet», 20 spørsmål per quiz, seks tegns kode, deling mot samme appinstans, individuell navigasjon, fasit med kilder, lokal kjøring med Node 24 og SQLite.

**Fjernet fra v1-briefen:** tabellen viser hva som er tatt ut, og hvorfor.

| Funksjon i briefen fra 27.09 | Status i v2 | Begrunnelse |
| --- | --- | --- |
| Ekte betaling (Stripe/Vipps) og priser | Utgår | Faglærer: MVP-en var et kommersielt produkt, ikke en v1 for ett semester (endring 1). Betaling krever nøkler og kontoer sensor ikke har (endring 3). |
| Simulert kjøp («kjøp»-knapp) | Utgår | Faglærer foreslo dette som en forenkling. Mads har vedtatt at all betaling utgår, også simulert. Et kjøpssteg uten betaling gir ingen funksjon som kan testes mot K01–K10, og det gir en ekstra skjerm og en ekstra tilstand. Tiden brukes heller på kvalitet i kjerneflyten.* |
| KI-generering av spørsmål i appen | Utgår | Faglærer: svært vanskelig å kvalitetssikre og teste, og krever betalt API (gjennomførbarhet og forslag 2). Banken lages og kontrolleres før import. |
| Pubrunde, KI-research av puber, kart og Google Maps | Utgår | Faglærer: integrasjoner med høy risiko og kostnad (forslag 2). |
| PDF med kart og åpningstider | Utgår | Faglærer: flyttes til visjonen (forslag 2). |
| E-postlevering av kode | Utgår | Krever ekstern tjeneste og lagring av persondata. Koden vises direkte i appen. |
| Tilbakemeldingsknapper og bruksanalyse | Utgår | Faglærer: flyttes til visjonen. Ikke testbart i emnet. |
| Stigende vanskelighetsgrad | Utgår | Fordelingen var ikke avklart. Tre faste nivåer gir entydige tester. |
| Gratis prøvequiz med faste spørsmål | Utgår | Ikke nødvendig uten betaling. Alle quizer er gratis lokalt. |
| Publisering på pubquiz.no og hosting | Utgår | Faglærer: sensor skal kjøre appen lokalt etter README (endring 3). |
| Poeng, lag, innlogging og kontoer | Fortsatt ute | Var allerede utenfor MVP i briefen fra 27.09. |

\* Begrunnelsen for at simulert kjøp utgår, er Claude Codes formulering av vedtaket i den låste planen. Mads godkjente formuleringen 13.12.2026 (B-08).

**Uttrykkelig utenfor v2:** alt i tabellen over, samt eksterne API-er, Docker, Supabase og offentlig publisering.

## Begrensninger og risiko

- **Spørsmålsbanken produseres parallelt (P1).** ChatGPT leverer `questions.json` etter den låste datakontrakten, og Mads godkjenner datasettet. Appen må tåle at kategorinavn og antall først er kjent etter P1. Derfor hardkodes ingen kategorier.
- **Dekning styrer valgene.** Har en kategori færre enn fem godkjente spørsmål på et nivå, kan den ikke velges på det nivået. Har et nivå færre enn fire valgbare kategorier, kan det ikke brukes. Appen lager aldri en ufullstendig quiz.
- **Kort tid.** Intern frist er 14.12 og endelig push 15.12 kl. 12. Fire små stories med én PR hver holder risikoen nede.
- **Deling krever samme appinstans.** Uten hosting kan koden bare deles mellom nettlesere som når den samme lokale serveren. Appen bruker ikke internett eller eksterne tjenester mens den kjører. Sensor tester med to nettleserøkter mot samme lokale instans. Skal flere fysiske enheter spille sammen, må de ha lokal nettverkstilgang til maskinen som kjører appen (B-21).

## Visjon

Hvis PubQuiz blir videreført etter emnet, kan den bli et produkt på pubquiz.no med betalte quizer, KI-støttet produksjon av nye spørsmål med kontrollkø, pubrunder med kart og quizmastermodus. Visjonen er beskrevet i [briefen fra 27.09](../brief-PubQuiz-2026-09-27/brief.md) og [vedlegget](../brief-PubQuiz-2026-09-27/addendum.md). Ingenting av dette er lovet i v2.
