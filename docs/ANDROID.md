# Mops Przygoda — jak zbudować i zainstalować grę na Androidzie

**Technologia gry:** gra jest napisana w silniku **Phaser 3 (TypeScript) + Vite** i opakowana w natywny projekt Androida za pomocą **Capacitor 7** *(to nie jest projekt Godot ani Unity)*. Gra działa całkowicie **offline** (nie wymaga dostępu do internetu, nie ma reklam ani śledzenia).

Ta instrukcja prowadzi krok po kroku — nie musisz programować na co dzień, żeby z niej skorzystać.

---

## 1. Co zainstalować na komputerze

Zanim zaczniesz, zainstaluj dwa (opcjonalnie trzy) darmowe programy:

1. **Node.js (wersja LTS)** — środowisko potrzebne do zbudowania gry.
   - Pobierz z: https://nodejs.org/ (wybierz duży przycisk **LTS**).
   - Zainstaluj z domyślnymi ustawieniami (klikaj *Next*).
2. **Android Studio** — oficjalny program Google do budowania aplikacji na Androida (zawiera w sobie **JDK/JBR** oraz **Android SDK**).
   - Pobierz z: https://developer.android.com/studio
   - Podczas pierwszego uruchomienia przejdź kreator instalacji (*Standard*), aby automatycznie pobrał **Android SDK** i **Android SDK Platform-Tools** (`adb`).
3. **Git** *(opcjonalnie)* — potrzebny tylko, jeśli pobierasz kod projektu przez `git clone` zamiast z gotowego folderu/archiwum ZIP.
   - Pobierz z: https://git-scm.com/

### Jak sprawdzić, czy wszystko jest zainstalowane?

Otwórz **PowerShell** (kliknij menu Start, wpisz `PowerShell` i uruchom) oraz wpisz po kolei poniższe polecenia:

```powershell
node -v
npm -v
```
- Jeśli zobaczysz numery wersji (np. `v22.x.x` i `10.x.x`), **Node.js i npm działają poprawnie**.
- Jeśli instalowałeś też Gita, możesz sprawdzić go poleceniem:
  ```powershell
  git --version
  ```
- Aby sprawdzić **Android Studio i Android SDK**, upewnij się, że na dysku istnieje folder SDK:
  ```powershell
  Test-Path "$env:LOCALAPPDATA\Android\Sdk"
  ```
  Wynik `True` oznacza, że Android SDK jest zainstalowane.

---

## 2. Jak zbudować plik APK (dwie metody do wyboru)

Otwórz **PowerShell** w folderze projektu (np. kliknij prawym przyciskiem myszy wewnątrz folderu `Mops gra` przytrzymując `Shift` i wybierz **Otwórz w terminalu** / **Otwórz okno programu PowerShell tutaj**).

Najpierw **jednorazowo** pobierz biblioteki projektu:

```powershell
npm install
```

Następnie wybierz **Ścieżkę A** (najszybsza) albo **Ścieżkę B** (przez okno Android Studio).

---

### Ścieżka A: Jedno polecenie skryptem (najszybciej)

Wpisz w PowerShell w folderze projektu:

```powershell
npm run android:apk
```

Skrypt [scripts/build-apk.ps1](../scripts/build-apk.ps1) zrobi wszystko automatycznie:
1. Dobierze właściwą wersję Javy (JDK 17–23) tylko na czas budowania.
2. Zbuduje grę webową (`npm run build`).
3. Skopiuje grę do projektu Androida (`npx cap sync android`).
4. Zbuduje plik instalacyjny APK (`gradlew.bat assembleDebug`).
5. Zapisze gotowy plik w folderze:
   **`build-output\MopsPrzygoda-debug.apk`**

---

### Ścieżka B: Przez Android Studio (krok po kroku w oknie programu)

Jeśli wolisz wyklikać plik APK w Android Studio:

1. W PowerShell w folderze projektu wpisz po kolei:
   ```powershell
   npm install
   npm run build
   npx cap sync android
   npx cap open android
   ```
   *(Jeśli `npx cap open android` nie otworzy okna, uruchom Android Studio ręcznie, wybierz **File > Open** i wskaż podfolder **`android`** wewnątrz folderu projektu.)*
2. **Poczekaj na Gradle sync:** na dole okna Android Studio zobaczysz pasek postępu (*Gradle sync* / *Indexing*). Poczekaj, aż zniknie i pojawi się komunikat o zakończeniu bez błędów (przy pierwszym uruchomieniu może to potrwać kilka minut).
3. Z górnego menu wybierz:
   **Build > Build App Bundle(s) / APK(s) > Build APK(s)**
4. Gdy budowanie się zakończy, w prawym dolnym rogu pojawi się powiadomienie *APK(s) generated successfully* z linkiem **locate**.
5. Gotowy plik znajdziesz pod ścieżką:
   **`android\app\build\outputs\apk\debug\app-debug.apk`**

---

## 3. Jak zainstalować grę na telefonie z Androidem

### Metoda 1: Przez kabel USB (adb lub przycisk Run w Android Studio)

