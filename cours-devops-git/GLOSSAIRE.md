# 📖 Glossaire

> Un mot vous bloque ? Il est sûrement ici, expliqué simplement. Le chapitre où il apparaît pour la première fois est indiqué entre parenthèses.
> 💡 Utilisez `Ctrl + F` (ou `Cmd + F` sur Mac) pour chercher un mot dans cette page.

| Terme | Définition simple |
|---|---|
| **Adaptateur** (ch. 7) | La « prise » qui branche dbt sur un moteur de base de données précis : `dbt-duckdb` pour DuckDB, `dbt-snowflake` pour Snowflake… |
| **Agilité** (ch. 1) | Façon de mener un projet par petites étapes (sprints), en livrant souvent et en s'adaptant aux retours du client. Née du **Manifeste Agile** en 2001. |
| **Agrégat** (ch. 6) | Un calcul qui résume plusieurs lignes en une seule valeur : `COUNT` (compter), `SUM` (additionner), `AVG` (moyenne), `MIN`, `MAX`. |
| **Anti-pattern** (ch. 1) | Une idée qui semble bonne au départ, mais qui produit finalement l'inverse de l'effet recherché. |
| **Architecture médaillon** (ch. 7) | Organisation des données en trois couches : 🥉 **bronze** (brut, tel que reçu), 🥈 **silver** (nettoyé et testé), 🥇 **gold** (indicateurs prêts à servir). |
| **Backlog** (ch. 1) | La liste priorisée de tout ce qu'il reste à faire sur un produit. |
| **Base de données** (ch. 6) | Un ensemble de **tables** rangées de façon structurée, que l'on interroge avec le langage SQL. Chez DataCafé : le fichier `datacafe.duckdb`. |
| **Branche** / *branch* (ch. 4) | Une ligne de travail parallèle dans un dépôt Git, pour développer une nouveauté sans toucher à la version principale. |
| **Build** (ch. 1) | Étape où l'on assemble le code de tous les développeurs en un produit qui fonctionne. |
| **CALMS** (ch. 1) | Les 5 piliers du DevOps : Culture, Automatisation, Lean, Mesure, Sharing (partage). |
| **CI/CD** (ch. 1) | *Intégration continue / Déploiement continu* : à chaque modification, le code est automatiquement testé (CI), puis mis en production si tout va bien (CD). |
| **Clone** (ch. 4) | Copie complète d'un dépôt distant (fichiers + historique) sur votre ordinateur. Commande `git clone`. |
| **Commit** (ch. 3) | Une « photo » de l'état de vos fichiers à un instant donné, avec un message qui la décrit. Un point de sauvegarde. |
| **Conflit** (ch. 4) | Situation où deux personnes ont modifié la même partie d'un fichier : Git demande à un humain de choisir la bonne version. |
| **Conteneur** (ch. 1) | Une « boîte » (par exemple Docker) qui embarque une application et tout ce dont elle a besoin pour fonctionner partout de la même façon. |
| **CSV** (ch. 2) | *Comma-Separated Values* : fichier de données en texte, une ligne d'en-tête puis une ligne par enregistrement, valeurs séparées par des virgules. Exemple : `data/ventes.csv`. |
| **Cycle en V** (ch. 1) | Méthode de projet traditionnelle : tout spécifier, puis tout développer, puis tout tester, puis tout livrer d'un coup. |
| **DataFrame** (ch. 5) | Un tableau de données en mémoire dans Python (bibliothèque **pandas**), avec des lignes et des colonnes nommées, que Streamlit sait afficher. |
| **DataOps** (ch. 7) | Le DevOps appliqué aux données : transformations versionnées dans Git, relues par Pull Request, **testées** automatiquement et livrées par versions. |
| **dbt** (ch. 7) | *data build tool* : outil qui organise les transformations de données en **modèles** (des `SELECT` dans des fichiers), les exécute dans le bon ordre, les **teste** et les documente. |
| **Débogueur** (ch. 2) | Outil qui exécute le code pas à pas pour trouver les erreurs (*bugs*). |
| **Déploiement** / *deploy* (ch. 1) | Installer une nouvelle version d'une application sur les serveurs. |
| **Dépôt** / *repository*, *repo* (ch. 3) | Le dossier d'un projet suivi par Git, avec tout son historique (rangé dans le dossier caché `.git`). |
| **Dépôt distant** / *remote* (ch. 4) | Une copie du dépôt hébergée ailleurs, par exemple sur GitHub. Son surnom habituel est `origin`. |
| **DevOps** (ch. 1) | Culture et ensemble de pratiques qui rapprochent les développeurs (DEV) et les opérationnels (OPS) pour livrer plus vite et plus sûrement. |
| **Dictionnaire de données** (ch. 2) | Tableau qui décrit chaque colonne d'un jeu de données : son nom, sa signification, un exemple. On le met dans le `README.md`. |
| **DORA** (ch. 1) | Programme de recherche qui mesure la performance DevOps avec 4 indicateurs : fréquence de déploiement, délai entre un changement de code et sa mise en production, taux d'échec, temps de restauration. |
| **DuckDB** (ch. 6) | Moteur de base de données gratuit, sans serveur, conçu pour l'analyse. Il lit directement les fichiers CSV. 🦆 |
| **EDI** / *IDE* (ch. 2) | Environnement de Développement Intégré : logiciel qui regroupe tous les outils du développeur (éditeur, compilateur, débogueur...). Exemple : VS Code. |
| **Environnement virtuel** (ch. 5) | Un dossier (`.venv/`) qui contient une installation de Python propre au projet, avec ses paquets. On ne le versionne pas : `requirements.txt` permet de le recréer. |
| **Extension** (ch. 2) | Module qu'on ajoute à VS Code pour lui donner de nouvelles fonctions. |
| **Fork** (ch. 4) | Copie du dépôt de quelqu'un d'autre dans **votre** compte GitHub, pour y contribuer. |
| **Fusion** / *merge* (ch. 4) | Réunir le travail d'une branche dans une autre. |
| **Git** (ch. 3) | Logiciel de gestion de versions, créé par Linus Torvalds en 2005. |
| **GitHub Actions** (ch. 7) | Le service d'automatisation de GitHub : à chaque push ou Pull Request, il lance des commandes (par exemple les tests) sur un ordinateur prêté par GitHub. |
| **GitHub** (ch. 4) | Site web qui héberge des dépôts Git et permet de collaborer (Pull Requests, Issues, Projects...). |
| **GitHub Flow** (ch. 4) | Méthode de travail : une branche par fonctionnalité → Pull Request → relecture → fusion dans `main`. |
| **`.gitignore`** (ch. 5) | Fichier qui liste ce que Git doit ignorer (fichiers temporaires, secrets, environnements virtuels...). |
| **`GROUP BY`** (ch. 6) | Clause SQL qui fait des « tas » de lignes (par ville, par produit…) pour calculer un agrégat sur chaque tas. L'équivalent du tableau croisé dynamique. |
| **HEAD** (ch. 3) | Le « marque-page » de Git : le commit sur lequel vous vous trouvez en ce moment. |
| **Index** / *staging area* (ch. 3) | La « salle d'attente » où l'on prépare ce qui partira dans le prochain commit (`git add`). |
| **Issue** (ch. 4) | Un ticket sur GitHub : bug, idée ou tâche à réaliser. |
| **`JOIN`** (ch. 6) | Clause SQL qui croise deux tables grâce à une colonne commune (ici `region`). L'équivalent de la RECHERCHEV d'Excel. `LEFT JOIN` garde aussi les lignes sans correspondance. |
| **Kanban** (ch. 1) | Tableau de suivi des tâches en colonnes : « À faire / En cours / Fait ». |
| **Lean** (ch. 1) | Principe venu de Toyota : produire sans gaspillage, par petits lots, en s'améliorant en continu. |
| **Lineage** / graphe (ch. 7) | Le schéma qui montre d'où vient chaque table : des fichiers bruts jusqu'aux indicateurs. dbt le dessine tout seul grâce à `ref()`. |
| **Lot** / *batch* (ch. 1) | L'ensemble des changements mis en ligne en une seule fois. Plus le lot est petit, plus la livraison est sûre. |
| **`main`** / **`master`** (ch. 3) | Le nom de la branche principale d'un dépôt (`master` est l'ancien nom). |
| **Markdown** (ch. 2) | Format de texte simple pour écrire des documents mis en forme (`# titre`, `**gras**`...). Les fichiers ont l'extension `.md`. |
| **Modèle** (ch. 7) | Dans dbt, un fichier `.sql` qui contient un seul `SELECT`. Le nom du fichier devient le nom de la table créée. |
| **Mur de la confusion** (ch. 1) | La séparation entre les équipes DEV et OPS, causée par leurs objectifs opposés. |
| **Non-régression** (ch. 6) | Vérifier qu'une modification (un nouvel outil, un nouveau calcul) n'a **pas** changé les résultats qui étaient justes avant. |
| **Open source** (ch. 4) | Logiciel dont le code source est public, que chacun peut lire, utiliser et améliorer. |
| **pandas** (ch. 5) | La bibliothèque Python la plus utilisée pour manipuler des tableaux de données (les DataFrames). |
| **pip** (ch. 5) | L'outil qui installe les paquets Python : `python -m pip install -r requirements.txt`. |
| **Post-mortem** (ch. 1) | Rapport écrit après une panne : les faits, l'impact, les causes et les actions à mener, sans chercher de coupable. |
| **Production** (ch. 1) | L'environnement « réel » où l'application est utilisée par les clients. |
| **Pull** (ch. 4) | Récupérer les commits du dépôt distant et les intégrer à son dépôt local. Commande `git pull`. |
| **Pull Request** / **PR** (ch. 4) | Demande de relecture et de fusion d'une branche, sur GitHub. |
| **Push** (ch. 4) | Envoyer ses commits locaux vers le dépôt distant. Commande `git push`. |
| **Python** (ch. 5) | Langage de programmation simple à lire, très utilisé en data. L'application DataCafé est écrite en Python. |
| **README** (ch. 2) | Fichier `README.md` qui présente un projet ; GitHub l'affiche sur la page d'accueil du dépôt. |
| **`ref()`** (ch. 7) | Dans un modèle dbt, `{{ ref('autre_modele') }}` désigne un autre modèle : dbt en déduit l'ordre d'exécution et le graphe. |
| **Release** (ch. 1, 3 et 4) | Une version stable et publiée d'un logiciel. |
| **Requête** (ch. 6) | Une question posée à une base de données, écrite en SQL. Exemple : `SELECT * FROM ventes WHERE region = 'Paris';`. |
| **`requirements.txt`** (ch. 5) | La « liste de courses » d'un projet Python : les paquets à installer (`streamlit`, `pandas`, `duckdb`, `dbt-core`…). |
| **Retour arrière** / *rollback* (ch. 1) | Remettre en ligne la version précédente d'une application quand la nouvelle pose problème. Avec Git, on annule un commit par un nouveau commit : `git revert` (ch. 3). |
| **Rétrospective** (ch. 1) | Réunion de fin de sprint où l'équipe agile examine ce qui a marché et ce qu'elle change pour le sprint suivant. |
| **SHA-1** / *hash* (ch. 3) | L'identifiant unique d'un commit (40 caractères, souvent abrégés aux 7 premiers). |
| **Silo** (ch. 1) | Une équipe isolée qui travaille dans son coin, sans communiquer avec les autres. |
| **Sprint** (ch. 1) | Période courte (souvent 2 semaines) au bout de laquelle une équipe agile livre quelque chose qui fonctionne. |
| **SQL** (ch. 6) | *Structured Query Language* : le langage pour interroger les bases de données. `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `ORDER BY`… |
| **Streamlit** (ch. 5) | Bibliothèque Python qui transforme quelques lignes de code en application web interactive (filtres, indicateurs, graphiques). |
| **Table** (ch. 6) | Dans une base de données, un tableau de lignes et de colonnes où chaque colonne a un seul **type** (nombre, texte, date). L'équivalent d'un onglet de tableur. |
| **Tag** (ch. 3) | Étiquette qui donne un nom lisible à un commit important, par exemple `v1.0`. |
| **Terminal** (ch. 2) | Fenêtre où l'on donne des ordres à l'ordinateur en tapant du texte. |
| **Test de données** (ch. 7) | Une requête qui cherche des lignes « coupables » (valeur vide, doublon, ville inconnue…). Aucune ligne trouvée = test réussi (`PASS`). |
| **Time-to-Market** (ch. 1) | Le temps nécessaire pour qu'une idée devienne un produit disponible pour les clients. |
| **VS Code** (ch. 2) | Visual Studio Code : éditeur de code gratuit de Microsoft, le plus utilisé au monde. |
| **Widget** (ch. 5) | Un élément interactif d'une application : liste déroulante, curseur, case à cocher, bouton. |
| **YAML** (ch. 7) | Format de fichier de configuration lisible (`clé: valeur`), où l'**indentation** en espaces compte. Utilisé par dbt et GitHub Actions. |
