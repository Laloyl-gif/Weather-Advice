#!/usr/bin/env python3
"""Weather Advice : mettre le site sur GitHub, puis publier les nouvelles versions.

    première fois :      double-clic sur outils\\premiere_publication.bat
    nouvelle version :   glisser weather-advice.zip (sans le dézipper) sur outils\\publier_version.bat

Le dossier data/ n'est jamais remplacé par le zip : il contient ta liste (publiée par Silencio) et tes
modifications du mode éditeur. Avant chaque envoi, on récupère d'abord ce qui est sur GitHub, pour ne rien écraser.
"""
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEPOT = "Laloyl-gif/Weather-Advice"
GARDER = {".git", "data"}


def git(*args, verifier=True, sortie=False):
    r = subprocess.run(["git", *args], cwd=ICI, capture_output=sortie, text=True)
    if verifier and r.returncode:
        raise SystemExit(f"\ngit {' '.join(args)} : échec. Recopie le message d'erreur ci-dessus et envoie-le à Claude.")
    return r if sortie else r.returncode


def a_git():
    if subprocess.run(["git", "--version"], capture_output=True).returncode:
        raise SystemExit("Git n'est pas installé sur ce PC (il l'est normalement, pour Silencio).")


def origine():
    """Le dépôt GitHub où envoyer (réglé une fois pour toutes)."""
    r = git("remote", "get-url", "origin", verifier=False, sortie=True)
    url = os.environ.get("WA_ORIGINE") or f"https://github.com/{DEPOT}.git"      # WA_ORIGINE : pour les essais
    if r.returncode:
        git("remote", "add", "origin", url)
    elif r.stdout.strip() != url and ("github.com" not in r.stdout or os.environ.get("WA_ORIGINE")):
        git("remote", "set-url", "origin", url)


def recuperer():
    """Ce qui est déjà sur GitHub (ta liste publiée par Silencio, le mode éditeur) passe d'abord sur ce PC."""
    if git("fetch", "origin", verifier=False):
        raise SystemExit("\nImpossible de joindre GitHub : vérifie la connexion et le nom du dépôt "
                         f"(https://github.com/{DEPOT}).")
    return git("rev-parse", "--verify", "--quiet", "origin/main", verifier=False, sortie=True).returncode == 0


def envoyer(message):
    git("add", "-A")
    if git("diff", "--cached", "--quiet", verifier=False) == 0:
        print("Rien de nouveau dans le code : vérification de l'envoi…")
    else:
        git("commit", "-m", message)
    if git("push", "-u", "origin", "main", verifier=False):
        print("\nEnvoi refusé : récupération de ce qui a changé sur GitHub entre-temps, puis nouvel essai…")
        if git("pull", "--rebase", "origin", "main", verifier=False) or git("push", "-u", "origin", "main", verifier=False):
            git("rebase", "--abort", verifier=False)
            raise SystemExit("\nToujours impossible d'envoyer. Recopie le message d'erreur ci-dessus et envoie-le à Claude.")


def version():
    try:
        with open(os.path.join(ICI, "VERSION"), encoding="utf-8") as f:
            return f.read().strip()
    except OSError:
        return "?"


def premiere():
    a_git()
    if not os.path.isfile(os.path.join(ICI, "index.html")):
        raise SystemExit("Lance ce fichier depuis le dossier du site (celui qui contient index.html).")
    if not os.path.isdir(os.path.join(ICI, ".git")):
        git("init", "-b", "main")
    origine()
    if recuperer():
        # le dépôt existe déjà sur GitHub : on garde son historique et son dossier data/, on y pose ces fichiers
        if git("cat-file", "-e", "origin/main:data", verifier=False) == 0:
            shutil.rmtree(os.path.join(ICI, "data"), ignore_errors=True)
            git("checkout", "origin/main", "--", "data")
        git("reset", "--soft", "origin/main")
        git("reset", "--quiet")
    envoyer(f"Weather Advice : version {version()}")
    fin()


def nouvelle_version(fichier):
    a_git()
    if not zipfile.is_zipfile(fichier):
        raise SystemExit("Glisse le fichier weather-advice.zip (sans le dézipper) sur publier_version.bat.")
    if not os.path.isdir(os.path.join(ICI, ".git")):
        raise SystemExit("Ce dossier n'est pas encore relié à GitHub : lance d'abord premiere_publication.bat.")
    origine()
    if git("status", "--porcelain", verifier=False, sortie=True).stdout.strip():
        git("add", "-A")
        git("commit", "-m", "Weather Advice : changements faits sur ce PC", verifier=False)
    if recuperer():
        git("pull", "--rebase", "origin", "main")
    tmp = tempfile.mkdtemp()
    with zipfile.ZipFile(fichier) as z:
        z.extractall(tmp)
    racine = tmp
    while len(os.listdir(racine)) == 1 and os.path.isdir(os.path.join(racine, os.listdir(racine)[0])):
        racine = os.path.join(racine, os.listdir(racine)[0])            # le dossier weather-advice/ du zip
    if not os.path.isfile(os.path.join(racine, "index.html")) or not os.path.isfile(os.path.join(racine, "app.js")):
        raise SystemExit("Ce zip ne contient pas Weather Advice (index.html introuvable).")
    for nom in os.listdir(ICI):
        if nom not in GARDER:
            chemin = os.path.join(ICI, nom)
            shutil.rmtree(chemin) if os.path.isdir(chemin) else os.remove(chemin)
    for nom in os.listdir(racine):
        a, b = os.path.join(racine, nom), os.path.join(ICI, nom)
        if nom in GARDER and os.path.exists(b):
            continue
        shutil.copytree(a, b) if os.path.isdir(a) else shutil.copyfile(a, b)
    shutil.rmtree(tmp, ignore_errors=True)
    envoyer(f"Weather Advice : version {version()}")
    fin()


def fin():
    nom = DEPOT.split("/")
    print(f"\nPublié (version {version()}).")
    print(f"Le site se met à jour d'ici 1 à 2 minutes : https://{nom[0].lower()}.github.io/{nom[1]}/")
    print(f"Si c'est la première fois : sur GitHub, Settings > Pages > Source « Deploy from a branch », branche main, dossier / (root).")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--premiere":
        premiere()
    elif len(sys.argv) > 1:
        nouvelle_version(sys.argv[1])
    else:
        raise SystemExit(__doc__)
