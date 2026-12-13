# K01-korrigering av spørsmålsbanken 13.12.2026

Utført av Claude Code etter Mads' godkjenning av de ti nødvendige korrigeringene og den valgfrie presiseringen HIS-03 i [samlet K01-sluttrapport](00-samlet-sluttrapport.md). Commit `da4c957`.

## Filidentitet

| | sha256 for `data/questions.json` |
| --- | --- |
| Før (kontrollgrunnlag for alle seks kategorirapporter, commit `84716c0`) | `7099d1f9af7b5ff0922cb118465cadbcd78f2f883a94500e0805fe4051a9c11f` |
| Etter (commit `da4c957`) | `120ca113936e9b0101f3405216535f28c268082ca59ee354ad0925f6233cdd95` |

Filen i PR #5 hadde kontrollgrunnlagets sha256 før endringen. Den ble kontrollert både i arbeidskopien og i commit `418b2a6`.

## Metode

Endringene ble gjort som eksakte erstatninger av verdiene i råteksten, slik at formatering, rekkefølge og linjeskift ellers er byte-identiske. Etterpå ble den gamle og den nye filen sammenlignet felt for felt for alle 120 spørsmål.

## Resultat av sammenligningen

- 120 spørsmål før og etter, med samme ID-er i samme rekkefølge.
- `id`, `category`, `difficulty` og `answer` er uendret for alle 120.
- Feltnavn og feltrekkefølge er uendret.
- Nøyaktig 15 felt er endret, i 11 ID-er: 8 spørsmålstekster og 7 kilder. Endringene samsvarer eksakt med den godkjente listen. Ingen andre spørsmål er endret.
- `git diff` viser 15 endrede linjer.

## Semantisk diff

| Avvik | ID | Felt | Før | Etter |
| --- | --- | --- | --- | --- |
| GEO-01 | Q020 | `question` | Hva heter kraftmagasinet som forsyner Ulla-Førre-anlegget? | Hva heter hovedmagasinet for Ulla-Førre-kraftverkene? |
| GEO-01 | Q020 | `source_url` | `https://en.wikipedia.org/wiki/Bl%C3%A5sj%C3%B8` | `https://snl.no/Bl%C3%A5sj%C3%B8` |
| HIS-01 | Q028 | `question` | Hvilken irsk hovedstad etablerte vikinger en befestet base i i 841? | I hvilken av dagens europeiske hovedsteder etablerte vikinger en base (longphort) i 841? |
| HIS-01 | Q028 | `source_url` | `https://en.wikipedia.org/wiki/History_of_Dublin` | `https://www.vikingeskibsmuseet.dk/en/professions/education/the-viking-age-geography/the-vikings-in-the-west/ireland/the-city-of-dublin` |
| HIS-02 | Q033 | `question` | Hva het den tyske krypteringsmaskinen som de allierte arbeidet med å dekode under andre verdenskrig? | Hva het den tyske krypteringsmaskinen som de allierte arbeidet med å dekryptere meldinger fra under andre verdenskrig? |
| HIS-03 | Q035 | `question` | Hvilken konge av Wessex forsvarte riket mot vikinger på slutten av 800-tallet? | Hvilken konge av Wessex beseiret vikingene ved Edington i 878? |
| MUS-01 | Q044 | `question` | Hvilket band bestod av Beyoncé, Kelly Rowland og Michelle Williams fra 2000? | Hvilken jentegruppe bestod av Beyoncé, Kelly Rowland og Michelle Williams etter at Farrah Franklin sluttet i 2000? |
| MUS-02 | Q057 | `question` | Hvilken gruppe ga ut In the Summertime i 1970? | Hvilken britisk gruppe ga ut originalversjonen av In the Summertime i 1970? |
| SPO-01 | Q071 | `source_url` | `https://en.wikipedia.org/wiki/Mette_Bergmann` | `https://snl.no/Mette_Bergmann` |
| SPO-02 | Q074 | `question` | Hva heter den norske håndballmålvakten som debuterte på landslaget i 2002 og passerte Karoline Dyhre Breivangs landskamprekord i 2021? | Hvilken norsk håndballmålvakt debuterte på landslaget i 2002 og hadde spilt 309 landskamper per 5. juli 2021? |
| SPO-02 | Q074 | `source_url` | `https://en.wikipedia.org/wiki/Katrine_Lunde` | `https://www.handball.no/nyheter/2021/06/lunde---mitt-fjerde-ol---og-det-blir-det-siste/` |
| LIT-01 | Q088 | `source_url` | `https://en.wikipedia.org/wiki/Hunger_(Hamsun_novel)` | `https://snl.no/Sult_-_roman` |
| LIT-02 | Q091 | `source_url` | `https://en.wikipedia.org/wiki/Olav_H._Hauge` | `https://snl.no/Olav_H._Hauge` |
| LIT-03 | Q096 | `question` | Hvem skrev romanen Lajla, også kjent som Fra Finnmarken? | Hvem skrev verket Lajla, opprinnelig utgitt som Fra Finmarken. Skildringer i 1881? |
| LIT-03 | Q096 | `source_url` | `https://en.wikipedia.org/wiki/Jens_Andreas_Friis` | `https://snl.no/Jens_Andreas_Friis` |
