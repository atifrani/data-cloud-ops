# 🧵 Le fil rouge de la saison 1 : le projet `datacafe`

> Un seul projet, qui grandit de chapitre en chapitre. À la fin de la saison, vous aurez construit **la plateforme data de DataCafé** : des données de ventes, une application web, des requêtes SQL et un pipeline de transformation testé, le tout versionné avec Git et partagé sur GitHub.

## La règle du jeu

- Chaque chapitre est une **mission** avec un **livrable** concret, annoncé dès la première page.
- Le livrable de chaque chapitre est le **point de départ** du suivant : ne supprimez rien !
- Le projet vit dans **un seul dossier** : `~/cours-devops/datacafe`.
- Chaque étape d'un chapitre suit le même déroulé :

```mermaid
flowchart LR
    E["👀 Exemple commenté<br/>(avec le résultat attendu)"] --> A["🛠️ À vous<br/>(on fait varier l'exemple)"] --> V["✅ Vérification<br/>(je sais si j'ai réussi)"]
```

La théorie tient dans des encadrés **🎤 L'essentiel** courts, placés juste avant l'exemple qui s'en sert.

## Le projet chapitre par chapitre

| Chapitre | Mission | Ce que vous ajoutez au projet | Version | Étape DevOps |
|---|---|---|---|---|
| **1 · DevOps** | Comprendre la panne de lancement du site et proposer un plan DevOps | Aucun fichier : un **post-mortem** et un **tableau Kanban** papier, repris au chapitre 2 (post-mortem) et au chapitre 4 (Kanban) | | 📋 Plan |
| **2 · VS Code** | Installer son poste et créer le projet | Le dossier `datacafe/` avec `README.md`, `data/ventes.csv`, `docs/presentation.md` et `docs/post-mortem.md` | | ⌨️ Code |
| **3 · Git** | Ne plus jamais perdre une version | `git init` dans `datacafe/`, les premiers commits, un sabotage annulé par `git revert`, le **journal des versions** du README | `v0.1` → `v0.3` | ⌨️ Code, 📦 Release |
| **4 · GitHub** | Travailler en équipe sans s'écraser | Votre `datacafe` en ligne, `docs/indicateurs.md` (préparé sur une branche), et le dépôt d'équipe **`datacafe-equipe`** (fiches, PR, tickets, Kanban, release) | `v0.4` | ⌨️ Code, 📋 Plan, 📦 Release |
| **5 · Streamlit** | Montrer les ventes à la direction | `.venv/`, `requirements.txt`, `.gitignore`, et `app/app.py` (le tableau de bord filtrable) | `v0.5` | 🧱 Build, 🚀 Deploy |
| **6 · DuckDB** | Répondre aux questions du directeur en SQL | `sql/` (une requête par question), `data/boutiques.csv`, `docs/rapport-directeur.md`, et l'appli qui calcule en SQL | `v0.6` | ⌨️ Code, 🧪 Test |
| **7 · dbt** | Fiabiliser les chiffres | `data/ventes_semaine2.csv` (tel que reçu), `transform/` : le projet dbt (bronze, silver, gold, 8 tests), et l'appli branchée sur la base construite par dbt | **`v1.0`** | 🧪 Test, 📦 Release |

Chaque version est une **étiquette Git** (`git tag`), notée dans le tableau « Versions » du README : on commite d'abord la ligne du journal, **puis** on pose l'étiquette.

## L'arborescence finale

