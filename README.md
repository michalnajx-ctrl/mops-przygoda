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
    audio.ts            syntezator Web Audio: efekty (chrumk, psik, sapanie, hau) i 3 wesołe melodie
    controls.ts         wspólny stan sterowania dotykowego
    save.ts             zapis postępu w pamięci telefonu (localStorage)
    ui.ts               przyciski, panele, przełączniki
  levels/levels.ts      konstruktor poziomów i definicje leveli 1–3 + nazwy wszystkich 15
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

## Co jest w tej wersji

- Świat 1 „Łąka”: 3 poziomy nauki bez utraty serc (spadnięcie albo wpadnięcie na wroga tylko cofa mopsa).
  1. Słoneczna Łąka: bieganie, skok, pudełka z łapką, deski, punkt kontrolny.
  2. Kwietne Wzgórza: przyjaźni wrogowie (ślimak, biedronka), skakanie po głowach, HAU! usypia wrogów, turbo-kiełbaska i skrzynki.
  3. Ogród Króla Ślimaków: pszczółki, ruchome chmurki i boss z czytelnym wzorem (pełznie, ostrzega „!”, sunie w muszli, jest oszołomiony, a wtedy trzeba skoczyć mu na głowę 3 razy).
- 3 serduszka (aktywne od świata 2), punkty kontrolne, 1–3 gwiazdki (meta, 70% kości, 3 smakołyki), mapa 5 światów z odblokowywaniem, zapis postępu.
- Szafa: czapka kucharza (2★), peleryna bohatera (4★), fajne okulary (6★), korona (9★).

## Plan dalej

Światy 2–5 (Las, Jaskinia, Lodowa Kraina, Zamek), kolce, szybsi wrogowie, ruchome platformy pionowe, nowi bossowie: Sowa Bubu, Kret Wielkopazur, Pingwin Szef, Smok Kluseczek.
