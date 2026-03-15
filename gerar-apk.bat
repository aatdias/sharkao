@echo off
setlocal
cd /d %~dp0

echo ============================================
echo   GERADOR DE APK v1.1.1 - SHARKAO APP
echo ============================================
echo.

if not exist google-services.json (
    echo [ERRO] O arquivo google-services.json nao foi encontrado!
    echo Por favor, coloque-o nesta pasta antes de continuar.
    pause
    exit /b 1
)

echo PASSO 1: Verificando login do Expo...
call npx eas whoami
if %ERRORLEVEL% NEQ 0 (
    echo [AVISO] Voce nao parece estar logado. Iniciando login...
    call npx eas login
)

echo.
echo PASSO 2: Iniciando build do APK (Preview)...
echo IMPORTANTE: Se perguntar sobre a "Android Key" ou "Keystore", responda "Yes" para gerar uma nova.
echo.

call npx eas build -p android --profile preview

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERRO] O build falhou! Verifique as mensagens acima.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   BUILD CONCLUIDO COM SUCESSO!
echo   Copie o link acima e abra no seu celular.
echo ============================================
pause
