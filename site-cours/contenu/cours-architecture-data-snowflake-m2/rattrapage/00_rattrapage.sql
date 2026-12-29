-- =====================================================================
-- Chapitre 0 · Script de rattrapage de la Partie 2 (M2)
-- Reconstruit en une fois ce que la Partie 1 (chapitres 3 et 4) a construit :
--   A. l'entrepôt DATACAFE_WH et la couche bronze de DATACAFE (ventes, produits, régions, avis JSON)
--   B. le schéma en étoile GOLD de DATACAFE (3 dimensions + 1 table de faits)
--   C. la base CITIBIKE et la table TRIPS (les trajets Citi Bike chargés depuis S3)
--   D. les contrôles et l'extinction de l'entrepôt
-- À exécuter dans une worksheet Snowsight, avec « Run All » (Ctrl+Maj+Entrée).
-- Rejouable : CREATE OR REPLACE partout, on peut le relancer sans risque.
-- Durée : 3 à 5 minutes (surtout le chargement de TRIPS). Coût : moins d'un crédit.
-- =====================================================================

USE ROLE ACCOUNTADMIN;

-- ---------------------------------------------------------------------
-- A. L'entrepôt et la couche BRONZE de DATACAFE
-- ---------------------------------------------------------------------
CREATE OR REPLACE WAREHOUSE DATACAFE_WH
  WAREHOUSE_SIZE      = 'XSMALL'   -- 1 crédit par heure, le plus petit
  AUTO_SUSPEND        = 60         -- s'éteint après 60 secondes sans travail
  AUTO_RESUME         = TRUE       -- se rallume tout seul quand une requête arrive
  INITIALLY_SUSPENDED = TRUE       -- créé éteint
  COMMENT = 'Entrepôt du cours DataCafé';
USE WAREHOUSE DATACAFE_WH;

CREATE OR REPLACE DATABASE DATACAFE;
CREATE OR REPLACE SCHEMA DATACAFE.BRONZE;
USE SCHEMA DATACAFE.BRONZE;

