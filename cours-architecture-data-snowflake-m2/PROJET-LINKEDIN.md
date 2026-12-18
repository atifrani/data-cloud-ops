# 🏆 Projet d'évaluation : le marché de l'emploi LinkedIn avec Snowflake

> **🎬 Épisode bonus : DataCafé recrute !**
>
> Grâce à votre travail, DataCafé a ouvert ses kiosques à New York et signé avec les hôtes de Berlin. Il faut maintenant recruter : des baristas, des data analysts, un deuxième architecte data... Mme Durand veut comprendre le marché de l'emploi avant de publier ses offres : *« Quels postes sont les plus demandés ? Quels salaires proposer ? Les petites entreprises recrutent-elles autant que les grandes ? »*
>
> Léa a récupéré un jeu de données de plusieurs milliers d'offres d'emploi publiées sur LinkedIn. Elle vous confie, à vous et à votre binôme, la construction de toute la chaîne : **du fichier brut sur S3 jusqu'au tableau de bord Streamlit dans Snowflake**, le tout versionné sur GitHub.

| | |
|---|---|
| 👥 **Organisation** | En **binôme**, avec une répartition équitable des tâches |
| 🎯 **Prérequis** | Le [chapitre 0](0.REMISE-A-NIVEAU.md) (ou la Partie 1 suivie en M1), les chapitres 5 et 6 (pipelines, médaillon), le chapitre 7 pour Streamlit dans Snowflake, et les chapitres 3 et 4 du [cours 1](../cours-devops-git/README.md) pour Git et GitHub |
| 🧰 **Outils** | Snowflake, SQL, Streamlit dans Snowflake, Git, GitHub, VS Code |
| 📦 **Livrable** | Un dépôt GitHub (lien envoyé par e-mail) |
| 🗓️ **Suivi** | Le projet est présenté en classe à la fin du [chapitre 8](8.DATAOPS.md). Le professeur fixe avec vous des points d'étape (dates annoncées en classe) : venez-y avec votre dépôt à jour et vos questions |

> [!NOTE]
> **Vous avez fait le [projet M1](../cours-architecture-data-snowflake-m1/PROJET-M1.md) ?** Partez de votre dépôt `linkedin-entrepot` (renommez-le `linkedin-snowflake`) : vos scripts de chargement et votre étoile deviennent les couches bronze et gold, et il vous reste à ajouter la couche silver, les contrôles et les bonus de la Partie 2. Dites-le dans votre README. **Vous arrivez en M2 sans la Partie 1 ?** Le chapitre 0 et le [chapitre 4 de la Partie 1](../cours-architecture-data-snowflake-m1/4.CITIBIKE.md) (stage, format, `COPY INTO`) vous donnent tout ce qu'il faut pour démarrer.

---

## 🎯 Ce que le projet évalue

