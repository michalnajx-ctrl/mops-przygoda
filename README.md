# Mops Przygoda 🐶

Kolorowa platformówka 2D na Androida dla dzieci (ok. 10 lat). Gruby, zadziorny mops biega, skacze, zbiera kości i smakołyki, a po zjedzeniu turbo-kiełbaski zamienia się w toczącego się turbomopsa.

- Bez reklam, bez zakupów w aplikacji, bez przemocy: wrogowie po prostu znikają w chmurce.
- Działa całkowicie offline. Aplikacja nie ma nawet uprawnienia INTERNET.
- Orientacja pozioma, sterowanie dotykowe: drążek po lewej, a po prawej przyciski SKOK i HAU!

## Silnik i dlaczego

**Phaser 3 (TypeScript) + Vite, opakowane w natywną aplikację Androida przez Capacitor 7.**

| Kryterium | Phaser + Capacitor | Godot 4 | Unity |
|---|---|---|---|
| Rozmiar APK | ok. 4 MB | ok. 30 MB | ok. 40 MB i więcej |
| Testy | od razu w przeglądarce Chrome, także w emulacji telefonu | edytor lub telefon | edytor lub telefon |
| Grafika i dźwięk | rysowane i syntezowane w kodzie, bez plików i licencji | wymaga plików graficznych | wymaga plików graficznych |
| Licencja | MIT, za darmo | MIT, za darmo | płatna powyżej progu przychodu |
| 2D, 60 kl./s | WebGL; prosta gra 2D ma duży zapas | natywnie | natywnie |

Godot też byłby dobrym wyborem. Phaser wygrał tym, że cały projekt to zwykły kod (łatwo go rozwijać i przeglądać), działa w Chrome bez instalowania edytora, a do zbudowania APK wystarczy Android Studio.

## Struktura projektu

```
index.html              strona startowa gry (ekran „obróć telefon”)
src/
  main.ts               konfiguracja Phasera (720 px wysokości, szerokość według proporcji ekranu)
  game/
    config.ts           stałe fizyki, czcionki, styl tekstu
    textures.ts         CAŁA grafika rysowana w kodzie: mops (11 klatek), skórki, wrogowie, boss, kafelki, tła, UI
    audio.ts            syntezator Web Audio: efekty (chrumk, psik, sapanie, hau) i melodie dla każdego świata
    controls.ts         wspólny stan sterowania dotykowego
    save.ts             zapis postępu w pamięci telefonu (localStorage)
    ui.ts               przyciski, panele, przełączniki
  levels/builder.ts     konstruktor poziomów (API do projektowania)
  levels/levels.ts      świat 1 (poziomy 1–3), nazwy i rejestr wszystkich 15
  levels/world2-5.ts    światy 2–5 (poziomy 4–15)
  game/bosses.ts        bossowie i ich wzory ruchu
  game/art.ts           grafika światów 2–5 (motywy, wrogowie, bossowie)
  scenes/
    MenuScenes.ts       Boot, ekran tytułowy, mapa świata, szafa ze skórkami
    GameScene.ts        rozgrywka: fizyka mopsa, wrogowie, boss, przedmioty, cząsteczki
    HudScene.ts         serduszka, kości, smakołyki, drążek i przyciski, pauza, wyniki
android/                natywny projekt Androida (Capacitor)
scripts/build-apk.ps1   jedno polecenie: build + sync + APK
docs/ANDROID.md         instrukcja krok po kroku: budowa APK i instalacja na telefonie
```

## Uruchomienie w przeglądarce (do testów)

```powershell
npm install
npm run dev
```

Otwórz http://localhost:5173. Na komputerze steruj strzałkami, SPACJĄ (skok) i X (hau). Dodaj `?touch=1` do adresu, żeby zobaczyć sterowanie dotykowe.

## Budowa APK

Zobacz **[docs/ANDROID.md](docs/ANDROID.md)**. W skrócie: `npm install`, potem `npm run android:apk`, a plik pojawi się w `build-output/MopsPrzygoda-debug.apk`.

## Co jest w grze (v0.2.0)

Pełna gra: 15 poziomów w 5 światach, a na końcu każdego świata boss z czytelnym wzorem ruchu. Każdy boss najpierw pokazuje „!”, potem atakuje, a potem jest chwilę oszołomiony i wtedy trzeba skoczyć mu na głowę.

| Świat | Poziomy | Nowości | Boss |
|---|---|---|---|
| 1. Łąka | 1–3 (nauka, bez utraty serc) | bieg, skok, pudełka, deski, wrogowie, HAU!, turbo | Król Ślimaków |
| 2. Las | 4–6 | jeże z kolcami (HAU! je usypia), nietoperze, kolce, chmurki poziome i pionowe | Sowa Bubu |
| 3. Jaskinia | 7–9 | kruszące się deski, iskierki, trampoliny, szybsi wrogowie | Kret Wielkopazur |
| 4. Lodowa Kraina | 10–12 | śliski lód, pingwiny, wąskie słupki, precyzyjne skoki | Pingwin Szef |
| 5. Zamek | 13–15 | wszystko naraz: najtrudniejsze skoki | Smok Kluseczek (4 trafienia) |

- 3 serduszka (aktywne od świata 2), punkty kontrolne, 1–3 gwiazdki (meta, 70% kości, 3 smakołyki), mapa 5 światów z odblokowywaniem, zapis postępu.
- Szafa: czapka kucharza (2★), peleryna bohatera (5★), fajne okulary (9★), czapka urodzinowa (16★), kapelusz czarodzieja (26★), korona króla (38★).
- Muzyka dla każdego świata i dla bossów. Wszystko jest generowane w kodzie, więc gra działa offline.

## Testowanie bossów

Dodaj do adresu `?bosstest=owl` (albo `mole`, `penguin`, `dragon`), żeby w poziomie 3 pojawił się wybrany boss.
