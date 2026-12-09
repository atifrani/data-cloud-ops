# ☕ Environnement de développement : Agilité, Git & DevOps

> **Bienvenue chez DataCafé !** Pendant ce cours, vous êtes les nouvelles recrues d'une jeune entreprise qui vend du café en ligne et analyse les goûts de ses clients. De séance en séance, vous allez comprendre le DevOps, installer votre poste de développeur, sauvegarder votre travail avec Git, collaborer en équipe sur GitHub... jusqu'à construire une vraie application de données.
>
> **Aucune connaissance en informatique n'est nécessaire pour commencer.** Chaque notion est présentée en cours, démontrée en direct, puis pratiquée en classe.

## 👨‍🏫 Votre professeur

- Architecte solutions Data et Cloud.
- 15 ans d'expérience en big data et cloud computing.
- Professeur en Big Data et cloud computing (ECE, ESME, MBA ESG, ESCP).
- Fondateur de Logbrain (cabinet de conseil en big data et cloud computing).

![Axel](images/axel.jpg)

---

## 🗺️ Le programme

```mermaid
flowchart LR
    C1["🧱 1. DevOps<br/>Comprendre"] --> C2["🛠️ 2. VS Code<br/>S'équiper"]
    C2 --> C3["⏳ 3. Git<br/>Sauvegarder"]
    C3 --> C4["🤝 4. GitHub<br/>Collaborer"]
    C4 --> C5["📊 5. Streamlit<br/>Créer une appli"]
    C5 --> C6["🦆 6. DuckDB<br/>Interroger les données"]
    C6 --> C7["🏗️ 7. dbt<br/>Fiabiliser"]
    C7 --> P["🏆 Projets<br/>d'évaluation"]
```

| Chapitre | Au programme | Durée | Titre à décrocher |
|---|---|---|---|
| [**1 · Introduction au DevOps**](1.DEVOPS.md) | Enquêter sur la panne du lancement, calculer le risque des grosses livraisons, CALMS, la boucle DevOps, rédiger un post-mortem | 1h | 🧱 Briseur de murs |
| [**2 · VS Code, le terminal et le projet DataCafé**](2.EDI.md) | Équiper VS Code, créer le projet `datacafe` dans le terminal, interroger un fichier CSV, documenter le projet en Markdown | 1h30 | 🛠️ Artisan de l'éditeur |
| [**3 · Git, la machine à remonter le temps**](3.GIT.md) | Mettre `datacafe` sous Git, le cycle quotidien, le bouton panique, annuler le sabotage de Karim avec `git revert`, poser les étiquettes `v0.1` à `v0.3` | 2h30 | ⏳ Maître du temps |
| [**4 · GitHub et le travail en équipe**](4.GITHUB.md) | Publier `datacafe`, construire `datacafe-equipe` à 4 : conflits, branches, Pull Requests, tickets, Kanban, release `v0.4` | 2h30 | 🤝 Joueur d'équipe |
| [**5 · Une application de données avec Streamlit**](5.STREAMLIT.md) | Environnement Python, tableau de bord filtrable des ventes, « test de Tom » et `v0.5` | 2h30 | ☕📊 Barista de la data |
| [**6 · Interroger les ventes en SQL avec DuckDB**](6.DUCKDB.md) | Les questions du directeur en SQL (`GROUP BY`, `JOIN`), l'enquête rangée dans `sql/`, l'appli branchée sur DuckDB et `v0.6` | 2h30 | 🕵️🦆 Détective des données |
| [**7 · Fiabiliser les chiffres avec dbt**](7.DBT.md) | Attraper les erreurs d'une nouvelle semaine de ventes : pipeline bronze / silver / gold, tests, appli branchée sur dbt et `v1.0` | 2h30 | 🏗️ Architecte des données |

**15 heures, en 6 séances de 2h30** : la séance 1 enchaîne les chapitres 1 et 2, puis un chapitre par séance (3 à 7). Chaque séance est faite pour l'essentiel de pratique : une courte explication, un exemple, puis vous codez.

