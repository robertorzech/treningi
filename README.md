# Treningi

Aplikacja na telefon (PWA) z planem trzech treningów po 60 minut, w stylu crossfit/hyrox, na sprzęt domowy: brama, ławka, sztanga 20 kg i 65 kg talerzy, gumy, kółko, skakanka, TRX, drążek.

| Część | Czas |
|---|---|
| Rozgrzewka | 8 min |
| Siła | 25 min |
| Kondycja | 15 min |
| Core | 8 min |
| Rozciąganie | 4 min |

- **A:** przysiad, wyciskanie płaskie
- **B:** martwy ciąg, podciąganie
- **C:** przysiad przedni, wyciskanie skośne, wiosłowanie, mini-Hyrox

Cykl trwa 4 tygodnie, czwarty jest lżejszy. Kondycja ma dwie wersje na zmianę. Po komplecie górnej liczby powtórzeń aplikacja podnosi ciężar. Ćwiczenia są dobrane tak, żeby oszczędzać kolana.

Historia zapisuje się w przeglądarce telefonu. Po włączeniu synchronizacji w Ustawieniach trafia też do pliku `treningi.json` w twoim **prywatnym** repo, wspólnego dla wszystkich urządzeń. Potrzebny jest fine-grained token GitHub z dostępem tylko do tego repo i uprawnieniem Contents: Read and write. Token zostaje na urządzeniu.

## Zmiana planu

Ćwiczenia, serie i ciężary startowe są w `src/lib/plan.ts`.

Rysunki ćwiczeń są własne, zapisane jako pozy w `src/lib/figures.ts`.

## Uruchomienie

```bash
npm install
npm run dev
npm test
npm run build
```

## Publikacja

Workflow `deploy.yml` publikuje aplikację na GitHub Pages po pushu do `main`, ale tylko gdy repo jest publiczne. Wcześniej ustaw Settings → Pages → Source: **GitHub Actions**.
