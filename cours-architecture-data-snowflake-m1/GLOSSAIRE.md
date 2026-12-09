# 📖 Glossaire

> Un mot vous bloque ? Il est sûrement ici, expliqué simplement. Le chapitre où il apparaît pour la première fois est indiqué entre parenthèses.
> 💡 Utilisez `Ctrl + F` (ou `Cmd + F` sur Mac) pour chercher un mot dans cette page. Les mots de Git, GitHub, DuckDB et dbt sont aussi dans le [glossaire du cours 1](../cours-devops-git/GLOSSAIRE.md).

| Terme | Définition simple |
|---|---|
| **Agrégat** / **agrégation** (ch. 1) | Un chiffre qui résume plusieurs lignes : une somme, une moyenne, un nombre de lignes... En SQL : `SUM`, `AVG`, `COUNT`, souvent avec `GROUP BY`. |
| **API Integration** (ch. 8) | Objet Snowflake qui autorise Snowflake à parler à un service extérieur, par exemple GitHub, et seulement à certaines adresses. |
| **Architecture médaillon** (ch. 2) | Organisation des données en trois couches : 🥉 **bronze** (brut), 🥈 **silver** (nettoyé), 🥇 **gold** (prêt pour l'analyse). |
| **AUTO_SUSPEND** / **AUTO_RESUME** (ch. 3) | Réglages d'un entrepôt virtuel : il s'endort tout seul après N secondes sans requête, et se réveille tout seul à la requête suivante. Indispensables pour économiser les crédits. |
| **Big Data** (ch. 1) | Des données trop volumineuses, trop rapides ou trop variées pour les outils classiques. On les décrit avec les **4 V**. |
| **BI** / *Business Intelligence* (ch. 1) | L'informatique décisionnelle : l'ensemble des outils et méthodes qui transforment les données de l'entreprise en informations utiles aux décideurs. |
| **Bucket** (ch. 4) | Un « seau » de stockage dans le cloud (par exemple sur Amazon S3), qui contient des fichiers. Son adresse ressemble à `s3://nom-du-bucket/dossier/`. |
| **Cache de résultats** / *result cache* (ch. 4) | Snowflake garde le résultat d'une requête pendant 24 heures : si on relance exactement la même requête sur des données inchangées, la réponse est instantanée et ne consomme pas de calcul. |
| **Clé de substitution** / *surrogate key* (ch. 2) | Un numéro technique (1, 2, 3...) donné à chaque ligne d'une dimension, utilisé à la place du nom pour relier la table de faits aux dimensions. |
| **Clé étrangère** (ch. 2) | Une colonne qui pointe vers la clé d'une autre table (par exemple `produit_id` dans la table de faits). |
| **Clonage zéro copie** / *zero-copy cloning* (ch. 3) | Copie instantanée d'une table, d'un schéma ou d'une base, sans dupliquer les données tant qu'on ne les modifie pas. `CREATE ... CLONE ...` |
| **Cloud** (ch. 3) | Des serveurs, du stockage et des logiciels loués à la demande chez un fournisseur (AWS, Azure, Google Cloud), et utilisés à travers Internet. |
| **Constellation** (ch. 2) | Un modèle de données avec plusieurs tables de faits qui partagent des dimensions communes. |
| **COPY INTO** (ch. 4) | La commande Snowflake qui charge des fichiers d'un stage dans une table (ou, dans l'autre sens, qui exporte une table vers des fichiers). |
| **Cortex** (ch. 7) | Les services d'intelligence artificielle de Snowflake : des fonctions SQL qui traduisent, résument, mesurent le sentiment ou interrogent un modèle de langage. |
| **Crédit** (ch. 3) | L'unité de facturation du calcul dans Snowflake. Un entrepôt `XSMALL` consomme 1 crédit par heure de fonctionnement, et chaque taille au-dessus consomme le double. |
| **CRON** (ch. 5) | Une façon d'écrire un horaire en 5 champs : minute, heure, jour du mois, mois, jour de la semaine. `0 6 * * *` = tous les jours à 6h00 ; `*/2 * * * *` = toutes les 2 minutes. |
| **CSV** (ch. 1) | *Comma-Separated Values* : un tableau écrit en texte, une ligne par enregistrement, des valeurs séparées par des virgules. |
| **DAG** (ch. 5) | *Directed Acyclic Graph* : un enchaînement d'étapes reliées par des flèches, toujours dans le même sens, sans boucle. Un arbre de tâches ou un projet dbt forme un DAG. |
| **Data lake** (ch. 1) | Un « lac » où l'on stocke tous les fichiers bruts, quel que soit leur format, souvent dans un stockage cloud comme S3. |
| **Data mart** (ch. 2) | Un petit entrepôt (ou une simple vue) taillé pour un métier ou une question précise : les ventes de Paris, les avis clients... |
| **Data warehouse** / **entrepôt de données** (ch. 2) | La base de données centrale de l'analyse : elle **intègre** les données de toutes les sources, les **historise** et les **organise** pour répondre aux questions des décideurs. |
| **DataOps** (ch. 8) | L'application de la culture DevOps aux données : versionner, tester, automatiser et déployer les pipelines de données en toute sécurité. |
| **Dimension** (ch. 2) | Une table qui décrit un axe d'analyse : le produit, la ville, la date... On s'en sert pour filtrer et regrouper. |
| **Données non structurées** (ch. 1) | Des données sans format de tableau : textes libres, images, vidéos, sons. |
| **Données semi-structurées** (ch. 1) | Des données organisées mais souples, avec des champs imbriqués : JSON, XML, Parquet... |
| **Données structurées** (ch. 1) | Des données rangées en lignes et colonnes au format fixe, comme dans un tableau ou une base relationnelle. |
| **Édition** (ch. 3) | Le niveau d'abonnement Snowflake : Standard, Enterprise, Business Critical, Virtual Private Snowflake. Chaque niveau ajoute des fonctions (par exemple une rétention du Time Travel plus longue). |
| **ELT** (ch. 2) | *Extract, Load, Transform* : on charge d'abord les données brutes dans l'entrepôt, puis on les transforme en SQL, dans l'entrepôt. |
| **Entrepôt virtuel** / *virtual warehouse* (ch. 3) | Dans Snowflake, le moteur de calcul qui exécute les requêtes. Il n'a rien à voir avec le « data warehouse » : c'est le **barista**, pas l'entrepôt de grains ! |
| **ETL** (ch. 2) | *Extract, Transform, Load* : on extrait les données, on les transforme sur un serveur dédié, puis on les charge dans l'entrepôt. |
| **File format** (ch. 4) | Objet Snowflake qui décrit comment lire un fichier : type (CSV, JSON...), séparateur, ligne d'en-tête, guillemets... |
| **Flocon** / *snowflake schema* (ch. 2) | Un modèle en étoile dont certaines dimensions sont découpées en sous-dimensions (par exemple produit → catégorie). Rien à voir avec l'entreprise Snowflake ! |
| **4 V** (ch. 1) | Les quatre caractéristiques du Big Data : **V**olume, **V**élocité (vitesse), **V**ariété, **V**éracité. |
| **Grain** (ch. 2) | Ce que représente **une ligne** d'une table de faits : une vente, une commande, un avis, un jour... On le choisit avant de construire la table. |
| **Hallucination** (ch. 7) | Quand un modèle d'IA invente une information fausse, avec beaucoup d'assurance. D'où la règle : l'IA propose, l'humain vérifie. |
| **JSON** (ch. 1) | *JavaScript Object Notation* : un format texte de données semi-structurées, fait de paires `"clé": valeur`, d'objets `{ }` et de listes `[ ]`. |
| **Key-pair** / **paire de clés** (ch. 6) | Une méthode de connexion sans mot de passe : une clé **privée** reste sur votre ordinateur (jamais dans Git !), la clé **publique** est donnée à Snowflake. |
| **KPI** (ch. 1) | *Key Performance Indicator* : un indicateur clé de performance, comme le chiffre d'affaires par ville ou la note moyenne des avis. |
| **LLM** (ch. 7) | *Large Language Model*, grand modèle de langage : une IA entraînée sur d'énormes quantités de texte, capable de comprendre et de produire du texte (Mistral, Llama, Claude...). |
| **MFA** (ch. 3) | *Multi-Factor Authentication* : une connexion qui demande un deuxième facteur en plus du mot de passe (un code sur le téléphone, par exemple). |
| **Mesure** (ch. 2) | Une valeur numérique d'une table de faits qu'on peut additionner ou moyenner : quantité, montant... |
| **Moindre privilège** (ch. 8) | Le principe de sécurité qui consiste à donner à chacun **uniquement** les droits dont il a besoin. |
| **MPP** (ch. 3) | *Massively Parallel Processing* : le travail est découpé et réparti entre plusieurs machines qui calculent en même temps. |
| **Normalisation** (ch. 2) | Ranger les données sans répétition, en les découpant en plusieurs tables reliées. Idéal pour les applications (OLTP), moins pour l'analyse. |
| **OLAP** (ch. 1) | *Online Analytical Processing* : les systèmes qui **analysent** l'activité (tendances, totaux, comparaisons). Ils lisent beaucoup de lignes à la fois. |
| **OLTP** (ch. 1) | *Online Transaction Processing* : les systèmes qui **font tourner** l'entreprise (prendre une commande, éditer une facture). Beaucoup de petites écritures, très rapides. |
| **Pipe** / **Snowpipe** (ch. 5) | Le service de Snowflake qui charge automatiquement les nouveaux fichiers dès qu'ils arrivent dans un stage. |
| **Prompt** (ch. 7) | Les instructions données à un modèle d'IA. Un bon prompt précise le rôle, les données, la tâche, le format attendu et les limites. |
| **Resource monitor** (ch. 8) | Un objet Snowflake qui surveille la consommation de crédits et peut prévenir ou arrêter les entrepôts quand un plafond est atteint. |
| **Rôle** (ch. 3) | Un ensemble de droits dans Snowflake (`ACCOUNTADMIN`, `SYSADMIN`, un rôle `ANALYSTE`...). On donne des rôles aux utilisateurs plutôt que des droits un par un. |
| **S3** (ch. 4) | *Amazon Simple Storage Service* : le service de stockage de fichiers d'Amazon Web Services (AWS). |
| **Schéma** (ch. 2) | Un « rayon » à l'intérieur d'une base de données, qui regroupe des tables et des vues (`BRONZE`, `SILVER`, `GOLD`...). |
| **Schéma en étoile** (ch. 2) | Le modèle classique d'un entrepôt : une table de faits au centre, reliée à des dimensions tout autour. |
| **Sentiment** (ch. 7) | Le ton positif, neutre ou négatif d'un texte. La fonction Cortex `SENTIMENT` renvoie un score entre -1 (très négatif) et 1 (très positif). |
| **Snowsight** (ch. 3) | L'interface web de Snowflake, où l'on écrit les requêtes dans des **worksheets**. |
| **Stage** (ch. 4) | Une « zone de chargement » qui indique à Snowflake où se trouvent des fichiers (par exemple un dossier S3). Externe si les fichiers sont chez un fournisseur cloud, interne s'ils sont chez Snowflake. |
| **Storage integration** (ch. 5) | Un objet Snowflake qui stocke, de manière sécurisée, l'autorisation d'accéder à un bucket privé, sans écrire de clé dans le SQL. |
| **Stream** (ch. 5) | Un « carnet des nouveautés » posé sur une table : il enregistre les lignes ajoutées, modifiées ou supprimées depuis la dernière lecture. |
| **Table de faits** (ch. 2) | La table centrale d'une étoile : une ligne par événement (une vente...), avec des clés vers les dimensions et des mesures. |
| **Table dynamique** (ch. 5) | Une table définie par une requête, que Snowflake tient à jour tout seul en respectant un délai de fraîcheur (`TARGET_LAG`). |
| **Task** / **tâche** (ch. 5) | Une instruction SQL que Snowflake exécute tout seul selon un horaire (CRON) ou après une autre tâche. Elle est créée **suspendue** et consomme des crédits quand elle tourne. |
| **Time Travel** (ch. 3) | La capacité de Snowflake à lire ou restaurer une table telle qu'elle était dans le passé (`AT`, `BEFORE`, `UNDROP`), pendant la durée de rétention. |
| **Token** (ch. 7) | Un morceau de mot. Les modèles d'IA lisent et écrivent par tokens, et leur coût est calculé en tokens. |
| **VARIANT** (ch. 3) | Le type de colonne Snowflake qui peut contenir du JSON (ou d'autres données semi-structurées). On y lit avec `colonne:champ::TYPE`. |
| **Vue** / *view* (ch. 2) | Une requête enregistrée sous un nom, qu'on interroge comme une table. Elle ne stocke pas de données. |
| **Worksheet** (ch. 3) | Une feuille de travail dans Snowsight, où l'on écrit et exécute du SQL. |

---

⬅️ [Retour au sommaire](README.md) · 📋 [L'antisèche Snowflake](MEMO-SNOWFLAKE.md)