- charger des fichiers **CSV** et **JSON** depuis S3 dans Snowflake, **uniquement par des scripts SQL** (pas de chargement par l'interface) ;
- organiser les données en couches **bronze / silver / gold** ;
- nettoyer, typer et contrôler la qualité des données ;
- répondre à des questions métier en SQL ;
- restituer les résultats dans une application **Streamlit** ;
- travailler en équipe avec **Git et GitHub** : branches, Pull Requests, relectures, historique clair.

---

## 📁 Le jeu de données

Les fichiers sont dans le bucket S3 public **`s3://snowflake-lab-bucket/`** :

| Fichier | Format | Contenu |
|---|---|---|
| `job_postings.csv` | CSV | Les offres d'emploi : titre, description, salaires, type de contrat, lieu... |
| `benefits.csv` | CSV | Les avantages associés à chaque offre |
| `employee_counts.csv` | CSV | Le nombre d'employés et d'abonnés de chaque entreprise |
| `job_skills.csv` | CSV | Les compétences demandées par chaque offre |
| `companies.json` | JSON | Les entreprises : nom, description, taille, localisation... |
| `company_industries.json` | JSON | Les secteurs d'activité de chaque entreprise |
| `company_specialities.json` | JSON | Les spécialités de chaque entreprise |
| `job_industries.json` | JSON | Les secteurs d'activité de chaque offre |

> [!TIP]
> Commencez **toujours** par regarder les fichiers avant de créer les tables : `LIST @votre_stage;` puis `SELECT $1, $2, $3 FROM @votre_stage/job_postings.csv (FILE_FORMAT => 'votre_format_csv') LIMIT 10;`. Pour un JSON : `SELECT $1 FROM @votre_stage/companies.json (FILE_FORMAT => 'votre_format_json') LIMIT 5;`. Vous saurez ainsi si le fichier a un en-tête, quel est le séparateur, et si le JSON est un grand tableau (il faudra alors `STRIP_OUTER_ARRAY = TRUE`, comme au chapitre 4).

<details>
<summary>📖 Le dictionnaire des colonnes (à ouvrir)</summary>

**job_postings**

| Colonne | Description |
|---|---|
| `job_id` | Identifiant de l'offre défini par LinkedIn (`https://www.linkedin.com/jobs/view/{job_id}`) |
| `company_id` | Identifiant de l'entreprise qui publie l'offre (le nom est dans `companies`) |
| `title` | Intitulé du poste |
| `description` | Description du poste |
| `max_salary` | Salaire maximum |
| `med_salary` | Salaire médian |
| `min_salary` | Salaire minimum |
| `pay_period` | Période de paie du salaire (horaire, mensuel, annuel) |
| `formatted_work_type` | Type de contrat (temps plein, temps partiel, contrat...) |
| `location` | Lieu du poste |
| `applies` | Nombre de candidatures reçues |
| `original_listed_time` | Date de première publication (temps Unix, en millisecondes) |
| `remote_allowed` | Télétravail autorisé ou non |
| `views` | Nombre de vues de l'offre |
| `job_posting_url` | Adresse de l'offre |
| `application_url` | Adresse où postuler |
| `application_type` | Type de candidature (sur un site externe, simple ou complexe sur LinkedIn) |
| `expiry` | Date d'expiration de l'offre (temps Unix, en millisecondes) |
| `closed_time` | Date de clôture de l'offre (temps Unix, en millisecondes) |
| `formatted_experience_level` | Niveau d'expérience demandé (débutant, confirmé, cadre dirigeant...) |
| `skills_desc` | Description des compétences demandées |
| `listed_time` | Date de publication (temps Unix, en millisecondes) |
| `posting_domain` | Domaine du site de candidature |
| `sponsored` | Offre sponsorisée ou non |
| `work_type` | Type de travail |
| `currency` | Devise du salaire |
| `compensation_type` | Type de rémunération |

**benefits**

| Colonne | Description |
|---|---|
| `job_id` | Identifiant de l'offre |
| `inferred` | L'avantage a-t-il été indiqué explicitement, ou déduit du texte par LinkedIn ? |
| `type` | Type d'avantage (retraite 401K, assurance santé...) |

**companies**

| Colonne | Description |
|---|---|
| `company_id` | Identifiant de l'entreprise défini par LinkedIn |
| `name` | Nom de l'entreprise |
| `description` | Description de l'entreprise |
| `company_size` | Taille de l'entreprise, de 0 (la plus petite) à 7 (la plus grande) |
| `state` | État du siège |
| `country` | Pays du siège |
| `city` | Ville du siège |
| `zip_code` | Code postal du siège |
| `address` | Adresse du siège |
| `url` | Page LinkedIn de l'entreprise |

**employee_counts**

| Colonne | Description |
|---|---|
| `company_id` | Identifiant de l'entreprise |
| `employee_count` | Nombre d'employés |
| `follower_count` | Nombre d'abonnés LinkedIn |
| `time_recorded` | Date de la mesure, en temps Unix (nombre de secondes depuis le 1er janvier 1970 : convertissez-la avec `TO_TIMESTAMP`) |

**job_skills**

| Colonne | Description |
|---|---|
| `job_id` | Identifiant de l'offre |
| `skill_abr` | Abréviation de la compétence |

**job_industries**

| Colonne | Description |
|---|---|
| `job_id` | Identifiant de l'offre |
| `industry_id` | Identifiant numérique du secteur d'activité (aucun fichier du bucket ne donne son libellé) |

**company_specialities**

| Colonne | Description |
|---|---|
| `company_id` | Identifiant de l'entreprise |
| `speciality` | Nom de la spécialité |

**company_industries**

| Colonne | Description |
|---|---|
| `company_id` | Identifiant de l'entreprise |
| `industry` | Secteur d'activité |

</details>

> [!WARNING]
> **Les données réelles sont imparfaites**, et c'est voulu. Vous allez rencontrer des salaires vides, des salaires horaires mélangés avec des salaires annuels, des doublons, des types incohérents entre fichiers... Repérez ces problèmes, corrigez-les dans la couche **silver**, et **racontez-les** dans votre README : c'est une partie de la note.

---

## 🔧 Les étapes

### 🟢 Étape 0 : le dépôt et l'organisation (avant toute requête !)

1. L'un de vous crée le dépôt GitHub `linkedin-snowflake` et invite son binôme comme collaborateur ([cours 1, chapitre 4](../cours-devops-git/4.GITHUB.md)).
2. Créez la structure :

   ```text
   linkedin-snowflake/
   ├── sql/
   │   ├── 01_setup.sql           ← base, schémas, warehouse, stage, formats
   │   ├── 02_bronze.sql          ← tables brutes et COPY INTO
   │   ├── 03_silver.sql          ← nettoyage et typage
   │   ├── 04_qualite.sql         ← contrôles qualité
   │   └── 05_gold.sql            ← tables ou vues d'analyse
   ├── streamlit/
   │   └── app.py
   ├── docs/
   │   └── architecture.md        ← schéma mermaid de votre pipeline
   └── README.md
   ```

3. Créez une **issue** par étape et répartissez-les ([cours 1, chapitre 4](../cours-devops-git/4.GITHUB.md)). Chaque étape se fait sur **sa branche** et entre dans `main` par une **Pull Request relue par l'autre membre du binôme**.

### 🟢 Étape 1 : la mise en place (`01_setup.sql`)

- un warehouse `LINKEDIN_WH` en `XSMALL`, avec `AUTO_SUSPEND = 60` ;
- une base `LINKEDIN` avec les schémas `BRONZE`, `SILVER` et `GOLD` ;
- un stage externe pointant vers `s3://snowflake-lab-bucket/` ;
- un format de fichier CSV et un format de fichier JSON.

### 🟢 Étape 2 : la couche bronze (`02_bronze.sql`)

- une table par fichier, dans le schéma `BRONZE` ;
- les CSV dans des tables à colonnes (des `STRING` pour commencer, c'est plus sûr) ;
- les JSON dans des tables à une colonne `VARIANT`, comme au chapitre 3 ;
- le chargement avec `COPY INTO`, et une vérification du nombre de lignes de chaque table.

### 🟢 Étape 3 : la couche silver (`03_silver.sql`)

- extraire les champs des JSON (`v:company_id::INT`...) ;
- typer les colonnes (nombres, dates, booléens) ;
- nettoyer : doublons, valeurs vides, textes mal formatés ;
- 🟡 rendre les salaires comparables (par exemple, tout convertir en salaire annuel selon `pay_period`).

### 🟢 Étape 4 : les contrôles qualité (`04_qualite.sql`)

Comme les tests dbt du cours 1 et les contrôles du chapitre 6, écrivez des requêtes qui doivent renvoyer **0 ligne** si tout va bien :

- identifiants uniques (pas de `job_id` en double dans les offres) ;
- identifiants non vides ;
- pas d'offre rattachée à une entreprise inconnue ;
- 🟡 des salaires minimum toujours inférieurs ou égaux aux salaires maximum.

### 🟢 Étape 5 : les analyses (`05_gold.sql`)

Créez une table ou une vue `GOLD` pour chacune de ces questions :

1. le top 10 des intitulés de postes les plus publiés, par secteur d'activité ;
2. le top 10 des postes les mieux rémunérés, par secteur d'activité ;
3. la répartition des offres par taille d'entreprise ;
4. la répartition des offres par secteur d'activité ;
5. la répartition des offres par type d'emploi (temps plein, stage, temps partiel...).

### 🟢 Étape 6 : le tableau de bord Streamlit

Une application **Streamlit dans Snowflake** (comme aux chapitres 4 et 7) avec une visualisation par analyse, un titre, quelques chiffres clés (`st.metric`) et au moins **un filtre** (`st.selectbox` sur le secteur d'activité, par exemple). Copiez le code de l'appli dans `streamlit/app.py`.

### 🟡 Pour aller plus loin

- une analyse supplémentaire de votre choix (télétravail, compétences les plus demandées, avantages proposés...) ;
- les fonctions IA du chapitre 7 sur un **échantillon** de descriptions de postes (résumé, extraction des compétences) ;
- l'exécution de vos scripts **depuis votre dépôt GitHub** avec `EXECUTE IMMEDIATE FROM`, comme au chapitre 8.

### 🔴 Défi

Les couches silver et gold construites avec **dbt** sur Snowflake (chapitre 6, connexion par paire de clés selon le [guide de connexion](CONNEXION-SNOWFLAKE.md)), avec des tests `unique`, `not_null` et `relationships` et la documentation générée.

---

## 📦 Le livrable

Un dépôt GitHub contenant :

1. les **scripts SQL** de toutes les étapes, commentés (une ligne de commentaire au-dessus de chaque bloc pour expliquer ce qu'il fait et pourquoi) ;
2. le **code Streamlit**, avec des captures d'écran du tableau de bord dans le README ;
3. un **README** qui présente :
   - le contexte et l'architecture (schéma mermaid bronze → silver → gold → Streamlit) ;
   - comment rejouer le projet (dans quel ordre lancer les scripts) ;
   - les résultats de chaque analyse, avec une phrase d'interprétation ;
   - **les problèmes rencontrés et les solutions apportées** ;
   - la répartition des tâches entre les deux membres du binôme.

> [!CAUTION]
> **Aucun mot de passe, aucune clé privée dans le dépôt.** Vérifiez votre `.gitignore` (`*.p8`, `.streamlit/secrets.toml`) avant le premier `git add`. Les livrables identiques entre groupes sont considérés comme du plagiat et sanctionnés.

---

## ✅ La grille d'évaluation

| Critère | Ce qu'on regarde | Points |
|---|---|---|
| **Chargement** | Stage, formats, tables bronze, `COPY INTO` sans erreur, uniquement par script | 3 |
| **Nettoyage et qualité** | Typage, extraction des JSON, doublons, contrôles qualité | 4 |
| **Analyses** | Les 5 analyses sont justes et lisibles | 5 |
| **Streamlit** | Une visualisation pertinente par analyse, un filtre qui fonctionne | 3 |
| **Git et GitHub** | Branches, Pull Requests relues, messages de commit clairs, contributions des deux membres | 3 |
| **README** | Architecture, rejouabilité, problèmes et solutions, répartition | 2 |
| **Bonus** 🟡🔴 | Analyse supplémentaire, IA, dbt, exécution depuis GitHub | +2 |
| | **Total** | **20 (+2)** |

---

## 📬 Soumission

Envoyez le **lien de votre dépôt GitHub** (public, ou partagé avec l'enseignant) avec l'intitulé **MBAESG_EVALUATION_ARCHITECTURE_BIGDATA_2026** à l'adresse suivante : **axel@logbrain.fr**.

> [!NOTE]
> Indiquez dans l'e-mail les noms des deux membres du binôme et le nom exact de votre compte Snowflake si vous souhaitez que l'enseignant vérifie votre appli Streamlit.

---

⬅️ [Retour au sommaire](README.md) · 🔙 [Chapitre 8 · La boucle DevOps de la donnée](8.DATAOPS.md)
