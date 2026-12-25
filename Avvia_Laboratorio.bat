@echo off
cd /d "%~dp0"
echo.
echo DR. RUMANS - AFTERHOURS - LABORATORIO V7
echo Apri http://127.0.0.1:8781 nel browser.
echo Lascia aperto questo terminale. Per fermare il server premi Ctrl+C.
echo.
python -m http.server 8781 --bind 127.0.0.1
pause
