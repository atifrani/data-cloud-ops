# 📋 L'antisèche Snowflake

> Gardez-la ouverte dans un onglet pendant les exercices : c'est autorisé, et même recommandé ! 😉
> Les commandes sont présentées dans l'ordre où vous les découvrez en séance. Les noms comme `MA_TABLE`, `MON_STAGE`, `<VOTRE_PSEUDO>` ou `<VOTRE_UTILISATEUR>` sont à remplacer par les vôtres.

## 🧭 Le contexte : où suis-je ? (chapitre 3)

```sql
USE ROLE ACCOUNTADMIN;            -- avec quels droits ?
USE WAREHOUSE DATACAFE_WH;        -- quel moteur de calcul ?
USE DATABASE DATACAFE;            -- dans quelle base ?
USE SCHEMA BRONZE;                -- dans quel rayon ?

SELECT CURRENT_ROLE(), CURRENT_WAREHOUSE(), CURRENT_DATABASE(), CURRENT_SCHEMA();
```

> Le nom complet d'une table évite les surprises : `BASE.SCHEMA.TABLE`, par exemple `DATACAFE.GOLD.FAIT_VENTES`.

## ☕ Les entrepôts virtuels (chapitres 3 et 4)

```sql
CREATE OR REPLACE WAREHOUSE DATACAFE_WH
  WAREHOUSE_SIZE = 'XSMALL'
  AUTO_SUSPEND = 60            -- s'endort après 60 secondes sans requête
  AUTO_RESUME = TRUE           -- se réveille tout seul
  INITIALLY_SUSPENDED = TRUE;  -- ne démarre pas tout de suite

ALTER WAREHOUSE DATACAFE_WH SET WAREHOUSE_SIZE = 'SMALL';   -- changer de taille
ALTER WAREHOUSE DATACAFE_WH SUSPEND;                        -- éteindre maintenant
SHOW WAREHOUSES;
```

| Taille | XSMALL | SMALL | MEDIUM | LARGE | XLARGE |
|---|---|---|---|---|---|
| Crédits par heure | 1 | 2 | 4 | 8 | 16 |

## 🏗️ Bases, schémas, tables, vues (chapitre 3)

```sql
CREATE DATABASE IF NOT EXISTS DATACAFE;
CREATE SCHEMA IF NOT EXISTS DATACAFE.BRONZE;

CREATE OR REPLACE TABLE VENTES (
    date          DATE,
    produit       STRING,
    region        STRING,
    quantite      INTEGER,
    prix_unitaire NUMBER(10, 2)
);

CREATE OR REPLACE VIEW MA_VUE AS SELECT ... ;

SHOW DATABASES;   SHOW SCHEMAS;   SHOW TABLES;   SHOW VIEWS;
DESC TABLE VENTES;                -- les colonnes et leurs types
```

> ⚠️ `CREATE OR REPLACE` **remplace** l'objet s'il existe déjà, et donc **vide** la table. Pour ne rien écraser : `CREATE ... IF NOT EXISTS`.

## 🧩 Le JSON et le type `VARIANT` (chapitres 3 et 4)

```sql
CREATE OR REPLACE TABLE AVIS_RAW (v VARIANT);

SELECT v:produit::STRING        AS produit,     -- un champ, converti en texte
       v:note::INTEGER          AS note,        -- converti en nombre
       v:client:ville::STRING   AS ville        -- un champ imbriqué
FROM AVIS_RAW;

SELECT PARSE_JSON('{"note": 5}');               -- transformer un texte en JSON
```

## 📦 Charger des fichiers (chapitres 4 et 5)

