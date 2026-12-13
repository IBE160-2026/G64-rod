# Skjermbilder til README

Faktiske skjermbilder av den kjørende appen (`npm start`) med den godkjente spørsmålsbanken (120 spørsmål). Ingen konstruerte bilder og ingen bilder fra prototypen. Vises i [README.md](../../README.md).

| Fil | Visning | Tatt av og hvordan |
| --- | --- | --- |
| `1-forside.png` | Forside, `#/` | Claude Code, Microsoft Edge (headless), vindu 1280 × 800 |
| `2-oppsett.png` | Oppsett, `#/lag` | som over, 1280 × 900 |
| `3-quizkode.png` | Quizkode, `#/kode/FGHFB9` | som over, 1280 × 800. Quizen ble laget med `POST /api/quizzes` (Middels, Geografi, Historie, Musikk, Sport) |
| `4-spiller.png` | Quizspiller, spørsmål 1 av 20 | **Mads**, fra egen nettleser mot lokal `npm start`, lagt inn uendret (1910 × 948, filnavn «Screenshot 2026-12-13 233500.png») |
| `5-fasit.png` | Fasit, `#/fasit/FGHFB9` | Claude Code, Edge (headless), 1280 × 1400. Utsnitt: de øverste åtte av 20 kortene |

Edge-bildene ble tatt med `msedge.exe --headless=new --hide-scrollbars --virtual-time-budget=6000 --window-size=<bredde>,<høyde> --screenshot=<fil> <adresse>` mot appen som allerede kjørte på port 3000. Alle bildene er i desktop-bredde. Mobilvisning er målt og sett gjennom i 360 px, men ikke lagret her.
