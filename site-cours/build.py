#!/usr/bin/env python3
"""Construit le contenu du site à partir des cours en Markdown.

Usage (depuis la racine du dépôt, là où se trouvent les dossiers cours-*) :

    python3 site-cours/build.py

Le script :
  - lit les fichiers .md des cours (jamais le dossier enseignant/) ;
  - copie les images et fichiers référencés dans site-cours/contenu/ ;
  - écrit site-cours/contenu.js, chargé par index.html.

Pour ajouter un cours (Cloud AWS, MLOps...), créez son dossier puis
remplissez le champ "dossier" de sa ligne dans COURS ci-dessous.
"""
import json
import re
import shutil
from pathlib import Path

SITE = Path(__file__).resolve().parent
RACINE = SITE.parent
CONTENU = SITE / "contenu"

COURS = [
    {"id": "devops-git", "dossier": "cours-devops-git", "saison": 1, "emoji": "☕",
     "titre": "Agilité, Git & DevOps", "duree": "15h",
     "resume": "Le DevOps et l'Agilité, VS Code, Git, GitHub, puis une vraie application de données avec Streamlit, DuckDB et dbt."},
    {"id": "snowflake-m1", "dossier": "cours-architecture-data-snowflake-m1", "saison": 2, "emoji": "❄️",
     "titre": "Architecture data & Snowflake (M1)", "duree": "15h",
     "resume": "Partie 1, en Master 1 : données et BI, modélisation d'entrepôt, Snowflake, chargement massif et Streamlit dans Snowflake."},
    {"id": "snowflake-m2", "dossier": "cours-architecture-data-snowflake-m2", "saison": 2, "emoji": "🏔️",
     "titre": "Architecture data & Snowflake (M2)", "duree": "15h",
     "resume": "Partie 2, en Master 2 : remise à niveau, pipelines automatisés, architecture médaillon, IA avec Cortex et DataOps."},
    {"id": "aws", "dossier": None, "saison": 3, "emoji": "☁️", "titre": "Cloud AWS", "duree": "",
     "resume": "Les services cloud d'AWS au service de DataCafé : stockage, calcul, réseau et sécurité."},
    {"id": "mlops", "dossier": None, "saison": 4, "emoji": "🤖", "titre": "MLOps", "duree": "",
     "resume": "Entraîner, déployer et surveiller des modèles de machine learning comme du vrai logiciel."},
]

# Annexes, dans l'ordre d'affichage, avec leur libellé court
ANNEXES = {
    "FIL-ROUGE": ("🧵", "Le fil rouge"),
    "MEMO-GIT": ("📋", "Antisèche Git"),
    "MEMO-SNOWFLAKE": ("📋", "Antisèche Snowflake"),
    "GLOSSAIRE": ("📖", "Glossaire"),
    "CONNEXION-SNOWFLAKE": ("🔐", "Se connecter à Snowflake"),
}

# Projets d'évaluation : jamais publiés, même si le fichier est encore sur le PC
NON_PUBLIES = {"exercice_evaluation", "data-project", "PROJET-M1", "PROJET-LINKEDIN"}

LIEN = re.compile(r"(!?)\[([^\]]*)\]\(([^)\s]+)(\s+\"[^\"]*\")?\)")


def slug_page(nom):
    return re.sub(r"[^a-z0-9]+", "-", nom.lower()).strip("-")


def nettoie(texte):
    """Retire les marques Markdown simples d'un titre."""
    texte = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texte)
    texte = re.sub(r"[*`]", "", texte)
    return re.sub(r"(?<![^\W_])_|_(?![^\W_])", "", texte).strip()


def retire_section_enseignant(md):
    """Supprime la section « Espace enseignant » des README (corrigés non publiés)."""
    return re.sub(r"\n## [^\n]*[Ee]space enseignant.*?(?=\n## |\n---\n|\Z)", "\n", md, flags=re.S)


def meta(md, nom):
    titre = next((l[2:] for l in md.splitlines() if l.startswith("# ")), nom)
    titre = nettoie(titre)
    duree = re.search(r"⏱️ \*\*Durée[^|]*\*\*\s*\|\s*([^|\n]+)", md)
    badge = re.search(r"🏅 \*\*(?:Titre à décrocher|Badge du chapitre)\*\*\s*\|\s*([^|\n]+)", md)
    episode = re.search(r"^> \*\*🎬 ([^*]+)\*\*", md, re.M)
    d = nettoie(duree.group(1)) if duree else ""
    d = re.split(r"[,(:]| en ", d)[0].strip()
    return {
        "titre": titre,
        "duree": d,
        "badge": nettoie(badge.group(1)) if badge else "",
        "episode": nettoie(episode.group(1)).rstrip(" :") if episode else "",
    }


def copie_fichiers(md, src_dir, dest_dir):
    """Copie les fichiers locaux référencés (images, scripts, pages web)."""
    for m in LIEN.finditer(md):
        cible = m.group(3).split("#")[0]
        if not cible or re.match(r"^[a-z]+:", cible) or cible.endswith(".md"):
            continue
        if "enseignant" in cible or cible.startswith(".."):
            continue
        src = (src_dir / cible).resolve()
        if src.is_file() and src_dir.resolve() in src.parents:
            dest = dest_dir / src.relative_to(src_dir.resolve())
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dest)


def main():
    if CONTENU.exists():
        shutil.rmtree(CONTENU)
    CONTENU.mkdir(parents=True)
    donnees = {"cours": [], "pages": {}}

    for c in COURS:
        entree = {k: v for k, v in c.items() if k != "dossier"}
        entree["disponible"] = bool(c["dossier"] and (RACINE / c["dossier"]).is_dir())
        entree["dossier"] = c["dossier"]
        entree["chapitres"], entree["annexes"] = [], []
        if entree["disponible"]:
            src = RACINE / c["dossier"]
            dest = CONTENU / c["dossier"]
            for f in sorted(src.glob("*.md")):
                nom = f.stem
                if nom in NON_PUBLIES:
                    continue
                md = f.read_text(encoding="utf-8")
                if nom == "README":
                    md = retire_section_enseignant(md)
                copie_fichiers(md, src, dest)
                cle = f"{c['id']}/{nom}"
                page = {"cours": c["id"], "fichier": f.name, "slug": slug_page(nom), "md": md, **meta(md, nom)}
                if re.match(r"^\d+\.", nom):
                    page["type"] = "chapitre"
                    page["numero"] = int(nom.split(".")[0])
                    entree["chapitres"].append(cle)
                elif nom == "README":
                    page["type"] = "presentation"
                    entree["presentation"] = cle
                else:
                    page["type"] = "annexe"
                    emo, court = ANNEXES.get(nom, ("📄", page["titre"]))
                    page["emoji"], page["court"] = emo, court
                    entree["annexes"].append(cle)
                donnees["pages"][cle] = page
            entree["chapitres"].sort(key=lambda k: donnees["pages"][k]["numero"])
            ordre = list(ANNEXES)
            entree["annexes"].sort(key=lambda k: ordre.index(k.split("/")[1]) if k.split("/")[1] in ordre else 99)
        donnees["cours"].append(entree)

    js = "window.COURS_DATA = " + json.dumps(donnees, ensure_ascii=False) + ";\n"
    (SITE / "contenu.js").write_text(js, encoding="utf-8")
    nb = len(donnees["pages"])
    taille = sum(p.stat().st_size for p in CONTENU.rglob("*") if p.is_file())
    print(f"{nb} pages, contenu.js {len(js)//1024} Ko, fichiers copiés {taille//1024} Ko")


if __name__ == "__main__":
    main()
