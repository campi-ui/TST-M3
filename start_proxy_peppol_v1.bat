@echo off
title Proxy M3 - PeppolCheck (port 8768)
echo =============================================
echo  Proxy M3 - PeppolCheck
echo  Sert le dossier courant sur le port 8768
echo =============================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0M3_Proxy.ps1"
echo.
echo Le proxy s'est arrete. Appuyez sur une touche pour fermer.
pause >nul