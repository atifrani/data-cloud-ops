# ❄️ Architecture data & Snowflake · Partie 1 (M1)

> **DataCafé, saison 2, première partie : de la donnée à Snowflake.** Six mois ont passé depuis votre arrivée chez DataCafé, la startup qui vend du café en ligne. L'entreprise a grandi : quatre villes, des milliers de commandes, des avis clients dans toutes les langues, un projet de kiosques à New York. Vos laptops et DuckDB ne suffisent plus.
>
> Mme Durand, la directrice générale, veut « piloter DataCafé par la donnée ». Léa, la responsable technique, vous nomme **architectes data** : à vous de concevoir l'entrepôt de données de l'entreprise et de le construire dans le cloud avec **Snowflake**.
>
> **Ce cours est très pratique.** Chaque notion est présentée en cours, démontrée en direct, puis pratiquée en classe sur de vraies données. Vous y réutilisez tout ce que vous avez appris dans le cours [Environnement de développement : Agilité, Git & DevOps](../cours-devops-git/README.md) : VS Code, Git, GitHub, DuckDB, dbt et Streamlit.

> **15 heures, 4 chapitres.** Vous comprenez les données et la BI, vous dessinez l'entrepôt de DataCafé, vous le construisez dans Snowflake et vous y chargez des millions de lignes. La [Partie 2 (M2)](../cours-architecture-data-snowflake-m2/README.md) l'industrialisera : pipelines automatisés, médaillon, IA et DataOps.

## 👨‍🏫 Votre professeur

- Architecte solutions Data et Cloud.
- 15 ans d'expérience en big data et cloud computing.
- Professeur en Big Data et cloud computing (ECE, ESME, MBA ESG, ESCP).
- Fondateur de Logbrain (cabinet de conseil en big data et cloud computing).

![Axel](images/axel.jpg)

---

## 🎒 Ce que vous avez déjà dans votre sac

Ce cours est la **suite** du cours Agilité, Git & DevOps. Pas de panique si vous avez oublié des choses : chaque chapitre rappelle les commandes dont il a besoin, avec un lien vers le chapitre d'origine.

| Vous savez déjà... | Appris au cours 1 | Ici, vous vous en servirez pour... |
|---|---|---|
| 🛠️ utiliser VS Code et le terminal | chapitre 2 | écrire vos scripts SQL et votre documentation |
| ⏳🤝 versionner avec Git et collaborer sur GitHub | chapitres 3 et 4 | ranger chaque script dans le dépôt `datacafe-snowflake`, une branche et une Pull Request par chapitre |
| 📊 créer une appli avec Streamlit | chapitre 5 | construire des tableaux de bord **dans** Snowflake |
| 🦆 interroger des données en SQL avec DuckDB | chapitre 6 | prototyper votre entrepôt sur votre laptop, puis faire tourner le **même SQL** dans Snowflake |
| 🏗️ construire un pipeline bronze / silver / gold avec dbt | chapitre 7 | séparer brut (BRONZE) et étoile (GOLD) |
| ♾️ la boucle DevOps et CALMS | chapitre 1 | livrer chaque chapitre par branche + PR (le DataOps complet viendra en Partie 2) |

> [!TIP]
> **Vous n'avez pas suivi le cours 1 ?** Vous pouvez quand même suivre celui-ci. Il vous faut au minimum un compte GitHub, Git et VS Code installés, et DuckDB ([chapitre 6 du cours 1](../cours-devops-git/6.DUCKDB.md)). Les chapitres 2, 3 et 4 du cours 1 expliquent tout pas à pas ; gardez aussi l'[antisèche Git](../cours-devops-git/MEMO-GIT.md) sous la main.

---

## 🗺️ Le parcours

```mermaid
flowchart LR
    C1["🧭 1. Données & BI<br/>Comprendre"] --> C2["⭐ 2. Modélisation<br/>Concevoir"]
    C2 --> C3["❄️ 3. Snowflake<br/>Migrer"]
    C3 --> C4["🚲 4. Citi Bike<br/>Charger en masse"]
    C4 --> P["🏆 Projet M1<br/>LinkedIn, l'entrepôt"]
    P -. "en M2" .-> M2["⏱️ Partie 2<br/>Industrialiser"]
```

**15 heures** au total : 3h + 4h + 4h + 4h.