-- Les ventes (contenu de data/ventes.csv) : une ligne = un produit vendu un jour dans une boutique.
-- quantite = nombre de tasses, prix_unitaire = prix d'une tasse (2,00 à 3,80 €)
CREATE OR REPLACE TABLE VENTES (
    date          DATE,
    produit       STRING,
    region        STRING,
    quantite      INTEGER,
    prix_unitaire NUMBER(10, 2)
);
INSERT INTO VENTES (date, produit, region, quantite, prix_unitaire) VALUES
  -- Semaine du 2 mars (cours 1, chapitre 2)
  ('2026-03-02', 'Espresso',   'Paris',      42, 2.00),
  ('2026-03-02', 'Cappuccino', 'Lyon',       18, 3.50),
  ('2026-03-02', 'Latte',      'Marseille',  12, 3.80),
  ('2026-03-03', 'Espresso',   'Lyon',       25, 2.00),
  ('2026-03-03', 'Cappuccino', 'Paris',      30, 3.50),
  ('2026-03-03', 'Latte',      'Paris',      22, 3.80),
  ('2026-03-04', 'Espresso',   'Marseille',  19, 2.00),
  ('2026-03-04', 'Cappuccino', 'Marseille',  14, 3.50),
  ('2026-03-04', 'Latte',      'Lyon',       16, 3.80),
  ('2026-03-05', 'Espresso',   'Paris',      51, 2.00),
  ('2026-03-05', 'Cappuccino', 'Lyon',       21, 3.50),
  ('2026-03-05', 'Latte',      'Paris',      28, 3.80),
  ('2026-03-06', 'Espresso',   'Lyon',       33, 2.00),
  ('2026-03-06', 'Cappuccino', 'Paris',      37, 3.50),
  ('2026-03-06', 'Latte',      'Marseille',  15, 3.80),
  -- Semaine du 9 mars (après le nettoyage dbt du cours 1, chapitre 7)
  ('2026-03-09', 'Espresso',   'Paris',      45, 2.00),
  ('2026-03-09', 'Cappuccino', 'Lyon',       24, 3.50),
  ('2026-03-09', 'Latte',      'Marseille',  10, 3.80),
  ('2026-03-10', 'Espresso',   'Lyon',       30, 2.00),
  ('2026-03-10', 'Cappuccino', 'Paris',      33, 3.50),
  ('2026-03-10', 'Latte',      'Lyon',       20, 3.80),
  ('2026-03-11', 'Espresso',   'Marseille',  18, 2.00),
  ('2026-03-11', 'Cappuccino', 'Marseille',  16, 3.50),
  ('2026-03-11', 'Latte',      'Paris',      25, 3.80),
  ('2026-03-12', 'Espresso',   'Paris',      48, 2.00),
  ('2026-03-12', 'Cappuccino', 'Lyon',       26, 3.50),
  ('2026-03-12', 'Latte',      'Lyon',       18, 3.80),
  ('2026-03-13', 'Espresso',   'Lyon',       35, 2.00),
  ('2026-03-13', 'Cappuccino', 'Paris',      40, 3.50),
  ('2026-03-13', 'Latte',      'Marseille',  14, 3.80),
  -- Semaine du 6 avril : ouverture de Lille, arrivée du Moka
  ('2026-04-06', 'Espresso',   'Paris',      40, 2.00),
  ('2026-04-06', 'Moka',       'Lyon',       15, 2.50),
  ('2026-04-06', 'Latte',      'Lille',      12, 3.80),
  ('2026-04-06', 'Cappuccino', 'Paris',      45, 3.50),
  ('2026-04-07', 'Cappuccino', 'Marseille',  18, 3.50),
  ('2026-04-07', 'Espresso',   'Lille',      20, 2.00),
  ('2026-04-07', 'Moka',       'Paris',      24, 2.50),
  ('2026-04-07', 'Latte',      'Lyon',       18, 3.80),
  ('2026-04-08', 'Latte',      'Paris',      26, 3.80),
  ('2026-04-08', 'Espresso',   'Lyon',       28, 2.00),
  ('2026-04-08', 'Cappuccino', 'Lille',      16, 3.50),
  ('2026-04-08', 'Moka',       'Marseille',  18, 2.50),
  ('2026-04-09', 'Espresso',   'Marseille',  22, 2.00),
  ('2026-04-09', 'Cappuccino', 'Paris',      35, 3.50),
  ('2026-04-09', 'Latte',      'Lyon',       22, 3.80),
  ('2026-04-09', 'Espresso',   'Lille',      12, 2.00),
  ('2026-04-10', 'Moka',       'Lille',      18, 2.50),
  ('2026-04-10', 'Cappuccino', 'Lyon',       25, 3.50),
  ('2026-04-10', 'Espresso',   'Paris',      46, 2.00),
  ('2026-04-10', 'Latte',      'Marseille',  10, 3.80);

-- Le catalogue (data/produits.csv)
CREATE OR REPLACE TABLE PRODUITS (produit STRING, categorie STRING, origine STRING);
INSERT INTO PRODUITS (produit, categorie, origine) VALUES
    ('Espresso',   'Café noir',    'Brésil'),
    ('Moka',       'Café noir',    'Éthiopie'),
    ('Cappuccino', 'Café au lait', 'Colombie'),
    ('Latte',      'Café au lait', 'Guatemala');

-- Les villes, leurs responsables et leur objectif de CA PAR SEMAINE (data/regions.csv)
CREATE OR REPLACE TABLE REGIONS (region STRING, responsable STRING, objectif_ca INTEGER);
INSERT INTO REGIONS (region, responsable, objectif_ca) VALUES
    ('Paris',     'Karim', 600),
    ('Lyon',      'Tom',   350),
    ('Marseille', 'Sofia', 180),
    ('Lille',     'Léa',   250);