```sql
-- 1. Où sont les fichiers ? (le / final compte !)
CREATE OR REPLACE STAGE MON_STAGE
  URL = 's3://mon-bucket/mon-dossier/';
LIST @MON_STAGE;

-- 2. Comment les lire ?
CREATE OR REPLACE FILE FORMAT MON_CSV
  TYPE = 'CSV'
  FIELD_DELIMITER = ','
  SKIP_HEADER = 1                       -- 0 si le fichier n'a pas de ligne d'en-tête !
  FIELD_OPTIONALLY_ENCLOSED_BY = '"'
  NULL_IF = ('', 'NULL');

CREATE OR REPLACE FILE FORMAT MON_JSON
  TYPE = 'JSON'
  STRIP_OUTER_ARRAY = TRUE;             -- un fichier = un grand tableau [ ... ]

-- 3. Jeter un œil avant de charger
SELECT $1, $2, $3 FROM @MON_STAGE (FILE_FORMAT => 'MON_CSV') LIMIT 10;

-- 4. Charger
COPY INTO MA_TABLE
  FROM @MON_STAGE
  FILE_FORMAT = (FORMAT_NAME = 'MON_CSV')
  PATTERN = '.*\.csv.*';
```

> Snowflake se souvient des fichiers déjà chargés (pendant 64 jours) : relancer le même `COPY INTO` ne crée pas de doublons. Pour vider une table : `TRUNCATE TABLE MA_TABLE;`.

## ⏳ Time Travel et clonage (chapitres 3, 4 et 8)

```sql
SELECT * FROM VENTES AT(OFFSET => -60*5);               -- il y a 5 minutes
SELECT * FROM VENTES BEFORE(STATEMENT => 'id_requete'); -- juste avant une requête

UPDATE VENTES SET quantite = 0;          -- oups !
SET oups = LAST_QUERY_ID();              -- à faire IMMÉDIATEMENT après
CREATE TABLE VENTES_OK CLONE VENTES BEFORE(STATEMENT => $oups);
ALTER TABLE VENTES SWAP WITH VENTES_OK;  -- on vérifie VENTES_OK avant
DROP TABLE VENTES_OK;

DROP TABLE VENTES;
UNDROP TABLE VENTES;                     -- ressuscitée !

CREATE TABLE VENTES_DEV CLONE VENTES;                 -- clone d'une table
CREATE DATABASE DATACAFE_DEV CLONE DATACAFE;          -- clone d'une base entière
```

## ⏱️ Automatiser (chapitre 5)

```sql
-- Une tâche planifiée (créée SUSPENDUE)
CREATE OR REPLACE TASK MA_TACHE
  WAREHOUSE = DATAPIPELINES_WH
  SCHEDULE  = 'USING CRON */2 * * * * UTC'     -- toutes les 2 minutes
AS
  INSERT INTO ... ;

-- Une tâche enfant, lancée après sa parente
CREATE OR REPLACE TASK MA_TACHE_ENFANT
  WAREHOUSE = DATAPIPELINES_WH
  AFTER MA_TACHE
AS
  ... ;

ALTER TASK MA_TACHE_ENFANT RESUME;   -- d'abord les enfants...
ALTER TASK MA_TACHE RESUME;          -- ...puis la racine
ALTER TASK MA_TACHE SUSPEND;         -- 🧹 TOUJOURS suspendre à la fin !
SHOW TASKS;
SELECT * FROM TABLE(INFORMATION_SCHEMA.TASK_HISTORY()) ORDER BY SCHEDULED_TIME DESC;

-- Un stream : le carnet des nouveautés d'une table
CREATE OR REPLACE STREAM MON_STREAM ON TABLE MA_TABLE;
SELECT *, METADATA$ACTION FROM MON_STREAM;

-- Une table dynamique : Snowflake la tient à jour tout seul
CREATE OR REPLACE DYNAMIC TABLE MA_TABLE_DYN
  TARGET_LAG = '1 minute'
  WAREHOUSE  = DATAPIPELINES_WH
AS
  SELECT produit, SUM(montant) AS ca FROM MA_TABLE GROUP BY produit;
```

| CRON | Signification |
|---|---|
| `* * * * *` | toutes les minutes |
| `*/2 * * * *` | toutes les 2 minutes |
| `2 * * * *` | à la minute 2 de chaque heure (une fois par heure !) |
| `0 6 * * *` | tous les jours à 6h00 |
| `0 9-17 * * 1-5` | toutes les heures de 9h à 17h, du lundi au vendredi |

## 🤖 Les fonctions IA Cortex (chapitre 7)

