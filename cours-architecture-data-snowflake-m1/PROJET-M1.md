# 🏆 Projet M1 : l'entrepôt des offres d'emploi LinkedIn dans Snowflake

> **🎬 Épilogue de la partie 1 : DataCafé recrute !**
>
> Grâce à votre entrepôt, Mme Durand pilote enfin DataCafé par la donnée, et les kiosques new-yorkais vont ouvrir. Il faut maintenant recruter : des baristas, des data analysts, un deuxième architecte data... Avant de publier ses offres, elle veut comprendre le marché de l'emploi : *« Quels postes sont les plus demandés ? Quels salaires proposer ? Les petites entreprises recrutent-elles autant que les grandes ? »*
>
> Léa a trouvé plusieurs milliers d'offres d'emploi publiées sur LinkedIn. Elle vous confie, à vous et à votre binôme, la construction d'un **entrepôt en étoile** dans Snowflake, **du fichier brut sur S3 jusqu'au tableau de bord Streamlit**, le tout versionné sur GitHub. Exactement ce que vous avez fait pour DataCafé, mais cette fois sans filet.

| | |
|---|---|
| 👥 **Organisation** | En **binôme**, avec une répartition équitable des tâches |
| 🎯 **Prérequis** | Les [chapitres 1 à 4](README.md) : modèle en étoile (ch. 2), compte Snowflake, `VARIANT` et schéma en étoile dans le cloud (ch. 3), stage, format, `COPY INTO` et Streamlit dans Snowflake (ch. 4). Côté Git : les chapitres 3 et 4 du [cours 1](../cours-devops-git/README.md) |
| 🧰 **Outils** | Snowflake, SQL, Streamlit dans Snowflake, Git, GitHub, VS Code, mermaid |
| 📦 **Livrable** | Un dépôt GitHub (lien envoyé par e-mail) |
| 🗓️ **Suivi** | Le projet est lancé à la fin du [chapitre 4](4.CITIBIKE.md). Le professeur fixe avec vous des points d'étape (dates annoncées en classe) : venez-y avec votre dépôt à jour et vos questions |

> [!NOTE]
> Ce projet est la version **Partie 1** du [projet LinkedIn de la Partie 2 (M2)](../cours-architecture-data-snowflake-m2/PROJET-LINKEDIN.md). En M1, on se concentre sur ce que vous maîtrisez : **modéliser** et **charger**. Les couches bronze / silver / gold complètes, dbt et l'automatisation viendront en M2... et votre dépôt M1 en sera le point de départ.

---

## 🎯 Ce que le projet évalue