-- Les avis clients en JSON (data/avis_clients.json) : une colonne VARIANT, un avis par ligne
CREATE OR REPLACE TABLE AVIS_RAW (v VARIANT);
INSERT INTO AVIS_RAW (v)
SELECT f.value
FROM TABLE(FLATTEN(INPUT => PARSE_JSON($$
[
  {"id_avis": 1, "date": "2026-03-03", "produit": "Espresso", "note": 5, "client": {"prenom": "Camille", "ville": "Paris"}, "langue": "fr", "commentaire": "Un espresso intense et parfaitement torréfié, livré en 24h. Je recommande !"},
  {"id_avis": 2, "date": "2026-03-05", "produit": "Cappuccino", "note": 2, "client": {"prenom": "Hugo", "ville": "Marseille"}, "langue": "fr", "commentaire": "Paquet arrivé ouvert et café un peu fade. Déçu."},
  {"id_avis": 3, "date": "2026-03-10", "produit": "Latte", "note": 4, "client": {"prenom": "Emma", "ville": "Paris"}, "langue": "en", "commentaire": "Smooth and creamy, my morning latte has never been better."},
  {"id_avis": 4, "date": "2026-04-08", "produit": "Moka", "note": 1, "client": {"prenom": "Lukas", "ville": "Marseille"}, "langue": "de", "commentaire": "Viel zu bitter und die Lieferung kam eine Woche zu spät."},
  {"id_avis": 5, "date": "2026-04-09", "produit": "Espresso", "note": 5, "client": {"prenom": "Lucía", "ville": "Lyon"}, "langue": "es", "commentaire": "¡Excelente café! El aroma llena toda la cocina."},
  {"id_avis": 6, "date": "2026-04-09", "produit": "Moka", "note": 4, "client": {"prenom": "Nathan", "ville": "Paris"}, "langue": "fr", "commentaire": "Très bon moka, notes de chocolat. Un peu cher quand même."},
  {"id_avis": 7, "date": "2026-04-10", "produit": "Latte", "note": 3, "client": {"prenom": "Chloé", "ville": "Lyon"}, "langue": "fr", "commentaire": "Correct, sans plus. L'emballage est joli."},
  {"id_avis": 8, "date": "2026-04-10", "produit": "Moka", "note": 5, "client": {"prenom": "Inès", "ville": "Lille"}, "langue": "fr", "commentaire": "Mon café préféré ! Le service client a été adorable."}
]
$$))) f;

-- La vue AVIS : lire le JSON comme un tableau (:clé pour descendre, ::TYPE pour convertir)
CREATE OR REPLACE VIEW AVIS AS
SELECT
    v:id_avis::INT              AS id_avis,
    v:"date"::DATE              AS date_avis,
    v:produit::STRING           AS produit,
    v:note::INT                 AS note,
    v:client:prenom::STRING     AS prenom,
    v:client:ville::STRING      AS ville,
    v:langue::STRING            AS langue,
    v:commentaire::STRING       AS commentaire
FROM AVIS_RAW;

-- ---------------------------------------------------------------------
-- B. Le schéma en étoile GOLD
-- ---------------------------------------------------------------------
CREATE OR REPLACE SCHEMA DATACAFE.GOLD;
USE SCHEMA DATACAFE.GOLD;

-- Dimension DATE : le calendrier de mars et avril 2026, 61 jours (attention : tableaux Snowflake numérotés à partir de 0)
CREATE OR REPLACE TABLE DIM_DATE AS
WITH jours AS (
    SELECT DATEADD(day, ROW_NUMBER() OVER (ORDER BY SEQ4()) - 1, '2026-03-01'::DATE) AS jour
    FROM TABLE(GENERATOR(ROWCOUNT => 61))
)
SELECT
    TO_CHAR(jour, 'YYYYMMDD')::INTEGER AS date_id,
    jour                               AS date_complete,
    YEAR(jour)                         AS annee,
    QUARTER(jour)                      AS trimestre,
    MONTH(jour)                        AS mois,
    ARRAY_CONSTRUCT('janvier','février','mars','avril','mai','juin','juillet','août',
                    'septembre','octobre','novembre','décembre')[MONTH(jour) - 1]::STRING AS nom_mois,
    ARRAY_CONSTRUCT('lundi','mardi','mercredi','jeudi','vendredi','samedi',
                    'dimanche')[DAYOFWEEKISO(jour) - 1]::STRING                         AS jour_semaine,
    DAYOFWEEKISO(jour) >= 6            AS est_weekend
FROM jours;

-- Dimensions PRODUIT et RÉGION, avec des clés de substitution
CREATE OR REPLACE TABLE DIM_PRODUIT AS
SELECT ROW_NUMBER() OVER (ORDER BY produit) AS produit_id,
       produit AS nom_produit, categorie, origine
FROM DATACAFE.BRONZE.PRODUITS;

CREATE OR REPLACE TABLE DIM_REGION AS
SELECT ROW_NUMBER() OVER (ORDER BY region) AS region_id,
       region AS nom_region, responsable, objectif_ca
FROM DATACAFE.BRONZE.REGIONS;