| Chapitre | Au programme | Durée | Badge |
|---|---|---|---|
| [**1 · Des données à la décision**](1.DONNEES-BI.md) | Données et information, Big Data, OLTP et OLAP, architecture BI. Vous créez le dépôt `datacafe-snowflake` et explorez les données de DataCafé avec DuckDB. | 3h | 🧭 Éclaireur de la donnée |
| [**2 · Modéliser un entrepôt de données**](2.MODELISATION.md) | Data warehouse, data mart, modèles en étoile, en flocon et en constellation, ETL et ELT. Vous construisez l'étoile de DataCafé dans DuckDB. | 4h (2 × 2h) | ⭐ Architecte en étoile |
| [**3 · Premiers pas dans Snowflake**](3.SNOWFLAKE.md) | Architecture de Snowflake, entrepôts virtuels et crédits. Vous chargez les ventes et les avis (JSON) et rejouez votre étoile dans le cloud. | 4h (2 × 2h) | ❄️ Pionnier des neiges |
| [**4 · Charger et analyser des données massives**](4.CITIBIKE.md) | Stages S3, formats de fichiers, `COPY INTO`, taille d'entrepôt, cache, clonage, Time Travel. Vous analysez des millions de trajets Citi Bike et la météo de New York. | 4h (2 × 2h) | 🚲 Explorateur new-yorkais |

> [!IMPORTANT]
> **Avant chaque séance**, regardez la ligne **🧰 Matériel / à installer avant la séance** en haut du chapitre, et la rubrique **🏠 Avant la prochaine séance** à la fin du chapitre précédent. En particulier, votre **compte Snowflake** doit être créé et activé, avec la double authentification, **avant** le chapitre 3 (et votre téléphone doit être avec vous).

**Vos outils pendant tout le cours :**