- **concevoir** un modèle en étoile à partir de vraies questions métier : le grain, la table de faits, les dimensions ;
- charger des fichiers **CSV** et **JSON** depuis S3 dans Snowflake, **uniquement par des scripts SQL** (pas de chargement par l'interface) ;
- nettoyer et typer les données en construisant l'étoile, et **prouver** leur qualité par des contrôles ;
- répondre à des questions métier en SQL sur votre étoile ;
- restituer les résultats dans une application **Streamlit dans Snowflake** ;
- maîtriser vos **crédits** : un petit entrepôt, une mise en veille rapide, un garde-fou ;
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
> Commencez **toujours** par regarder les fichiers avant de créer les tables : `LIST @votre_stage;` puis `SELECT $1, $2, $3 FROM @votre_stage/job_postings.csv (FILE_FORMAT => 'votre_format_csv') LIMIT 10;`. Pour un JSON : `SELECT $1 FROM @votre_stage/companies.json (FILE_FORMAT => 'votre_format_json') LIMIT 5;`. Vous saurez ainsi si le fichier a un en-tête, quel est le séparateur, et si le JSON est un grand tableau (il faudra alors `STRIP_OUTER_ARRAY = TRUE`, comme au chapitre 3).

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
> **Les données réelles sont imparfaites**, et c'est voulu. Vous allez rencontrer des salaires vides, des salaires horaires mélangés avec des salaires annuels, des doublons, des types incohérents entre fichiers... Repérez ces problèmes, corrigez-les en construisant votre étoile, et **racontez-les** dans votre README : c'est une partie de la note.

> [!IMPORTANT]
> **En M1, quatre fichiers suffisent** : `job_postings.csv`, `companies.json`, `company_industries.json` et `employee_counts.csv`. Les quatre autres (`benefits.csv`, `job_skills.csv`, `company_specialities.json`, `job_industries.json`) sont réservés aux bonus 🟡.

---

## 🔧 Les étapes

### 🟢 Étape 0 : le dépôt et l'organisation (avant toute requête !)

1. L'un de vous crée le dépôt GitHub `linkedin-entrepot` et invite son binôme comme collaborateur ([cours 1, chapitre 4](../cours-devops-git/4.GITHUB.md)).
2. Créez la structure :

   ```text
   linkedin-entrepot/
   ├── sql/
   │   ├── 01_setup.sql           ← entrepôt, garde-fou, base, schémas, stage, formats
   │   ├── 02_bronze.sql          ← tables brutes et COPY INTO
   │   ├── 03_etoile.sql          ← dimensions et table de faits (schéma GOLD)
   │   ├── 04_qualite.sql         ← contrôles qualité
   │   └── 05_analyses.sql        ← les 5 vues d'analyse
   ├── streamlit/
   │   └── app.py
   ├── docs/
   │   ├── modele.md              ← votre étoile : grain, schéma mermaid, choix
   │   └── architecture.md        ← le flux S3 → bronze → étoile → Streamlit
   ├── .gitignore
   └── README.md
   ```

3. Créez une **issue** par étape et répartissez-les ([cours 1, chapitre 4](../cours-devops-git/4.GITHUB.md)). Chaque étape se fait sur **sa branche** et entre dans `main` par une **Pull Request relue par l'autre membre du binôme**.

### 🟢 Étape 1 : dessiner l'étoile, sur papier d'abord (`docs/modele.md`)

Comme à l'[exercice 2.1](2.MODELISATION.md), **avant d'écrire une ligne de SQL** :

1. Lisez les 5 questions de l'étape 6 : ce sont elles qui décident du modèle.
2. Écrivez le **grain** en une phrase : *« une ligne de la table de faits = ... »*.
3. Choisissez vos **mesures** (salaire annuel, nombre de candidatures, nombre de vues...) et vos **dimensions** (entreprise, secteur, type de contrat, niveau d'expérience...).
4. Dessinez le modèle en **mermaid** (`erDiagram`, comme au chapitre 2) dans `docs/modele.md`, avec une ligne d'explication par table.

> [!TIP]
> Posez-vous la question du **double comptage** ([exercice 2.5](2.MODELISATION.md)) : une entreprise peut avoir plusieurs secteurs dans `company_industries`. Que deviennent vos comptages d'offres si vous joignez sans réfléchir ?

### 🟢 Étape 2 : la mise en place (`01_setup.sql`)

- un entrepôt `LINKEDIN_WH` en `XSMALL`, avec `AUTO_SUSPEND = 60` et `AUTO_RESUME = TRUE` ;
- un **garde-fou sur les crédits** dès le départ, comme dans l'encadré 🔬 du [chapitre 4](4.CITIBIKE.md) : un resource monitor `LINKEDIN_RM` de **10 crédits par mois**, attaché à `LINKEDIN_WH` (rôle `ACCOUNTADMIN`) ;
- une base `LINKEDIN` avec les schémas `BRONZE` et `GOLD` ;
- un stage externe pointant vers `s3://snowflake-lab-bucket/` ;
- un format de fichier CSV et un format de fichier JSON.

### 🟢 Étape 3 : la couche bronze (`02_bronze.sql`)

- une table par fichier, dans le schéma `BRONZE` ;
- les CSV dans des tables à colonnes (des `STRING` pour commencer, c'est plus sûr) ;
- les JSON dans des tables à une colonne `VARIANT`, comme au [chapitre 3](3.SNOWFLAKE.md) ;
- le chargement avec `COPY INTO`, et une **vérification du nombre de lignes** de chaque table, écrite dans le script.

### 🟢 Étape 4 : l'étoile (`03_etoile.sql`)

Comme à la section 3.8 du [chapitre 3](3.SNOWFLAKE.md), construisez vos dimensions puis votre table de faits dans `GOLD` avec des `CREATE OR REPLACE TABLE ... AS SELECT` à partir du bronze. C'est **ici** que vous nettoyez :

- extraire les champs des JSON (`v:company_id::NUMBER`...) ;
- typer les colonnes (nombres, dates, booléens) ;
- supprimer les doublons, gérer les valeurs vides (une catégorie « Inconnu » plutôt qu'une ligne qui disparaît) ;
- 🟢 rendre les salaires comparables (par exemple, tout convertir en salaire annuel selon `pay_period`) ;
- 🟡 garder la **dernière** mesure d'effectif de chaque entreprise (`employee_counts`).

### 🟢 Étape 5 : les contrôles qualité (`04_qualite.sql`)

Comme le contrôle qualité du [chapitre 2](2.MODELISATION.md), écrivez des requêtes qui doivent renvoyer **0 ligne** si tout va bien :

- clé de chaque dimension unique (pas d'entreprise en double dans la dimension entreprise) ;
- clés non vides ;
- pas de ligne de faits rattachée à une entreprise absente de la dimension ;
- **le bon nombre de lignes** : autant de lignes dans la table de faits que d'offres dans le bronze (sinon, une jointure a dupliqué ou perdu des offres) ;
- 🟡 des salaires minimum toujours inférieurs ou égaux aux salaires maximum.

### 🟢 Étape 6 : les analyses (`05_analyses.sql`)

Créez une **vue** dans `GOLD` pour chacune de ces questions, en interrogeant **votre étoile** (et pas le bronze) :

1. le top 10 des intitulés de postes les plus publiés, par secteur d'activité ;
2. le top 10 des postes les mieux rémunérés, par secteur d'activité ;
3. la répartition des offres par taille d'entreprise ;
4. la répartition des offres par secteur d'activité ;
5. la répartition des offres par type d'emploi (temps plein, stage, temps partiel...).

### 🟢 Étape 7 : le tableau de bord Streamlit

Une application **Streamlit dans Snowflake** (comme à l'exercice 4.8 du [chapitre 4](4.CITIBIKE.md)) avec une visualisation par analyse, un titre, quelques chiffres clés (`st.metric`) et au moins **un filtre** (`st.selectbox` sur le secteur d'activité, par exemple). Copiez le code de l'appli dans `streamlit/app.py`.

### 🟡 Pour aller plus loin

- une analyse supplémentaire avec un fichier bonus : les avantages proposés (`benefits.csv`), les compétences les plus demandées (`job_skills.csv`)... en l'ajoutant proprement à votre modèle (constellation ? dimension supplémentaire ?) ;
- un **data mart** : une vue par métier recruté, comme à la section 2.5 du [chapitre 2](2.MODELISATION.md) (« la vitrine du recrutement » pour Mme Durand) ;
- le télétravail : quelle part des offres l'autorise, selon la taille de l'entreprise ?

### 🔴 Défi

**Prouvez** vos choix d'entrepôt : chargez `job_postings.csv` en `XSMALL` puis en `SMALL`, relancez une analyse avec et sans cache (comme au [chapitre 4](4.CITIBIKE.md)), et présentez dans le README un tableau « durée / crédits consommés » tiré de l'historique des requêtes. Puis utilisez le **Time Travel** pour réparer une erreur volontaire (un `UPDATE` raté sur une dimension), commandes commentées dans le script.

---

## 📦 Le livrable

Un dépôt GitHub contenant :

1. les **scripts SQL** de toutes les étapes, commentés (une ligne de commentaire au-dessus de chaque bloc pour expliquer ce qu'il fait et pourquoi) ;
2. `docs/modele.md` : le **schéma en étoile** (mermaid), le grain et vos choix ;
3. le **code Streamlit**, avec des captures d'écran du tableau de bord dans le README ;
4. un **README** qui présente :
   - le contexte et l'architecture (schéma mermaid S3 → bronze → étoile → Streamlit) ;
   - comment rejouer le projet (dans quel ordre lancer les scripts) ;
   - les résultats de chaque analyse, avec une phrase d'interprétation ;
   - **les problèmes rencontrés dans les données et les solutions apportées** ;
   - la répartition des tâches entre les deux membres du binôme.

> [!CAUTION]
> **Aucun mot de passe, aucune clé privée, aucun identifiant de compte dans le dépôt.** Vérifiez votre `.gitignore` (`*.p8`, `.streamlit/secrets.toml`) avant le premier `git add`. Les livrables identiques entre groupes sont considérés comme du plagiat et sanctionnés.

---

## ✅ La grille d'évaluation

| Critère | Ce qu'on regarde | Points |
|---|---|---|
| **Modélisation** | Grain écrit, faits et dimensions pertinents pour les 5 questions, schéma mermaid lisible, choix justifiés (double comptage) | 4 |
| **Chargement** | Entrepôt `XSMALL` et garde-fou, stage, formats, tables bronze, `COPY INTO` sans erreur, uniquement par script | 3 |
| **Étoile et qualité** | Typage, extraction des JSON, doublons, contrôles qualité (dont le nombre de lignes) | 4 |
| **Analyses** | Les 5 analyses tournent sur l'étoile, sont justes et lisibles | 4 |
| **Streamlit** | Une visualisation pertinente par analyse, un filtre qui fonctionne | 2 |
| **Git, GitHub et README** | Branches, Pull Requests relues, contributions des deux membres ; README complet (rejouabilité, problèmes et solutions, répartition) | 3 |
| **Bonus** 🟡🔴 | Analyse supplémentaire, data mart, défi crédits et Time Travel | +2 |
| | **Total** | **20 (+2)** |

---

## 📬 Soumission

Envoyez le **lien de votre dépôt GitHub** (public, ou partagé avec l'enseignant) avec l'intitulé **MBAESG_EVALUATION_ARCHITECTURE_BIGDATA_M1_2026** à l'adresse suivante : **axel@logbrain.fr**.

> [!NOTE]
> Indiquez dans l'e-mail les noms des deux membres du binôme et le nom exact de votre compte Snowflake si vous souhaitez que l'enseignant vérifie votre appli Streamlit.

---

⬅️ [Retour au sommaire](README.md) · 🔙 [Chapitre 4 · Charger et analyser des données massives](4.CITIBIKE.md)