-- Table de FAITS : une ligne = une vente (des clés + des mesures)
CREATE OR REPLACE TABLE FAIT_VENTES AS
SELECT
    ROW_NUMBER() OVER (ORDER BY v.date)  AS vente_id,
    TO_CHAR(v.date, 'YYYYMMDD')::INTEGER AS date_id,
    p.produit_id,
    r.region_id,
    v.quantite,
    v.prix_unitaire,
    v.quantite * v.prix_unitaire         AS montant
FROM DATACAFE.BRONZE.VENTES AS v
JOIN DIM_PRODUIT AS p ON p.nom_produit = v.produit
JOIN DIM_REGION  AS r ON r.nom_region  = v.region;

-- ---------------------------------------------------------------------
-- C. Les trajets Citi Bike (base CITIBIKE, table TRIPS)
-- ---------------------------------------------------------------------
CREATE OR REPLACE DATABASE CITIBIKE;
USE SCHEMA CITIBIKE.PUBLIC;

CREATE OR REPLACE TABLE TRIPS (
    tripduration            INTEGER,
    starttime               TIMESTAMP,
    stoptime                TIMESTAMP,
    start_station_id        INTEGER,
    start_station_name      STRING,
    start_station_latitude  FLOAT,
    start_station_longitude FLOAT,
    end_station_id          INTEGER,
    end_station_name        STRING,
    end_station_latitude    FLOAT,
    end_station_longitude   FLOAT,
    bikeid                  INTEGER,
    membership_type         STRING,
    usertype                STRING,
    birth_year              INTEGER,
    gender                  INTEGER
);

-- Le stage (OÙ sont les fichiers) et le format (COMMENT les lire)
CREATE OR REPLACE STAGE CITIBIKE_TRIPS
  URL = 's3://logbrain-datalake/datasets/citibike-trips-csv/';

CREATE OR REPLACE FILE FORMAT CSV_FORMAT
  TYPE = 'CSV'
  FIELD_DELIMITER = ','
  SKIP_HEADER = 0                       -- ces fichiers n'ont PAS de ligne d'en-tête
  FIELD_OPTIONALLY_ENCLOSED_BY = '"'
  NULL_IF = ('')
  COMPRESSION = 'AUTO';

-- Le chargement en SMALL (plus rapide), puis retour immédiat en XSMALL
ALTER WAREHOUSE DATACAFE_WH SET WAREHOUSE_SIZE = 'SMALL';
COPY INTO TRIPS
FROM @CITIBIKE_TRIPS
FILE_FORMAT = (FORMAT_NAME = 'CSV_FORMAT')
PATTERN = '.*trips_.*[.]csv[.]gz';
ALTER WAREHOUSE DATACAFE_WH SET WAREHOUSE_SIZE = 'XSMALL';

-- ---------------------------------------------------------------------
-- D. Les contrôles : comparez avec les valeurs attendues
-- ---------------------------------------------------------------------
SELECT 'DATACAFE.BRONZE.VENTES'   AS objet, COUNT(*)::STRING AS valeur, '50'      AS attendu FROM DATACAFE.BRONZE.VENTES
UNION ALL SELECT 'DATACAFE.BRONZE.AVIS', COUNT(*)::STRING, '8'       FROM DATACAFE.BRONZE.AVIS
UNION ALL SELECT 'DATACAFE.GOLD.DIM_PRODUIT', COUNT(*)::STRING, '4'  FROM DATACAFE.GOLD.DIM_PRODUIT
UNION ALL SELECT 'DATACAFE.GOLD.DIM_REGION',  COUNT(*)::STRING, '4'  FROM DATACAFE.GOLD.DIM_REGION
UNION ALL SELECT 'DATACAFE.GOLD.DIM_DATE',    COUNT(*)::STRING, '61' FROM DATACAFE.GOLD.DIM_DATE
UNION ALL SELECT 'DATACAFE.GOLD.FAIT_VENTES', COUNT(*)::STRING, '50' FROM DATACAFE.GOLD.FAIT_VENTES
UNION ALL SELECT 'CA total (FAIT_VENTES)', SUM(montant)::STRING, '3626.90' FROM DATACAFE.GOLD.FAIT_VENTES
UNION ALL SELECT 'CITIBIKE.PUBLIC.TRIPS', COUNT(*)::STRING, 'plusieurs millions' FROM CITIBIKE.PUBLIC.TRIPS;

-- Économisez vos crédits : on éteint l'entrepôt
ALTER WAREHOUSE DATACAFE_WH SUSPEND;
