@echo off
rem Publie une nouvelle version du site : glisse weather-advice.zip (sans le dezipper) sur ce fichier.
rem Le dossier data (ta liste, le mode editeur) n'est jamais remplace.
chcp 65001 >nul
cd /d "%~dp0.."
if "%~1"=="" (echo Glisse le fichier weather-advice.zip sur publier_version.bat & pause & exit /b 1)
set PY=python
where py >nul 2>nul && set PY=py -3
%PY% outils\publier.py "%~1"
pause
