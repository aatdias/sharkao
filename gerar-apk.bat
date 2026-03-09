@echo off
cd /d C:\Users\marketplace\Documents\antigravity\app

echo ============================================
echo   GERADOR DE APK - SHARKAO APP
echo ============================================
echo.

echo PASSO 1: Login...
npx eas-cli login
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERRO no login! Tente novamente.
    pause
    exit /b 1
)

echo.
echo PASSO 2: Gerando APK na nuvem (10-15 min)...
echo.
npx eas-cli build -p android --profile preview
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERRO no build! Veja a mensagem acima.
    pause
    exit /b 1
)

echo.
echo Copie o link acima e abra no celular!
pause
