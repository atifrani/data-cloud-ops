# 🎓 Cours Data & Cloud

> Les supports de cours d'**Axel Tifrani** sur le DevOps, l'architecture data, Snowflake, le cloud AWS et le MLOps.
>
> Tous les cours suivent le même fil rouge : **DataCafé**, une jeune entreprise qui vend du café en ligne et qui veut « piloter son activité par la donnée ». De cours en cours, vous en devenez les développeurs, puis les architectes data, puis les ingénieurs cloud et MLOps.

## 👨‍🏫 Votre professeur

- Architecte solutions Data et Cloud.
- 15 ans d'expérience en big data et cloud computing.
- Professeur en Big Data et cloud computing (ECE, ESME, MBA ESG, ESCP).
- Fondateur de Logbrain (cabinet de conseil en big data et cloud computing).

---

## 🗺️ Les cours

```mermaid
flowchart LR
    C1["☕ Saison 1<br/>Agilité, Git & DevOps"] --> C2["❄️ Saison 2<br/>Architecture data & Snowflake"]
    C2 --> C3["☁️ Saison 3<br/>Cloud AWS"]
    C3 --> C4["🤖 Saison 4<br/>MLOps"]
    style C3 stroke-dasharray: 5 5
    style C4 stroke-dasharray: 5 5
```

| Cours | Ce que vous apprenez | Durée | Statut |
|---|---|---|---|
| [**☕ Agilité, Git & DevOps**](cours-devops-git/README.md) | Le DevOps et l'Agilité, VS Code, Git, GitHub, puis une vraie application de données avec Streamlit, DuckDB et dbt | 15h (7 chapitres, 6 séances) | ✅ Disponible |
| [**❄️ Architecture data & Snowflake · Partie 1 (M1)**](cours-architecture-data-snowflake-m1/README.md) | Données et BI, modélisation d'entrepôt, Snowflake, chargement massif, Streamlit dans Snowflake | 15h (4 chapitres + projet) | ✅ Disponible |
| [**❄️ Architecture data & Snowflake · Partie 2 (M2)**](cours-architecture-data-snowflake-m2/README.md) | Remise à niveau, pipelines automatisés, architecture médaillon, IA avec Cortex, DataOps | 15h (5 chapitres + projet) | ✅ Disponible |
| **☁️ Cloud AWS** | *Programme en préparation* | — | 🚧 À venir |
| **🤖 MLOps** | *Programme en préparation* | — | 🚧 À venir |

> [!TIP]
> Les cours se suivent dans l'ordre : chacun réutilise les outils du précédent (Git, GitHub, VS Code, SQL...). Chaque cours peut quand même être suivi seul : son README indique les prérequis et renvoie vers les chapitres utiles des cours précédents.

---

## ☕ Saison 1 · Agilité, Git & DevOps

Aucune connaissance en informatique n'est nécessaire pour commencer.

| Chapitre | Au programme | Durée |
|---|---|---|
| [1 · Introduction au DevOps](cours-devops-git/1.DEVOPS.md) | Enquêter sur une panne réelle, calculer le risque des grosses livraisons, CALMS, la boucle DevOps | 1h |
| [2 · VS Code, le terminal et le projet DataCafé](cours-devops-git/2.EDI.md) | Équiper VS Code, créer le projet `datacafe` au terminal, lire un CSV, documenter en Markdown | 1h30 |
| [3 · Git, la machine à remonter le temps](cours-devops-git/3.GIT.md) | Mettre `datacafe` sous Git, bouton panique, `git revert`, étiquettes `v0.1` à `v0.3` | 2h30 |
| [4 · GitHub et le travail en équipe](cours-devops-git/4.GITHUB.md) | Publier `datacafe`, le dépôt d'équipe, branches, Pull Requests, tickets, release `v0.4` | 2h30 |
| [5 · Une application de données avec Streamlit](cours-devops-git/5.STREAMLIT.md) | Environnement Python, tableau de bord filtrable des ventes, `v0.5` | 2h30 |
| [6 · Interroger les ventes en SQL avec DuckDB](cours-devops-git/6.DUCKDB.md) | Les questions du directeur en SQL, l'enquête dans `sql/`, l'appli branchée sur DuckDB, `v0.6` | 2h30 |
| [7 · Fiabiliser les chiffres avec dbt](cours-devops-git/7.DBT.md) | Pipeline bronze / silver / gold testé, appli branchée sur dbt, `v1.0` | 2h30 |

