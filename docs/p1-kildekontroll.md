<!--
Opphav: ChatGPT (rådgiver), kontrollrapport for P1 datert 13.12.2026.
Levert av Mads i Claude Code-økten for S1 13.12.2026 og lagt inn ordrett av Claude Code.
Kontrollert for hemmeligheter og sensitiv informasjon før commit: ingen funnet, ingenting sladdet.
Rapporten under er uendret. Claude Codes merknader står i en egen seksjon etter rapporten.
-->

# P1 – Kontrollrapport for spørsmålsbank

**Dato:** 13.12.2026  
**Utført av:** ChatGPT – rådgiver  
**Kontrollgrunnlag:** K01, K02 og godkjent datakontrakt.

## 1. Datasett

Fil: questions final.json

SHA256:
7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f

## 2. Maskinell kontroll

- Gyldig JSON-format.
- 120 spørsmål.
- Unike, sekvensielle ID-er Q001–Q120.
- Alle seks obligatoriske felt med korrekte datatyper.
- Ingen tomme obligatoriske felt.
- Ingen identiske spørsmål eller duplikater etter Unicode-, bokstav- og mellomromsnormalisering.
- Gyldig URL-format for samtlige kilder.
- Seks kategorier med 20 spørsmål hver.
- Syv lette, syv middels og seks vanskelige spørsmål per kategori.
- Samtlige 18 kategori-/nivåkombinasjoner oppfyller minimumskravet.

## 3. Versjonskontroll

Maskinell sammenligning med tidligere questions(2).json bekrefter at bare følgende er endret:

- Q065: source_url.
- Q072: source_url.
- Q098: question og source_url.

Samtlige øvrige felt og spørsmål er uendret.

## 4. Faglig kontroll av korrigeringer

Følgende tre kilder ble åpnet og kontrollert 13.12.2026:

**Q065 – Bestått**

Norges Bandyforbunds NM-statistikk dokumenterer Greåker, Sveiva og Tunet som innebandyklubber.

https://bandyforbundet.no/innebandy/?page_id=3772

**Q072 – Bestått**

Det Norske Travselskap omtaler Jomar Blekkan som travkusk i artikkelen om hans 4000 seire, publisert 13.01.2014.

https://old.travsport.no/Leangen/Nyheter/2014/Januar/Jomar-Blekkan-rundet-4000-seire/

**Q098 – Bestått**

Store norske leksikon bekrefter at Hellemyrsfolket er en romanserie i fire bind skrevet av Amalie Skram. Spørsmålsformuleringen er korrigert.

https://snl.no/Hellemyrsfolket

## 5. Kilder og begrensninger

117 spørsmål har engelskspråklig Wikipedia som kilde. Tre har norske fag- eller organisasjonskilder.

Spørsmålsformuleringene er tidligere gjennomgått av ChatGPT. Denne etterkontrollen dokumenterer full maskinell validering og direkte faglig verifikasjon av de tre korrigerte spørsmålene.

De øvrige 117 kildehenvisningene er ikke individuelt åpnet og verifisert i denne kontrollen. Fullstendig faglig kildekontroll kan derfor ikke attesteres på grunnlag av denne rapporten alene.

Eksisterende spørsmålsbank ble brukt som grunnlag for dataproduksjonen med KI. Nøyaktig antall KI-genererte tillegg og deres individuelle opphav er ikke uavhengig verifisert.

## 6. Konklusjon

K01 – teknisk datakvalitet: Bestått.

K01 – faglig kildekontroll: Delvis verifisert.

K02 – datadekning: Bestått.

Datasettet anbefales for teknisk import. Endelig faglig godkjenning foretas av produkteier på grunnlag av dokumentert kontrollomfang.

SQLite-import, apptester og lokal kjørbarhet kontrolleres separat under S1.

---

## Merknader fra Claude Code (ikke en del av ChatGPTs rapport)

Lagt til av Claude Code 13.12.2026 for å knytte rapporten til repoet. Merknadene endrer ikke rapportens konklusjon.

- **Samme fil:** sha256 i rapporten er lik sha256 for `data/questions.json` i commit `84716c0`.
- **Uavhengig maskinell kontroll:** Appens validering (`tests/data.test.js`) bekrefter punkt 2 i rapporten og K02. Den importerer også alle 120 spørsmålene og sammenligner dem felt for felt med filen. Resultat i [testresultater.md](testresultater.md).
- **Versjonskontroll:** Rapporten sammenligner med «questions(2).json». Claude Code sammenlignet med en lokal fil kalt «questions.json» og fant de samme fire feltendringene i Q065, Q072 og Q098. At de to filene er identiske, er ikke kontrollert.
- **Ikke verifisert av Claude Code:** innholdet i kildene, fasit og entydighet. Claude Code har ikke åpnet kildene.
- **Åpent for produkteier:** Rapporten konkluderer med at den faglige kildekontrollen (K01) er delvis verifisert. 117 kilder er ikke åpnet individuelt, og opphavet til KI-genererte tillegg er ikke verifisert. Datakontrakten krever i tillegg en egen oversikt over spørsmål lagt til med KI, adskilt fra Mads' opprinnelige spørsmål. Den oversikten finnes ikke i rapporten. Mads avgjør om dette er tilstrekkelig for K01.

---

## Senere status (lagt til av Claude Code 13.12.2026, rapporten over er uendret)

Rapporten over er erstattet av den fullstendige faglige kontrollen av alle 120 spørsmål, som er arkivert i [p1-kontroll/](p1-kontroll/README.md). Den kontrollen førte til elleve godkjente korrigeringer (commit `da4c957`, ny sha256 `120ca113936e9b0101f3405216535f28c268082ca59ee354ad0925f6233cdd95`). Rapporten over gjelder den ukorrigerte filen og beholdes som historikk.
