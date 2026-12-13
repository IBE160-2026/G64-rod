<!--
Opphav: prosjektlederchat (ChatGPT), Notion-siden «K01 – Samlet sluttrapport og korrigeringsgrunnlag» under «11 • P1 – faglige kontrollrapporter og kildeavvik».
Hentet ordrett av Claude Code 13.12.2026 (Notion-versjon 2026-12-13T18:20). Notion-markup er gjort om til Markdown som beskrevet i README.md. Ingen sladding i denne filen.
Statuslinjen gjenspeiler rapportens tilstand ved henting, før Mads' godkjenning og implementeringen i commit da4c957.
-->

# K01 – Samlet sluttrapport og korrigeringsgrunnlag

## Samlet kontroll 13.12.2026

Sammenstilt av prosjektlederchat fra seks arkiverte rapporter etter at dataagentens samtale nådde lengdegrensen. Dette er rapportgjennomgang, ikke ny uavhengig kildekontroll. Status: avventer produkteiers godkjenning og implementering; K01 åpen.
Kontrollgrunnlag questions.json, SHA-256 `7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f` oppgitt identisk i alle seks rapporter. GitHub-filens faktiske byteidentitet skal verifiseres før endring. JSON rapportert uendret.

| Kategori | Tiltenkt fasit bekreftet | Original-URL åpnet | Tilstrekkelig originalkilde alene | Nødvendige avvik |
| --- | --- | --- | --- | --- |
| Geografi | 20 | 19 | 19 | 1 |
| Historie | 20 | 20 | 19 | 2 |
| Musikk | 20 | 20 | 20 | 2 |
| Sport | 20 | 20 | 18 | 2 |
| Litteratur | 20 | 19 | 17 | 3 |
| Filmregissører | 20 | 20 | 20 | 0 |
| Sum | 120 | 118 | 113 | 10 |
| Tilstrekkelig kilde alene betyr støtte for tiltenkt fasit/premiss med eventuelt angitt presisering; ikke at alle eksisterende formuleringer er entydige. To utilgjengelige URL-er, fem tilgjengelige men utilstrekkelige alene; alternativer dokumentert. Ingen fasitendringer. Ett ekstra valgfritt tiltak. |  |  |  |  |

## Eksakt korrigeringsgrunnlag

Alle answer, id, category og difficulty beholdes. «Uendret» betyr eksisterende felt. Forslagene er hentet fra rapportene; anbefaling om å inkludere HIS-03 avventer produkteier.

| Avvik / ID | Ny question (eller uendret) | Ny source_url (eller uendret) |
| --- | --- | --- |
| GEO-01 Q020 | Hva heter hovedmagasinet for Ulla-Førre-kraftverkene? | [https://snl.no/Bl%C3%A5sj%C3%B8](https://snl.no/Bl%C3%A5sj%C3%B8) |
| HIS-01 Q028 | I hvilken av dagens europeiske hovedsteder etablerte vikinger en base (longphort) i 841? | [https://www.vikingeskibsmuseet.dk/en/professions/education/the-viking-age-geography/the-vikings-in-the-west/ireland/the-city-of-dublin](https://www.vikingeskibsmuseet.dk/en/professions/education/the-viking-age-geography/the-vikings-in-the-west/ireland/the-city-of-dublin) |
| HIS-02 Q033 | Hva het den tyske krypteringsmaskinen som de allierte arbeidet med å dekryptere meldinger fra under andre verdenskrig? | Uendret |
| MUS-01 Q044 | Hvilken jentegruppe bestod av Beyoncé, Kelly Rowland og Michelle Williams etter at Farrah Franklin sluttet i 2000? | Uendret |
| MUS-02 Q057 | Hvilken britisk gruppe ga ut originalversjonen av In the Summertime i 1970? | Uendret |
| SPO-01 Q071 | Uendret | [https://snl.no/Mette_Bergmann](https://snl.no/Mette_Bergmann) |
| SPO-02 Q074 | Hvilken norsk håndballmålvakt debuterte på landslaget i 2002 og hadde spilt 309 landskamper per 5. juli 2021? | [https://www.handball.no/nyheter/2021/06/lunde---mitt-fjerde-ol---og-det-blir-det-siste/](https://www.handball.no/nyheter/2021/06/lunde---mitt-fjerde-ol---og-det-blir-det-siste/) |
| LIT-01 Q088 | Uendret | [https://snl.no/Sult_-_roman](https://snl.no/Sult_-_roman) |
| LIT-02 Q091 | Uendret | [https://snl.no/Olav_H._Hauge](https://snl.no/Olav_H._Hauge) |
| LIT-03 Q096 | Hvem skrev verket Lajla, opprinnelig utgitt som Fra Finmarken. Skildringer i 1881? | [https://snl.no/Jens_Andreas_Friis](https://snl.no/Jens_Andreas_Friis) |
| HIS-03 Q035 (valgfri) | Hvilken konge av Wessex beseiret vikingene ved Edington i 878? | Uendret |

## Opphav

Sammenstilt fra kategorirapportene: Chatgpt/ Bard kontrollert 80, Sommerquiz 2023 35, Extra lette spørsmål 2, rapporterte nye KI-tillegg 3 (Q098–Q100). Sum 120. De 117 har identifiserbare utgangspunkt i originalbanken, ikke nødvendigvis menneskeskapt originalinnhold. Q004 har to mulige rader. Q098–Q100 har ingen treff på de aktuelle verkene i avgrenset banksøk (seks faner, A–D); eksakt genereringshistorikk og øvrige faner ikke verifisert. Radreferanser i kategorirapportene.

## Begrensninger

Underliggende Wikipedia-referanser ikke revidert. Vanskelighetsgrad ikke empirisk testet. Linjenumre gjelder nettuttrekk på kontrolldatoen. Svarvarianter krever ingen kodeendring da appen ikke har automatisk svarretting. Prosjektleder har ikke repetert alle 120 kildeåpninger. Filidentitet før endring, ny SHA256, semantisk diff, ny test og etterkontroll gjenstår.

## Kategorirapporter

- [K01 – Faglig kontroll: Geografi (Q001–Q020)](01-geografi.md)
- [K01 – Faglig kontroll: Historie (Q021–Q040)](02-historie.md)
- [K01 – Faglig kontroll: Musikk (Q041–Q060)](03-musikk.md)
- [K01 – Faglig kontroll: Sport (Q061–Q080)](04-sport.md)
- [K01 – Faglig kontroll: Litteratur (Q081–Q100)](05-litteratur.md)
- [K01 – Faglig kontroll: Filmregissører (Q101–Q120)](06-filmregissorer.md)

## Lukkekriterier

Produkteier godkjenner korrigeringslisten. Claude kontrollerer faktisk data/questions.json i PR #5 mot kontrollgrunnlagets SHA256; stopp ved avvik. Gjennomfør bare godkjente feltendringer, arkiver alle seks rapporter og samlet rapport med autentisk attribusjon, oppdater tidligere rapportstatus uten å omskrive historikken, dokumenter gammel/ny hash og diff, kjør full test og ren oppstart. Arkiver også produkteiers lokale kontrollbevis med SHA der tilgjengelig; ikke påstå at skjermbilder alene viser SHA. Codex etterkontrollerer ny commit, rapporterer eventuelle begrensninger; produkteier godkjenner datasett og merger. Ingen S2 før S1 godkjent.