> [!IMPORTANT]
> **Avant chaque séance**, regardez la rubrique **💻 À préparer avant la séance** en haut du chapitre, et la rubrique **🏠 Avant la prochaine séance** à la fin du chapitre précédent : certaines installations (VS Code, Git, compte GitHub, Python...) doivent être faites **avant** d'arriver en cours.

**Vos outils pendant tout le cours :**

- 🧵 [**Le fil rouge**](FIL-ROUGE.md) : le projet `datacafe` qui grandit de chapitre en chapitre ;
- 📋 [**L'antisèche Git**](MEMO-GIT.md) : toutes les commandes du cours sur une page ;
- 📖 [**Le glossaire**](GLOSSAIRE.md) : tous les mots techniques expliqués simplement.

**Les projets d'évaluation :**

- 🏆 [Projet de groupe : application web interactive avec Git, Streamlit et DuckDB](exercice_evaluation.md)
- 🏆 [Projet : Airbnb Analytics Platform avec DuckDB, dbt et Streamlit](data-project.md)

---

## 🎬 Comment se déroule une séance ?

Chaque chapitre est un **épisode** de l'histoire de DataCafé. En séance, la théorie tient en quelques minutes : l'essentiel est de la pratique, sur votre propre projet. Un quiz court clôt chaque chapitre.

```mermaid
flowchart LR
    C["🎤 L'essentiel<br/>(5 min max)"] --> D["👀 Exemple<br/>en direct"] --> A["🛠️ À vous de jouer"] --> V["✅ Vérification"]
    V -. "étape suivante" .-> C
```

Les supports de cours servent de **trace écrite** : vous y retrouvez les points clés, les schémas, toutes les commandes et les consignes des exercices.

### Les pictogrammes

| Pictogramme | En séance |
|---|---|
| 🎬 | L'épisode de l'histoire de DataCafé qui ouvre la séance |
| 🎤 | Cours : le professeur présente une notion (points clés, schémas) |
| 💡 | Une analogie de la vie courante pour comprendre une notion |
| 👀 | Démonstration : le professeur montre en direct, vous observez |
| 🛠️ | À vous de jouer : exercice pratique individuel, en classe |
| 👥 | En équipe : exercice par équipes de 4 |
| 🧠 | Quiz en classe : on répond ensemble, la correction se fait en séance |
| 🟢 | **Pour tout le monde** |
| 🟡 | **Si vous avez terminé** : pour aller un peu plus loin |
| 🔴 | **Défi** : pour celles et ceux qui sont déjà à l'aise |
| 🆘 | « Ça ne marche pas ? » : les solutions aux problèmes les plus fréquents |
| 🔬 | « Pour les curieux » : un complément facultatif |
| 📌 | L'essentiel à retenir |
| 🏠 | Ce qu'il faut préparer pour la séance suivante |

### Des niveaux différents dans la même salle

| Si vous... | En séance |
|---|---|
| 🌱 **n'avez jamais programmé** | Concentrez-vous sur les étapes 🟢, appuyez-vous sur les analogies 💡 et les encadrés 🆘, et levez la main sans hésiter. |
| 🌿 **avez déjà un peu codé** | Faites les étapes 🟢 puis 🟡, et aidez vos voisins : expliquer, c'est la meilleure façon d'apprendre. |
| 🌳 **êtes déjà développeur** | Allez vite sur les étapes 🟢, attaquez les défis 🔴 et les encadrés 🔬, et devenez le « référent Git » de votre équipe. |

### Le jeu des équipes 🏆

Dès le chapitre 1, la classe est répartie en **équipes de 4**, les mêmes que pour le projet d'évaluation. Tout au long du cours, les équipes marquent des points lors des quiz et des défis d'équipe. Le tableau des scores est tenu par le professeur... que la meilleure équipe gagne ! ☕

---

## 🧑‍🏫 Espace enseignant

Le dossier [`enseignant/`](enseignant/README.md) contient le guide du professeur : planning des séances, déroulés minutés, scripts de démonstration, réponses aux quiz, corrigés des exercices et règles du jeu des équipes.
