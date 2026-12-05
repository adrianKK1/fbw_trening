# FBW Trening

Aplikacja (PWA) z planem treningowym FBW – Trening A1 / B1, tygodnie 1–9.

- ciężar, notatki i odhaczenie przy każdym ćwiczeniu, osobno dla każdego tygodnia
- podpowiedź ciężaru z poprzedniego tygodnia i historia progresji
- filmy z ćwiczeniami osadzone w aplikacji, wyciszone – muzyka w słuchawkach gra dalej
- minutnik przerwy, zasady planu, kopia zapasowa danych (plik JSON)
- działa offline po dodaniu do ekranu głównego

Dane zapisują się tylko w przeglądarce telefonu (localStorage).

## Uruchomienie lokalnie

```
python -m http.server 8765
```

i otwórz http://localhost:8765

## Zmiany w planie

Plan jest w `data.js`. Po każdej zmianie plików podbij wersję `CACHE` w `sw.js`,
żeby telefon pobrał nową wersję.