📋 [Antisèche Git](cours-devops-git/MEMO-GIT.md) · 📖 [Glossaire](cours-devops-git/GLOSSAIRE.md) · 🏆 Projets d'évaluation : [application Streamlit + DuckDB](cours-devops-git/exercice_evaluation.md) et [Airbnb Analytics Platform](cours-devops-git/data-project.md)

---

## ❄️ Saison 2 · Architecture data & Snowflake

La suite du cours DevOps : DataCafé a grandi, et ses données partent dans le cloud. La saison se suit en **deux parties de 15 h** : la Partie 1 en Master 1, la Partie 2 en Master 2. Les chapitres gardent leur numéro d'une partie à l'autre.

### Partie 1 (M1) · De la donnée à Snowflake

| Chapitre | Au programme | Durée |
|---|---|---|
| [1 · Des données à la décision](cours-architecture-data-snowflake-m1/1.DONNEES-BI.md) | Données et information, Big Data, OLTP et OLAP, architecture BI | 3h |
| [2 · Modéliser un entrepôt de données](cours-architecture-data-snowflake-m1/2.MODELISATION.md) | Data warehouse, data mart, modèles en étoile, en flocon et en constellation, ETL et ELT | 4h |
| [3 · Premiers pas dans Snowflake](cours-architecture-data-snowflake-m1/3.SNOWFLAKE.md) | Architecture de Snowflake, entrepôts virtuels, crédits, données JSON | 4h |
| [4 · Charger et analyser des données massives](cours-architecture-data-snowflake-m1/4.CITIBIKE.md) | Stages S3, `COPY INTO`, cache, clonage, Time Travel sur les données Citi Bike | 4h |