```sql
SELECT SNOWFLAKE.CORTEX.TRANSLATE('Viel zu bitter', 'de', 'fr');          -- traduire
SELECT SNOWFLAKE.CORTEX.SENTIMENT('Mon café préféré !');                  -- de -1 à 1
SELECT SNOWFLAKE.CORTEX.SUMMARIZE(texte_long);                            -- résumer
SELECT SNOWFLAKE.CORTEX.EXTRACT_ANSWER(texte, 'Quel est le problème ?');  -- questions-réponses
SELECT SNOWFLAKE.CORTEX.COMPLETE('mistral-large2', 'Votre prompt ici');     -- prompt libre
```

> ⚠️ Une fonction IA dans un `SELECT ... FROM` est appelée **une fois par ligne**. Testez sur un échantillon (`LIMIT 10`), calculez les agrégats en SQL, puis envoyez **un seul** prompt.

## 🐙 Snowflake branché sur GitHub (chapitre 8)

```sql
CREATE OR REPLACE API INTEGRATION GITHUB_INTEGRATION
  API_PROVIDER = git_https_api
  API_ALLOWED_PREFIXES = ('https://github.com/<VOTRE_PSEUDO>')
  ENABLED = TRUE;

CREATE OR REPLACE GIT REPOSITORY DATACAFE_REPO
  API_INTEGRATION = GITHUB_INTEGRATION
  ORIGIN = 'https://github.com/<VOTRE_PSEUDO>/datacafe-snowflake.git';

ALTER GIT REPOSITORY DATACAFE_REPO FETCH;              -- le « git pull » de Snowflake
LS @DATACAFE_REPO/branches/main/sql/;
EXECUTE IMMEDIATE FROM @DATACAFE_REPO/branches/main/sql/MON_SCRIPT.sql;
```

## 🔑 Rôles et droits (chapitre 8)

```sql
CREATE ROLE IF NOT EXISTS ANALYSTE_DATACAFE;
GRANT USAGE ON WAREHOUSE DATACAFE_WH          TO ROLE ANALYSTE_DATACAFE;
GRANT USAGE ON DATABASE DATACAFE              TO ROLE ANALYSTE_DATACAFE;
GRANT USAGE ON SCHEMA DATACAFE.GOLD           TO ROLE ANALYSTE_DATACAFE;
GRANT SELECT ON ALL TABLES IN SCHEMA DATACAFE.GOLD TO ROLE ANALYSTE_DATACAFE;
GRANT ROLE ANALYSTE_DATACAFE TO USER <VOTRE_UTILISATEUR>;
SHOW GRANTS TO ROLE ANALYSTE_DATACAFE;
```

## 📊 Streamlit dans Snowflake (chapitres 4, 7 et 8)

```python
import streamlit as st
from snowflake.snowpark.context import get_active_session

session = get_active_session()                    # la connexion, déjà ouverte pour vous
df = session.sql("SELECT ... ").to_pandas()       # le résultat dans un DataFrame

st.title("DataCafé")
st.metric("Chiffre d'affaires", f"{df['CA'].sum():.2f} €")
st.bar_chart(df, x="REGION", y="CA")
st.dataframe(df)
```

> Les noms de colonnes renvoyés par Snowflake sont en **MAJUSCULES** : `df["CA"]`, pas `df["ca"]`.

## 🧹 Avant de partir (à la fin de chaque séance)

```sql
SHOW TASKS;                                   -- la colonne "state" doit être "suspended"
ALTER TASK MA_TACHE SUSPEND;                  -- pour chaque tâche encore "started"
SHOW WAREHOUSES;                              -- toutes en XSMALL avec AUTO_SUSPEND
ALTER WAREHOUSE MON_WH SET WAREHOUSE_SIZE = 'XSMALL';
ALTER WAREHOUSE MON_WH SUSPEND;
```

## 💾 Et toujours, dans le terminal

```bash
git switch -c chapN-sujet           # une branche par chapitre
git add sql/0N_mon_script.sql
git commit -m "Chapitre N : ..."
git push -u origin chapN-sujet      # puis Pull Request sur GitHub
git switch main && git pull         # après la fusion
```

---

⬅️ [Retour au sommaire](README.md) · 📖 [Le glossaire](GLOSSAIRE.md) · 📋 [L'antisèche Git du cours 1](../cours-devops-git/MEMO-GIT.md)
