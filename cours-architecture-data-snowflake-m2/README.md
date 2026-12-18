# ❄️ Architecture data & Snowflake · Partie 2 (M2)

> **DataCafé, saison 2, deuxième partie : industrialiser la donnée.** L'entrepôt de DataCafé tourne dans Snowflake : les ventes, les avis clients, des millions de trajets Citi Bike. Un partenariat avec des hôtes Airbnb à Berlin arrive. Il faut maintenant que tout tourne **sans Léa** : chargements automatiques, données fiables, IA, et une chaîne de mise en production digne de ce nom.
>
> Mme Durand, la directrice générale, veut « piloter DataCafé par la donnée ». Léa, la responsable technique, vous confie l'industrialisation de l'entrepôt **Snowflake** : à vous de l'automatiser, le fiabiliser, l'enrichir et le sécuriser.
>
> **Ce cours est très pratique.** Chaque notion est présentée en cours, démontrée en direct, puis pratiquée en classe sur de vraies données. Vous y réutilisez tout ce que vous avez appris dans le cours [Environnement de développement : Agilité, Git & DevOps](../cours-devops-git/README.md) : VS Code, Git, GitHub, DuckDB, dbt et Streamlit.

> **15 heures, 5 chapitres.** Le **chapitre 0** remet tout le monde au même niveau en une heure : vous avez suivi la [Partie 1 (M1)](../cours-architecture-data-snowflake-m1/README.md) ? C'est votre révision. Vous découvrez le cours ? C'est votre embarquement, avec un script qui reconstruit l'entrepôt de la Partie 1 dans votre compte.

## 👨‍🏫 Votre professeur

- Architecte solutions Data et Cloud.
- 15 ans d'expérience en big data et cloud computing.
- Professeur en Big Data et cloud computing (ECE, ESME, MBA ESG, ESCP).
- Fondateur de Logbrain (cabinet de conseil en big data et cloud computing).

![Axel](images/axel.jpg)

---

## 🎒 Ce que vous avez déjà dans votre sac

Ce cours est la **suite** de la Partie 1 (M1), elle-même suite du cours Agilité, Git & DevOps. Pas de panique si vous avez oublié des choses : chaque chapitre rappelle les commandes dont il a besoin, avec un lien vers le chapitre d'origine.

| Vous savez déjà... | Appris au cours 1 ou en Partie 1 | Ici, vous vous en servirez pour... |
|---|---|---|
| 🛠️ utiliser VS Code et le terminal | cours 1, chapitre 2 | écrire vos scripts SQL et votre documentation |
| ⏳🤝 versionner avec Git et collaborer sur GitHub | cours 1, chapitres 3 et 4 | ranger chaque script dans le dépôt `datacafe-snowflake`, une branche et une Pull Request par chapitre |
| 📊 créer une appli avec Streamlit | cours 1, chapitre 5 | construire des tableaux de bord **dans** Snowflake |
| 🦆 interroger des données en SQL avec DuckDB | cours 1, chapitre 6 | prototyper votre entrepôt sur votre laptop, puis faire tourner le **même SQL** dans Snowflake |
| 🏗️ construire un pipeline bronze / silver / gold avec dbt | cours 1, chapitre 7 | bâtir l'architecture médaillon dans le cloud |
| ♾️ la boucle DevOps et CALMS | cours 1, chapitre 1 | mettre en place la boucle **DataOps** de DataCafé |
| ⭐ modéliser en étoile : faits et dimensions | Partie 1, chapitre 2 | construire la couche gold des données Airbnb |
| ❄️ entrepôts virtuels, crédits, `VARIANT` dans Snowflake | Partie 1, chapitre 3 | faire tourner vos pipelines sans exploser la facture |
| 📦 stage S3, file format, `COPY INTO` | Partie 1, chapitre 4 | automatiser les chargements (tâches, Snowpipe) |

> [!TIP]
> **Vous n'avez pas suivi le cours 1 ?** Vous pouvez quand même suivre celui-ci. Il vous faut au minimum un compte GitHub, Git et VS Code installés. Les chapitres 2, 3 et 4 du cours 1 expliquent tout pas à pas ; gardez aussi l'[antisèche Git](../cours-devops-git/MEMO-GIT.md) sous la main.