- 📋 [**L'antisèche Snowflake**](MEMO-SNOWFLAKE.md) : toutes les commandes SQL du cours sur une page ;
- 📖 [**Le glossaire**](GLOSSAIRE.md) : tous les mots techniques expliqués simplement ;
- 🔐 [**Se connecter à Snowflake en toute sécurité**](CONNEXION-SNOWFLAKE.md) : la double authentification (MFA) et la paire de clés, une fois pour toutes ;
- 📋 [**L'antisèche Git**](../cours-devops-git/MEMO-GIT.md) du cours 1, toujours utile.

**Le projet d'évaluation :**

- 🏆 [Projet en binôme : l'entrepôt des offres d'emploi LinkedIn dans Snowflake](PROJET-M1.md)

---

## 🏗️ Ce que vous allez construire

À la fin de la Partie 1, DataCafé a son entrepôt de données dans le cloud. Chaque chapitre en ajoute une brique :

```mermaid
flowchart LR
    subgraph SRC["📥 Sources"]
        S1["🛒 Ventes<br/>(CSV)"]
        S2["💬 Avis clients<br/>(JSON)"]
        S3["🚲 Citi Bike + météo<br/>(S3)"]
    end
    subgraph LAB["🦆 Laboratoire (DuckDB)"]
        E["⭐ L'étoile,<br/>prototypée"]
    end
    subgraph SF["❄️ Snowflake"]
        B["🥉 BRONZE<br/>données brutes"] --> G["🥇 GOLD<br/>étoile, data marts"]
    end
    subgraph OUT["📊 Restitution"]
        ST["Streamlit"]
    end
    SRC --> E
    E -. "même SQL" .-> G
    SRC --> B
    G --> ST
```

Et tout votre travail est rangé dans **un seul dépôt GitHub**, `datacafe-snowflake`, que vous créez au chapitre 1 :

```text
datacafe-snowflake/
├── data/        ← les fichiers de DataCafé (ventes, régions, produits, avis)
├── sql/         ← un script SQL par chapitre (01_..., 02_..., 03_...)
├── docs/        ← les schémas d'architecture et de modélisation
├── streamlit/   ← les applis Streamlit
└── README.md
```

> [!IMPORTANT]
> **La règle d'or de ce cours : une requête qui n'est pas dans Git n'existe pas.** Vous écrivez et testez vos requêtes dans Snowflake, puis vous recopiez le script final dans le dossier `sql/` de votre dépôt et vous le commitez. En Partie 2, Snowflake ira même lire ces scripts **directement sur GitHub**. 🪄

---

## 🎬 Comment se déroule une séance ?

Chaque chapitre est un **épisode** de l'histoire de DataCafé. En séance, on alterne des moments courts d'explication, des démonstrations en direct dans Snowflake et beaucoup de pratique :

```mermaid
flowchart LR
    T["💬 Débat"] --> C["🎤 Cours"] --> D["👀 Démonstration"] --> A["🛠️ À vous de jouer"] --> Q["🧠 Quiz en classe"]
    Q -. "notion suivante" .-> C
```

Les supports de cours servent de **trace écrite** : vous y retrouvez les points clés, les schémas, tout le SQL des démonstrations et les consignes des exercices. Les corrections se font en séance.

### Les pictogrammes

| Pictogramme | En séance |
|---|---|
| 🎬 | L'épisode de l'histoire de DataCafé qui ouvre la séance |
| 💬 | Débat ou tour de table : on réfléchit et on discute ensemble |
| 🎤 | Cours : le professeur présente une notion (points clés, schémas) |
| 💡 | Une analogie de la vie courante pour comprendre une notion |
| 👀 | Démonstration : le professeur montre en direct, vous observez |
| 🛠️ | À vous de jouer : exercice pratique en classe, en binôme |
| 👥 | En équipe : exercice par équipes de 4 (🏆 défi d'équipe noté par le professeur) |
| 🧠 | Quiz en classe : on répond ensemble, la correction se fait en séance |
| 🟢 | **Pour tout le monde** |
| 🟡 | **Si vous avez terminé** : pour aller un peu plus loin |
| 🔴 | **Défi** : pour celles et ceux qui sont déjà à l'aise |
| 🆘 | « Ça ne marche pas ? » : les solutions aux problèmes les plus fréquents |
| 🔬 | « Pour les curieux » : un complément facultatif |
| 🧹 | Avant de partir : on éteint tout pour économiser les crédits Snowflake |
| 📌 | L'essentiel à retenir |
| 🏠 | Ce qu'il faut préparer pour la séance suivante |
| 🏅 | Le badge du chapitre |

### Des niveaux différents dans la même salle

| Si vous... | En séance |
|---|---|
| 🌱 **n'avez jamais fait de SQL avant le cours 1** | Concentrez-vous sur les étapes 🟢, appuyez-vous sur les analogies 💡 et les encadrés 🆘, et levez la main sans hésiter. |
| 🌿 **êtes à l'aise avec le SQL du cours 1** | Faites les étapes 🟢 puis 🟡, essayez d'écrire les requêtes avant la correction, et aidez vos voisins. |
| 🌳 **avez déjà travaillé avec une base de données** | Allez vite sur les 🟢, attaquez les défis 🔴 (requêtes sur des millions de lignes, Streamlit dans Snowflake...) et les encadrés 🔬, et devenez le « référent Snowflake » de votre équipe. |

### Le jeu des équipes 🏆

Dès le chapitre 1, la classe est répartie en **équipes de 4**. Tout au long du cours, les équipes marquent des points lors des quiz et des défis d'équipe. Le tableau des scores est tenu par le professeur, et les badges de chapitre sont remis en fin de séance. Ces points ne comptent pas dans la note : celle-ci vient du [projet M1](PROJET-M1.md).

---

## 💳 Snowflake et les crédits : à lire avant le chapitre 3

Snowflake est un service **payant à l'usage**. Votre compte d'essai est gratuit, mais il contient un **nombre limité de crédits**. Chaque seconde où un entrepôt de calcul (un *warehouse*) tourne consomme des crédits.

> 💡 **Analogie : le compteur du taxi.** 🚕 Tant que le taxi roule, le compteur tourne. Un gros taxi (un entrepôt `LARGE`) coûte 8 fois plus cher qu'un petit (`XSMALL`). Et un taxi qu'on oublie de libérer continue de facturer...

Les 3 réflexes qui sauvent votre compte :

1. Des entrepôts **`XSMALL`** par défaut, et une taille plus grande **seulement** le temps d'une expérience.
2. **`AUTO_SUSPEND = 60`** : l'entrepôt s'endort tout seul après une minute sans requête.
3. La section **🧹 Avant de partir**, à la fin de chaque séance Snowflake : on la fait **toujours**, tous ensemble.

---

## 🧑‍🏫 Espace enseignant

Le dossier [`enseignant/`](enseignant/README.md) contient le guide du professeur : planning des séances, déroulés minutés, scripts de démonstration, réponses aux quiz, corrigés des exercices et règles du jeu des équipes.