#### Krok 1: Włącz „Opcje programisty” i „Debugowanie USB” na telefonie
1. Na telefonie otwórz **Ustawienia**.
2. Wejdź w **Informacje o telefonie** (czasem: *System > Informacje o telefonie* albo *Informacje o oprogramowaniu*).
3. Znajdź pozycję **Numer kompilacji** (*Build number*) i dotknij jej **7 razy** z rzędu — zobaczysz komunikat *„Jesteś teraz programistą!”* (może być potrzebny PIN ekranu).
4. Cofnij się do **Ustawienia > System > Opcje programisty** (na części telefonów: na dole listy **Ustawienia**).
5. Włącz przełącznik **Debugowanie USB** (*USB debugging*).
6. Podłącz telefon kablem USB do komputera. Na ekranie telefonu wyskoczy okno **„Zezwolić na debugowanie USB?”** — zaznacz *Zawsze zezwalaj z tego komputera* i kliknij **Zezwól**.

#### Krok 2a: Instalacja przyciskiem Run w Android Studio
1. W Android Studio na górnym pasku obok przycisku zielonego trójkąta **Run** (`▶`) powinna pojawić się nazwa Twojego telefonu.
2. Kliknij zielony przycisk **Run (`▶`)** — Android Studio zainstaluje grę i od razu ją uruchomi na telefonie.

#### Krok 2b: Instalacja jednym poleceniem `adb` w PowerShell
1. Sprawdź, czy komputer widzi telefon:
   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices
   ```
   Na liście powinien widnieć identyfikator telefonu ze słowem `device` obok (nie `unauthorized`).
2. Zainstaluj plik APK (z Ścieżki A lub B):
   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r build-output\MopsPrzygoda-debug.apk
   ```
   *(Jeśli budowałeś Ścieżką B, podmień ścieżkę na `android\app\build\outputs\apk\debug\app-debug.apk`.)*

---

### Metoda 2: Bez kabla `adb` (skopiowanie pliku APK na telefon)

1. Skopiuj plik `MopsPrzygoda-debug.apk` (lub `app-debug.apk`) na telefon — np. podłączając telefon jako pamięć USB, wysyłając plik na swój Dysk Google albo przez komunikator/e-mail.
2. Na telefonie otwórz aplikację **Pliki** (*Files* / menedżer plików) i znajdź skopiowany plik `.apk`.
3. Dotknij pliku, aby rozpocząć instalację.
4. Android zablokuje pierwszą próbę i wyświetli komunikat bezpieczeństwa. Kliknij **Ustawienia** w tym komunikacie i włącz **Zezwalaj z tego źródła** (*Instaluj nieznane aplikacje*).
5. Wróć strzałką i dotknij **Zainstaluj**. Po chwili gra **Mops Przygoda** pojawi się na ekranie głównym.

---

## 4. Jak uruchomić grę w emulatorze (bez telefonu)

1. W **Android Studio** otwórz **Device Manager** (ikona telefonu po prawej stronie lub *Tools > Device Manager*).
2. Kliknij **▶** przy dowolnym wirtualnym telefonie (np. `Medium_Phone_API_37.0`) albo utwórz nowy przyciskiem **+**.
3. Gdy wirtualny telefon w pełni się uruchomi, możesz:
   - kliknąć **Run (`▶`)** w Android Studio, **lub**
   - przeciągnąć plik `build-output\MopsPrzygoda-debug.apk` myszką bezpośrednio na okno emulatora, **lub**
   - zainstalować go z PowerShell:
     ```powershell
     & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r build-output\MopsPrzygoda-debug.apk
     ```

---

## 5. Najczęstsze problemy i szybkie rozwiązania

- **Zła wersja Javy (np. błąd `Unsupported class file major version 69` albo `Java 1.8 is too old`):**
  - Domyślna `java` w systemie Windows bywa za stara (1.8), a najnowsze Android Studio dostarcza JBR w wersji 25, z którą Gradle 8.11.1 (używany przez Capacitor 7) jeszcze nie współpracuje.
  - **Rozwiązanie:** Użyj `npm run android:apk` — skrypt automatycznie dobiera kompatybilne JDK 17–23 (np. z `%USERPROFILE%\.jdks\jbr-21.0.11`). Jeśli budujesz przez Android Studio i widzisz błąd wersji Javy, wejdź w **File > Settings > Build, Execution, Deployment > Build Tools > Gradle** i w polu **Gradle JDK** wybierz wersję **17** lub **21** (możesz ją tam pobrać jednym kliknięciem: *Download JDK*).

- **Brak Android SDK / błąd `SDK location not found`:**
  - Otwórz Android Studio raz i dokończ kreator instalacji, albo wejdź w **File > Settings > Languages & Frameworks > Android SDK** i zainstaluj najnowszą platformę Android (np. API 35) oraz w zakładce **SDK Tools** zaznacz **Android SDK Platform-Tools**.
  - Upewnij się, że plik `android\local.properties` wskazuje właściwy folder, np.:
    ```properties
    sdk.dir=C\:\\Users\\TWOJA_NAZWA\\AppData\\Local\\Android\\Sdk
    ```

- **Telefon nie jest widoczny w `adb devices` (albo ma status `unauthorized`):**
  - Odłącz i podłącz kabel USB (najlepiej inny kabel z transmisją danych, nie tylko do ładowania).
  - Na ekranie odblokowanego telefonu sprawdź, czy nie czeka okienko **„Zezwolić na debugowanie USB?”** i kliknij **Zezwól**.
  - W panelu powiadomień telefonu zmień tryb USB na **Przesyłanie plików (MTP)**.
  - Jeśli nadal go nie widać, zrestartuj usługę `adb`:
    ```powershell
    & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" kill-server
    & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" start-server
    & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices
    ```
