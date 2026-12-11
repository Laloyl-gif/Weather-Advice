@echo off
rem Met le site Weather Advice sur GitHub la premiere fois (depot Laloyl-gif/Weather-Advice).
rem Double-clic sur ce fichier : il garde ta liste deja publiee par Silencio (dossier data).
chcp 65001 >nul
cd /d "%~dp0.."
set PY=python
where py >nul 2>nul && set PY=py -3
%PY% outils\publier.py --premiere
pause