```text
~/cours-devops/
├── datacafe/                   # VOTRE projet, du chapitre 2 au chapitre 7
│   ├── README.md               # chapitre 2, enrichi à chaque chapitre (journal des versions au 3)
│   ├── .gitignore              # chapitre 5 (+ *.duckdb au 6, + dossiers dbt au 7)
│   ├── requirements.txt        # chapitre 5 (+ duckdb au 6, + dbt au 7)
│   ├── .venv/                  # chapitre 5, jamais versionné
│   ├── data/
│   │   ├── ventes.csv          # chapitre 2 : la semaine du 2 mars
│   │   ├── boutiques.csv       # chapitre 6 : responsables et objectifs
│   │   └── ventes_semaine2.csv # chapitre 7 : la semaine du 9 mars, telle que reçue
│   ├── docs/
│   │   ├── presentation.md     # chapitre 2, rejoint le dépôt d'équipe au chapitre 4
│   │   ├── post-mortem.md      # chapitre 2 (rédigé au chapitre 1)
│   │   ├── indicateurs.md      # chapitre 4
│   │   └── rapport-directeur.md  # chapitre 6
│   ├── app/
│   │   └── app.py              # chapitre 5, branché sur DuckDB au 6, sur dbt au 7
│   ├── sql/                    # chapitre 6
│   │   ├── 01_ca_par_region.sql
│   │   ├── 02_ca_par_produit.sql
│   │   ├── 03_ca_par_jour.sql
│   │   └── 04_objectifs.sql
│   └── transform/              # chapitre 7 : le projet dbt
│       ├── dbt_project.yml
│       ├── profiles.yml
│       ├── models/bronze/      # brz_ventes.sql, brz_boutiques.sql
│       ├── models/silver/      # stg_ventes.sql, silver.yml
│       ├── models/gold/        # ca_par_region.sql, objectifs_semaine.sql, ventes_detail.sql
│       └── tests/              # quantite_positive.sql, pas_de_doublon.sql
└── datacafe-equipe/            # chapitre 4 : le dépôt de votre équipe (clone)
```

## Les données

`data/ventes.csv` est créé au chapitre 2 et ne change plus : ce sont les ventes de DataCafé de la semaine du 2 mars 2026 (15 lignes). Au chapitre 6 s'ajoute `data/boutiques.csv` (une ligne par boutique : `region`, `responsable`, `objectif_ca`), et au chapitre 7 `data/ventes_semaine2.csv`, la semaine du 9 mars, **avec trois erreurs** que le pipeline dbt devra attraper.

| Colonne | Signification | Exemple |
|---|---|---|
| `date` | Jour de la vente | `2026-03-02` |
| `produit` | Le café vendu | `Espresso` |
| `region` | La ville de la boutique | `Paris` |
| `quantite` | Nombre de tasses vendues | `42` |
| `prix_unitaire` | Prix d'une tasse, en euros TTC | `2.0` |

### Les chiffres de référence

Les mêmes chiffres reviennent de chapitre en chapitre : si vous les retrouvez, votre outil calcule juste.

| Indicateur (semaine du 2 mars) | Valeur |
|---|---|
| Ventes · tasses · chiffre d'affaires | 15 · 383 · **1 113,40 €** |
| CA par ville | Paris 610,50 € · Lyon 313,30 € · Marseille 189,60 € |
| CA par produit | Cappuccino 420,00 € · Latte 353,40 € · Espresso 340,00 € |
| Lyon + Espresso | 2 ventes · 58 tasses · 116,00 € |
| Objectifs (Paris 600, Lyon 350, Marseille 180) | Paris ✅ · Lyon ❌ (−36,70 €) · Marseille ✅ |
| **Après le chapitre 7** (2 semaines, nettoyées) | 29 ventes · 767 tasses · **2 246,50 €** ; semaine 2 : Paris ❌ 536,50 € · Lyon ✅ 449,40 € · Marseille ❌ 147,20 € |

## Les personnages

En plus de leur métier, Tom, Sofia et Karim suivent chacun une boutique (Paris, Lyon et Marseille) : ils en sont les **responsables** dans `data/boutiques.csv`, à partir du chapitre 6.

| Personnage | Rôle chez DataCafé | Ce que vous attendez de lui ou d'elle |
|---|---|---|
| **Léa** | Responsable technique, votre tutrice | Les missions techniques de chaque chapitre |
| **Karim** | Développeur, un peu tête en l'air | C'est souvent lui qui « casse quelque chose » (et vous qui réparez) |
| **Sofia** | Analyste data | Les questions sur les chiffres (chapitres 5 à 7) |
| **Tom** | Opérationnel (OPS), garant du site | La stabilité, les mises en ligne |
| **M. Bernard** | Directeur de DataCafé, pas technique | Il veut des réponses claires, sans jargon |
| **Camille** | Recrue, comme vous, un chapitre d'avance | C'est elle qui montre l'exemple dans les blocs 👀 Exemple |
