@echo off
REM Colors are limited in Windows batch
setlocal enabledelayedexpansion

echo.
echo ========================================
echo Aegis APK Build Automation
echo ========================================
echo.

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo [X] npm is not installed. Please install Node.js and npm.
    exit /b 1
)

REM Check if Java is installed
java -version >nul 2>&1
if errorlevel 1 (
    echo [X] Java is not installed. Please install Java JDK 21.
    exit /b 1
)

REM Step 1: Install Node dependencies
echo [*] Installing Node.js dependencies...
call npm install
if errorlevel 1 (
    echo [X] Failed to install Node dependencies
    exit /b 1
)
echo [OK] Node dependencies installed

REM Step 2: Build React app
echo [*] Building React application...
call npm run build
if errorlevel 1 (
    echo [X] Failed to build React application
    exit /b 1
)
echo [OK] React application built successfully

REM Step 3: Sync Capacitor
echo [*] Syncing Capacitor...
call npx cap sync
if errorlevel 1 (
    echo [X] Failed to sync Capacitor
    exit /b 1
)
echo [OK] Capacitor synced

REM Step 4: Build APK
cd android

echo.
echo [*] Building Android APK...
echo.
echo Choose build type:
echo 1 - Debug APK (unsigned)
echo 2 - Release APK (unsigned)
echo 3 - Release APK (signed)
echo.
set /p choice="Enter choice (1-3): "

if "%choice%"=="1" (
    echo [*] Building Debug APK...
    call .\gradlew.bat assembleDebug
    if errorlevel 1 (
        echo [X] Failed to build Debug APK
        exit /b 1
    )
    echo [OK] Debug APK built successfully!
    echo Location: android\app\build\outputs\apk\debug\app-debug.apk
) else if "%choice%"=="2" (
    echo [*] Building unsigned Release APK...
    call .\gradlew.bat assembleRelease
    if errorlevel 1 (
        echo [X] Failed to build Release APK
        exit /b 1
    )
    echo [OK] Release APK built successfully!
    echo Location: android\app\build\outputs\apk\release\app-release-unsigned.apk
) else if "%choice%"=="3" (
    echo [*] Building signed Release APK...
    if not exist "keystore.jks" (
        echo [X] keystore.jks not found!
        set /p create_key="Do you want to create a new keystore? (y/n): "
        if /i "!create_key!"=="y" (
            echo [*] Creating new keystore...
            call keytool -genkey -v -keystore keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias aegis-key
            if errorlevel 1 (
                echo [X] Failed to create keystore
                exit /b 1
            )
            echo [OK] Keystore created successfully
        ) else (
            echo [X] Keystore is required for signed APK
            exit /b 1
        )
    )
    
    set /p KEYSTORE_PASSWORD="Enter keystore password: "
    set /p KEY_ALIAS="Enter key alias (default: aegis-key): "
    if "%KEY_ALIAS%"==" " set KEY_ALIAS=aegis-key
    set /p KEY_PASSWORD="Enter key password: "
    
    echo [*] Building signed Release APK...
    call .\gradlew.bat assembleRelease
    if errorlevel 1 (
        echo [X] Failed to build signed Release APK
        exit /b 1
    )
    echo [OK] Signed Release APK built successfully!
    echo Location: android\app\build\outputs\apk\release\app-release.apk
) else (
    echo [X] Invalid choice
    exit /b 1
)

echo.
echo [OK] Build process completed!
echo.
pause
