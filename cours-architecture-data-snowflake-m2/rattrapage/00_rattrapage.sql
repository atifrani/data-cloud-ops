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

-- Les ventes (contenu de data/ventes.csv)
CREATE OR REPLACE TABLE VENTES (
    date          DATE,
    produit       STRING,
    region        STRING,
    quantite      INTEGER,
    prix_unitaire NUMBER(10, 2)
);
INSERT INTO VENTES (date, produit, region, quantite, prix_unitaire) VALUES
  ('2026-01-05', 'Espresso',   'Paris',     3, 10.00),
  ('2026-01-08', 'Cappuccino', 'Marseille', 2, 12.50),
  ('2026-01-12', 'Moka',       'Lyon',      1, 15.00),
  ('2026-01-15', 'Espresso',   'Lille',     5, 10.00),
  ('2026-01-20', 'Latte',      'Paris',     2, 11.00),
  ('2026-01-27', 'Cappuccino', 'Paris',     4, 12.50),
  ('2026-02-02', 'Moka',       'Marseille', 2, 15.00),
  ('2026-02-06', 'Espresso',   'Lyon',      7, 10.00),
  ('2026-02-10', 'Latte',      'Lille',     3, 11.00),
  ('2026-02-14', 'Moka',       'Paris',     4, 15.00),
  ('2026-02-18', 'Cappuccino', 'Lille',     2, 12.50),
  ('2026-02-25', 'Espresso',   'Marseille', 2, 10.00),
  ('2026-03-03', 'Latte',      'Lyon',      5, 11.00),
  ('2026-03-09', 'Cappuccino', 'Lyon',      3, 12.50),
  ('2026-03-14', 'Espresso',   'Paris',     4, 10.00),
  ('2026-03-19', 'Moka',       'Lille',     2, 15.00),
  ('2026-03-24', 'Latte',      'Marseille', 1, 11.00),
  ('2026-03-30', 'Cappuccino', 'Marseille', 6, 12.50);

-- Le catalogue (data/produits.csv)
CREATE OR REPLACE TABLE PRODUITS (produit STRING, categorie STRING, origine STRING);
INSERT INTO PRODUITS (produit, categorie, origine) VALUES
    ('Espresso',   'Café noir',    'Brésil'),
    ('Moka',       'Café noir',    'Éthiopie'),
    ('Cappuccino', 'Café au lait', 'Colombie'),
    ('Latte',      'Café au lait', 'Guatemala');

-- Les villes et leurs responsables (data/regions.csv)
CREATE OR REPLACE TABLE REGIONS (region STRING, responsable STRING, objectif_ca INTEGER);
INSERT INTO REGIONS (region, responsable, objectif_ca) VALUES
    ('Paris',     'Karim', 200),
    ('Lyon',      'Tom',   150),
    ('Marseille', 'Sofia', 180),
    ('Lille',     'Léa',   150);

-- Les avis clients en JSON (data/avis_clients.json) : une colonne VARIANT, un avis par ligne
CREATE OR REPLACE TABLE AVIS_RAW (v VARIANT);
INSERT INTO AVIS_RAW (v)
SELECT f.value
FROM TABLE(FLATTEN(INPUT => PARSE_JSON($$
[
  {"id_avis": 1, "date": "2026-01-06", "produit": "Espresso", "note": 5, "client": {"prenom": "Camille", "ville": "Paris"}, "langue": "fr", "commentaire": "Un espresso intense et parfaitement torréfié, livré en 24h. Je recommande !"},
  {"id_avis": 2, "date": "2026-01-09", "produit": "Cappuccino", "note": 2, "client": {"prenom": "Hugo", "ville": "Marseille"}, "langue": "fr", "commentaire": "Paquet arrivé ouvert et café un peu fade. Déçu."},
  {"id_avis": 3, "date": "2026-01-21", "produit": "Latte", "note": 4, "client": {"prenom": "Emma", "ville": "Paris"}, "langue": "en", "commentaire": "Smooth and creamy, my morning latte has never been better."},
  {"id_avis": 4, "date": "2026-02-03", "produit": "Moka", "note": 1, "client": {"prenom": "Lukas", "ville": "Marseille"}, "langue": "de", "commentaire": "Viel zu bitter und die Lieferung kam eine Woche zu spät."},
  {"id_avis": 5, "date": "2026-02-07", "produit": "Espresso", "note": 5, "client": {"prenom": "Lucía", "ville": "Lyon"}, "langue": "es", "commentaire": "¡Excelente café! El aroma llena toda la cocina."},
  {"id_avis": 6, "date": "2026-02-15", "produit": "Moka", "note": 4, "client": {"prenom": "Nathan", "ville": "Paris"}, "langue": "fr", "commentaire": "Très bon moka, notes de chocolat. Un peu cher quand même."},
  {"id_avis": 7, "date": "2026-03-04", "produit": "Latte", "note": 3, "client": {"prenom": "Chloé", "ville": "Lyon"}, "langue": "fr", "commentaire": "Correct, sans plus. L'emballage est joli."},
  {"id_avis": 8, "date": "2026-03-20", "produit": "Moka", "note": 5, "client": {"prenom": "Inès", "ville": "Lille"}, "langue": "fr", "commentaire": "Mon café préféré ! Le service client a été adorable."}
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

-- Dimension DATE : le calendrier du 1er trimestre 2026 (attention : tableaux Snowflake numérotés à partir de 0)
CREATE OR REPLACE TABLE DIM_DATE AS
WITH jours AS (
    SELECT DATEADD(day, ROW_NUMBER() OVER (ORDER BY SEQ4()) - 1, '2026-01-01'::DATE) AS jour
    FROM TABLE(GENERATOR(ROWCOUNT => 90))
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
SELECT 'DATACAFE.BRONZE.VENTES'   AS objet, COUNT(*)::STRING AS valeur, '18'      AS attendu FROM DATACAFE.BRONZE.VENTES
UNION ALL SELECT 'DATACAFE.BRONZE.AVIS', COUNT(*)::STRING, '8'       FROM DATACAFE.BRONZE.AVIS
UNION ALL SELECT 'DATACAFE.GOLD.DIM_PRODUIT', COUNT(*)::STRING, '4'  FROM DATACAFE.GOLD.DIM_PRODUIT
UNION ALL SELECT 'DATACAFE.GOLD.DIM_REGION',  COUNT(*)::STRING, '4'  FROM DATACAFE.GOLD.DIM_REGION
UNION ALL SELECT 'DATACAFE.GOLD.DIM_DATE',    COUNT(*)::STRING, '90' FROM DATACAFE.GOLD.DIM_DATE
UNION ALL SELECT 'DATACAFE.GOLD.FAIT_VENTES', COUNT(*)::STRING, '18' FROM DATACAFE.GOLD.FAIT_VENTES
UNION ALL SELECT 'CA total (FAIT_VENTES)', SUM(montant)::STRING, '678.50' FROM DATACAFE.GOLD.FAIT_VENTES
UNION ALL SELECT 'CITIBIKE.PUBLIC.TRIPS', COUNT(*)::STRING, 'plusieurs millions' FROM CITIBIKE.PUBLIC.TRIPS;

-- Économisez vos crédits : on éteint l'entrepôt
ALTER WAREHOUSE DATACAFE_WH SUSPEND;
