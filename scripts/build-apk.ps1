param(
    [switch]$SkipWebBuild
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot

function Get-JavaMajorVersion {
    param([string]$JavaHomePath)
    $javaExe = Join-Path $JavaHomePath "bin\java.exe"
    if (-not (Test-Path $javaExe)) { return $null }
    $verLine = (& cmd /c "`"$javaExe`" -version 2>&1" | Select-Object -First 1)
    if ($verLine -match '"(\d+)') {
        return [int]$Matches[1]
    }
    return $null
}

try {
    # Gradle 8.11.1 (Capacitor 7 / AGP 8.7.2) wymaga JDK 17-23.
    # Nowsze Android Studio dostarcza JBR 25, ktore powoduje blad major version 69 w Gradle 8.11.1.
    $candidates = @()
    $jbrStudio = "C:\Program Files\Android\Android Studio\jbr"
    if (Test-Path $jbrStudio) { $candidates += $jbrStudio }
    $jdksDir = Join-Path $env:USERPROFILE ".jdks"
    if (Test-Path $jdksDir) {
        $candidates += (Get-ChildItem $jdksDir -Directory | Sort-Object Name -Descending | ForEach-Object { $_.FullName })
    }
    if ($env:JAVA_HOME) { $candidates += $env:JAVA_HOME }

    $selectedJdk = $null
    foreach ($cand in $candidates) {
        $major = Get-JavaMajorVersion -JavaHomePath $cand
        if ($major -ge 17 -and $major -le 23) {
            $selectedJdk = $cand
            break
        }
    }

    if (-not $selectedJdk) {
        if (Test-Path $jbrStudio) {
            $selectedJdk = $jbrStudio
            Write-Warning "Znaleziono tylko '$jbrStudio' (JDK $(Get-JavaMajorVersion $jbrStudio)), Gradle 8.11.1 moze wymagac JDK 17-21."
        } else {
            throw "Nie znaleziono kompatybilnego JDK 17-21 (sprawdzono Android Studio JBR oraz '$jdksDir')."
        }
    }

    $env:JAVA_HOME = $selectedJdk
    $env:Path = "$selectedJdk\bin;$env:Path"
    Write-Host "==> Uzywane JDK (JAVA_HOME): $selectedJdk (Java $(Get-JavaMajorVersion $selectedJdk))" -ForegroundColor DarkCyan

    $sdkPath = if ($env:ANDROID_HOME) { $env:ANDROID_HOME }
               elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT }
               else { Join-Path $env:LOCALAPPDATA "Android\Sdk" }

    if (-not (Test-Path $sdkPath)) {
        throw "Nie znaleziono Android SDK w '$sdkPath'."
    }
    $env:ANDROID_HOME = $sdkPath
    $env:ANDROID_SDK_ROOT = $sdkPath

    $localProps = Join-Path $projectRoot "android\local.properties"
    if (-not (Test-Path $localProps)) {
        $escapedSdk = $sdkPath.Replace('\', '\\').Replace(':', '\:')
        Set-Content -Path $localProps -Value "sdk.dir=$escapedSdk" -Encoding ASCII
    }

    if (-not $SkipWebBuild) {
        Write-Host "==> Budowanie aplikacji webowej (npm run build)..." -ForegroundColor Cyan
        npm run build
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    } else {
        Write-Host "==> Pominieto npm run build (-SkipWebBuild)." -ForegroundColor Yellow
    }

    Write-Host "==> Synchronizacja Capacitor (npx cap sync android)..." -ForegroundColor Cyan
    npx cap sync android
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    Write-Host "==> Budowanie APK (gradlew.bat assembleDebug)..." -ForegroundColor Cyan
    Push-Location (Join-Path $projectRoot "android")
    try {
        & .\gradlew.bat assembleDebug
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    } finally {
        Pop-Location
    }

    $sourceApk = Join-Path $projectRoot "android\app\build\outputs\apk\debug\app-debug.apk"
    if (-not (Test-Path $sourceApk)) {
        throw "Nie znaleziono wygenerowanego pliku APK: $sourceApk"
    }

    $outputDir = Join-Path $projectRoot "build-output"
    if (-not (Test-Path $outputDir)) {
        New-Item -ItemType Directory -Path $outputDir | Out-Null
    }

    $destApk = Join-Path $outputDir "MopsPrzygoda-debug.apk"
    Copy-Item -Path $sourceApk -Destination $destApk -Force

    $sizeBytes = (Get-Item $destApk).Length
    $sizeMb = [math]::Round($sizeBytes / 1MB, 2)
    Write-Host "==> Gotowe! APK: $destApk ($sizeMb MB / $sizeBytes B)" -ForegroundColor Green
} finally {
    Pop-Location
}
