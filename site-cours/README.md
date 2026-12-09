# 🌐 Site interactif des cours

Ce dossier publie les cours Markdown du dépôt (`cours-devops-git/`, `cours-architecture-data-snowflake-m1/`, `cours-architecture-data-snowflake-m2/`, puis Cloud AWS et MLOps quand ils existeront) sous la forme d'un site web interactif. C'est un site **statique** : pas de serveur, pas de base de données, il s'héberge gratuitement sur GitHub Pages.

## Ce que le site apporte aux étudiants

- **Mode pas à pas** : chaque chapitre est découpé en étapes (un bloc 🎤 Cours, 👀 Démonstration, 🛠️ À vous de jouer, 🧠 Quiz…). Un ruban coloré montre toutes les étapes et celles déjà faites. Les flèches ← → du clavier changent d'étape.
- **Mode « Tout le chapitre »** pour lire d'une traite, avec le plan qui suit la lecture.
- **Progression enregistrée** dans le navigateur de l'étudiant : chapitres commencés, étapes faites, exercices cochés, « ✅ Vous avez réussi si » validés.
- **Quiz cliquables** : l'étudiant choisit sa réponse, la correction se fait en classe (aucun corrigé n'est publié).
- **Recherche** dans tous les cours (`Ctrl K`).
- **Le labo** sur la page d'accueil : un simulateur d'entrepôt Snowflake où l'on monte la charge, déclenche le Black Friday et voit la file d'attente déborder (lien avec le chapitre 3 de la saison 2).
- Schémas Mermaid, coloration du code avec bouton « Copier », encadrés `[!NOTE]`/`[!TIP]`…, images agrandissables, thème clair ou sombre automatique, lecture sur téléphone.

Le dossier `enseignant/` n'est **jamais** publié, et la section « Espace enseignant » des README est retirée du site.

## Mettre à jour le site après une modification des cours

```bash
python3 site-cours/build.py
```

Le script relit les fichiers `.md`, copie les images utilisées dans `site-cours/contenu/` et régénère `site-cours/contenu.js`. Avec GitHub Pages (ci-dessous), c'est fait automatiquement à chaque push.

## Voir le site sur son ordinateur

```bash
cd site-cours
python3 -m http.server 8000
```

Puis ouvrez <http://localhost:8000>.

## Publier sur GitHub Pages

1. Poussez le dépôt avec le dossier `site-cours/` et le fichier `.github/workflows/site-cours.yml`.
2. Sur GitHub : **Settings → Pages → Source : GitHub Actions**.
3. À chaque push sur `main`, le site est reconstruit et publié sur `https://<compte>.github.io/<dépôt>/`.

## Ajouter un cours (Cloud AWS, MLOps)

1. Créez le dossier du cours à la racine du dépôt (par exemple `cours-cloud-aws/`) avec les mêmes conventions : `README.md`, chapitres `1.XXX.md`, `2.XXX.md`…, dossier `images/`.
2. Dans `site-cours/build.py`, remplissez le champ `"dossier"` de la ligne du cours dans `COURS`.
3. Relancez `python3 site-cours/build.py`.

Les chapitres sont découpés automatiquement sur les titres `##` et `###`. L'emoji en tête du titre `###` donne le type de bloc (🎤 👀 🛠️ 👥 🧠 💬 📌 🏠), donc sa couleur dans le ruban.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page unique du site |
| `style.css` | La mise en forme |
| `app.js` | Navigation, étapes, progression, quiz, recherche, labo |
| `build.py` | Transforme les cours Markdown en `contenu.js` + `contenu/` |
| `contenu.js`, `contenu/` | Générés par `build.py` : ne pas modifier à la main |
| `vendor/` | Bibliothèques embarquées (marked, highlight.js, mermaid), pour un site qui marche sans CDN |