📋 [Antisèche Snowflake](cours-architecture-data-snowflake-m1/MEMO-SNOWFLAKE.md) · 📖 [Glossaire](cours-architecture-data-snowflake-m1/GLOSSAIRE.md) · 🔐 [Se connecter à Snowflake](cours-architecture-data-snowflake-m1/CONNEXION-SNOWFLAKE.md) · 🏆 [Projet M1 : l'entrepôt LinkedIn](cours-architecture-data-snowflake-m1/PROJET-M1.md)

### Partie 2 (M2) · Industrialiser la donnée

| Chapitre | Au programme | Durée |
|---|---|---|
| [0 · Remise à niveau](cours-architecture-data-snowflake-m2/0.REMISE-A-NIVEAU.md) | L'essentiel de la Partie 1 en une heure, et un script qui reconstruit l'entrepôt DataCafé | 1h |
| [5 · Automatiser les pipelines](cours-architecture-data-snowflake-m2/5.PIPELINES.md) | Tasks, Streams, tables dynamiques, Snowpipe | 3h30 |
| [6 · L'architecture médaillon](cours-architecture-data-snowflake-m2/6.MEDAILLON.md) | Bronze, silver, gold sur les données Airbnb, contrôles qualité | 4h |
| [7 · L'IA au service des données](cours-architecture-data-snowflake-m2/7.CORTEX-IA.md) | Snowflake Cortex : traduction, sentiment, résumé, questions-réponses | 3h |
| [8 · La boucle DevOps de la donnée](cours-architecture-data-snowflake-m2/8.DATAOPS.md) | Environnements DEV et PROD, Snowflake branché sur GitHub, rôles et droits | 3h30 |

📋 [Antisèche Snowflake](cours-architecture-data-snowflake-m2/MEMO-SNOWFLAKE.md) · 📖 [Glossaire](cours-architecture-data-snowflake-m2/GLOSSAIRE.md) · 🔐 [Se connecter à Snowflake](cours-architecture-data-snowflake-m2/CONNEXION-SNOWFLAKE.md) · 🏆 [Projet LinkedIn](cours-architecture-data-snowflake-m2/PROJET-LINKEDIN.md)

> [!WARNING]
> Snowflake est payant à l'usage. Lisez la section **💳 Snowflake et les crédits** du [README de la Partie 1](cours-architecture-data-snowflake-m1/README.md) avant le chapitre 3, ou celui de la [Partie 2](cours-architecture-data-snowflake-m2/README.md) avant le chapitre 0.

---

## ☁️ Saison 3 · Cloud AWS 🚧

*Cours en préparation.* Il sera publié dans le dossier `cours-cloud-aws/`.

## 🤖 Saison 4 · MLOps 🚧

*Cours en préparation.* Il sera publié dans le dossier `cours-mlops/`.

---

## 📂 Organisation du dépôt

```text
.
├── README.md                              ← vous êtes ici
├── cours-devops-git/                      ← saison 1 : Agilité, Git & DevOps
│   ├── README.md                          ← programme et mode d'emploi du cours
│   ├── 1.DEVOPS.md ... 7.DBT.md           ← un fichier par chapitre
│   ├── MEMO-GIT.md, GLOSSAIRE.md
│   └── images/
├── cours-architecture-data-snowflake-m1/  ← saison 2, partie 1 (M1)
│   ├── README.md
│   ├── 1.DONNEES-BI.md ... 4.CITIBIKE.md, PROJET-M1.md
│   ├── MEMO-SNOWFLAKE.md, GLOSSAIRE.md, CONNEXION-SNOWFLAKE.md
│   └── images/
├── cours-architecture-data-snowflake-m2/  ← saison 2, partie 2 (M2)
│   ├── README.md
│   ├── 0.REMISE-A-NIVEAU.md, 5.PIPELINES.md ... 8.DATAOPS.md, PROJET-LINKEDIN.md
│   ├── rattrapage/                        ← script et données du chapitre 0
│   ├── MEMO-SNOWFLAKE.md, GLOSSAIRE.md, CONNEXION-SNOWFLAKE.md
│   └── images/
├── cours-cloud-aws/                       ← saison 3 (à venir)
└── cours-mlops/                           ← saison 4 (à venir)
```

---

## 🎬 Comment se déroulent les cours ?

Les cours sont **dispensés en classe**. Chaque chapitre est un épisode de l'histoire de DataCafé, et chaque séance alterne explications courtes, démonstrations en direct et beaucoup de pratique :

```mermaid
flowchart LR
    T["💬 Débat"] --> C["🎤 Cours"] --> D["👀 Démonstration"] --> A["🛠️ À vous de jouer"] --> Q["🧠 Quiz en classe"]
    Q -. "notion suivante" .-> C
```

Les fichiers de ce dépôt sont la **trace écrite** des séances : points clés, schémas, commandes et consignes des exercices. Les corrections se font en classe.

Chaque exercice existe en trois niveaux, pour que tout le monde avance à son rythme dans la même salle :

- 🟢 **Pour tout le monde** ;
- 🟡 **Si vous avez terminé** : pour aller un peu plus loin ;
- 🔴 **Défi** : pour celles et ceux qui sont déjà à l'aise.

> [!IMPORTANT]
> **Avant chaque séance**, lisez la rubrique **🏠 Avant la prochaine séance** à la fin du chapitre précédent : certaines installations ou créations de compte doivent être faites avant d'arriver en cours.

---

## 📬 Contact

Une question sur un cours, une erreur dans un support ? Ouvrez une [issue](../../issues) sur ce dépôt ou posez-la en séance.