---

## 🗺️ Le parcours

```mermaid
flowchart LR
    C0["🎫 0. Remise à niveau<br/>Embarquer"] --> C5["⏱️ 5. Pipelines<br/>Automatiser"]
    C5 --> C6["🥇 6. Médaillon<br/>Fiabiliser"]
    C6 --> C7["🤖 7. Cortex IA<br/>Enrichir"]
    C7 --> C8["♾️ 8. DataOps<br/>Industrialiser"]
    C8 --> P["🏆 Projet<br/>LinkedIn"]
```

**15 heures** au total : 1h + 3h30 + 4h + 3h + 3h30 (plus 15 min de pause au chapitre 8 si ses deux séances ont lieu le même jour). Les chapitres gardent leur numéro de la saison 2 complète (5 à 8), pour que les deux classes parlent du même « chapitre 5 ».

| Chapitre | Au programme | Durée | Badge |
|---|---|---|---|
| [**0 · Remise à niveau**](0.REMISE-A-NIVEAU.md) | L'architecture de DataCafé, l'étoile, Snowflake et ses crédits en un rappel express. Votre dépôt `datacafe-snowflake` et un script qui reconstruit les bases `DATACAFE` et `CITIBIKE`. | 1h | 🎫 Passager embarqué |
| [**5 · Automatiser les pipelines**](5.PIPELINES.md) | Tasks et CRON, arbres de tâches, Streams, tables dynamiques, Snowpipe. Les commandes de DataCafé arrivent toutes seules. | 3h30 (2 × 1h40 + pause) | ⏱️ Chef d'orchestre |
| [**6 · L'architecture médaillon dans Snowflake**](6.MEDAILLON.md) | Bronze, silver et gold sur les données Airbnb, contrôles qualité en SQL, et en défi le même pipeline avec dbt. | 4h (2 × 1h55 + pause) | 🥇 Orfèvre des données |
| [**7 · L'IA au service des données**](7.CORTEX-IA.md) | Les fonctions IA de Snowflake Cortex (traduction, sentiment, résumé, questions-réponses) sur les avis DataCafé et Airbnb, et une appli Streamlit. | 3h | 🤖 Dompteur d'IA |
| [**8 · La boucle DevOps de la donnée**](8.DATAOPS.md) | Environnements DEV et PROD par clonage, Time Travel, Snowflake branché sur GitHub, rôles et droits, tableau de bord final. | 3h30 + 15 min de pause (2 × 1h45) | ♾️ Ingénieur DataOps |

> [!IMPORTANT]
> **Avant le chapitre 0**, créez votre **compte Snowflake** avec la double authentification (section 🏠 du [chapitre 0](0.REMISE-A-NIVEAU.md)), même si vous en aviez un l'an dernier : l'essai dure 120 jours. Ensuite, avant chaque séance, regardez la ligne **🧰 Matériel / à installer avant la séance** en haut du chapitre et la rubrique **🏠** du chapitre précédent.

**Vos outils pendant tout le cours :**

- 📋 [**L'antisèche Snowflake**](MEMO-SNOWFLAKE.md) : toutes les commandes SQL du cours sur une page ;
- 📖 [**Le glossaire**](GLOSSAIRE.md) : tous les mots techniques expliqués simplement ;
- 🔐 [**Se connecter à Snowflake en toute sécurité**](CONNEXION-SNOWFLAKE.md) : la double authentification (MFA) et la paire de clés, une fois pour toutes ;
- 📋 [**L'antisèche Git**](../cours-devops-git/MEMO-GIT.md) du cours 1, toujours utile.

**Le projet d'évaluation :**

- 🏆 [Projet en binôme : analyse des offres d'emploi LinkedIn avec Snowflake et Streamlit](PROJET-LINKEDIN.md)

---

## 🏗️ Ce que vous allez construire

À la fin de la Partie 2, DataCafé aura une architecture data complète. Chaque chapitre en ajoute une brique :

```mermaid
flowchart LR
    subgraph SRC["📥 Sources"]
        S1["🛒 Ventes<br/>(CSV)"]
        S2["💬 Avis clients<br/>(JSON)"]
        S3["🚲 Citi Bike + météo<br/>(S3)"]
        S4["🏠 Airbnb<br/>(S3)"]
    end
    subgraph SF["❄️ Snowflake"]
        B["🥉 BRONZE<br/>données brutes"] --> SI["🥈 SILVER<br/>données nettoyées"] --> G["🥇 GOLD<br/>étoile, data marts"]
        T["⏱️ Tasks, Streams,<br/>tables dynamiques"] -.-> B
        AI["🤖 Cortex IA"] -.-> G
    end
    subgraph OUT["📊 Restitution"]
        ST["Streamlit"]
    end
    GH["🐙 GitHub<br/>datacafe-snowflake"] -. "scripts SQL" .-> SF
    SRC --> B
    G --> ST
```

Et tout votre travail est rangé dans **un seul dépôt GitHub**, `datacafe-snowflake`, créé au chapitre 1 de la Partie 1 ou au chapitre 0 :

```text
datacafe-snowflake/
├── data/        ← les fichiers de DataCafé (ventes, régions, produits, avis)
├── sql/         ← un script SQL par chapitre (00_..., 05_..., 06_..., 07_..., 08_...)
├── docs/        ← les schémas d'architecture et de modélisation
├── streamlit/   ← les applis Streamlit
├── airbnb_dbt/  ← (chapitre 6, défi) projet dbt-snowflake
└── README.md
```

> [!IMPORTANT]
> **La règle d'or de ce cours : une requête qui n'est pas dans Git n'existe pas.** Vous écrivez et testez vos requêtes dans Snowflake, puis vous recopiez le script final dans le dossier `sql/` de votre dépôt et vous le commitez. Au chapitre 8, Snowflake ira lire ces scripts **directement sur GitHub**. 🪄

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
| 🌳 **avez déjà travaillé avec une base de données** | Allez vite sur les 🟢, attaquez les défis 🔴 (dbt sur Snowflake, Streamlit local connecté à Snowflake...) et les encadrés 🔬, et devenez le « référent Snowflake » de votre équipe. |

### Le jeu des équipes 🏆

Dès le chapitre 0, la classe est répartie en **équipes de 4**. Tout au long du cours, les équipes marquent des points lors des quiz et des défis d'équipe. Le tableau des scores est tenu par le professeur, et les badges de chapitre sont remis en fin de séance. Ces points ne comptent pas dans la note : celle-ci vient du [projet LinkedIn](PROJET-LINKEDIN.md).

---

## 💳 Snowflake et les crédits : à lire avant le chapitre 0

Snowflake est un service **payant à l'usage**. Votre compte d'essai est gratuit, mais il contient un **nombre limité de crédits**. Chaque seconde où un entrepôt de calcul (un *warehouse*) tourne consomme des crédits.

> 💡 **Analogie : le compteur du taxi.** 🚕 Tant que le taxi roule, le compteur tourne. Un gros taxi (un entrepôt `LARGE`) coûte 8 fois plus cher qu'un petit (`XSMALL`). Et un taxi qu'on oublie de libérer continue de facturer...

Les 4 réflexes qui sauvent votre compte :

1. Des entrepôts **`XSMALL`** par défaut, et une taille plus grande **seulement** le temps d'une expérience.
2. **`AUTO_SUSPEND = 60`** : l'entrepôt s'endort tout seul après une minute sans requête.
3. Les **tâches planifiées** (chapitre 5) sont **suspendues** dès que l'exercice est fini.
4. La section **🧹 Avant de partir**, à la fin de chaque séance Snowflake : on la fait **toujours**, tous ensemble.

---

## 🧑‍🏫 Espace enseignant

Le dossier [`enseignant/`](enseignant/README.md) contient le guide du professeur : planning des séances, déroulés minutés, scripts de démonstration, réponses aux quiz, corrigés des exercices et règles du jeu des équipes.
