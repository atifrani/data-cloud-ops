# 🔐 Se connecter à Snowflake en toute sécurité

> **🎬 Les clés de la maison**
>
> Léa vous tend un trousseau : *« Dans Snowsight, vous vous connectez avec votre mot de passe **et** votre téléphone. Mais dbt ou votre appli Streamlit ne peuvent pas sortir votre téléphone de votre poche à chaque requête ! Pour eux, on fabrique une **paire de clés**. On le fait une bonne fois pour toutes, et tout le cours s'en servira. »*

Ce guide est **commun à tout le cours**. La **partie A** (MFA) se fait **chez vous, avant la séance du [chapitre 3](3.SNOWFLAKE.md)**, à la création de votre compte ; le professeur dépanne en début de séance. La **partie B** (paire de clés) est un **guide de référence** à suivre à votre rythme pour les défis 🔴 des chapitres 6 et 8.

| Partie | Quand ? | Pour qui ? |
|---|---|---|
| **A. La double authentification (MFA)** | 🟢 Chez vous, avant la séance du [chapitre 3](3.SNOWFLAKE.md) ; le professeur dépanne en début de séance | Tout le monde |
| **B. La paire de clés** | 🔴 Avant le défi dbt du [chapitre 6](../cours-architecture-data-snowflake-m2/6.MEDAILLON.md) ou le défi Streamlit local du [chapitre 8](../cours-architecture-data-snowflake-m2/8.DATAOPS.md) | Celles et ceux qui connectent un outil **de leur ordinateur** à Snowflake |

> [!TIP]
> Tout ce qui se passe **dans** Snowflake (worksheets, Streamlit dans Snowflake, tâches...) n'a besoin que de la partie A. La partie B ne sert qu'aux programmes qui tournent **sur votre ordinateur**.

---

## Pourquoi tant de précautions ? 🤔

Snowflake impose désormais la **MFA** (*Multi-Factor Authentication*, double authentification) aux utilisateurs qui se connectent avec un mot de passe, et retire progressivement la connexion par **simple** mot de passe. Bonne nouvelle pour la sécurité, mais un programme ne peut pas valider une notification sur votre téléphone.

| Qui se connecte ? | Méthode | Ce qu'il faut |
|---|---|---|
| 🧑 **Vous**, dans le navigateur (Snowsight) | Mot de passe **+ MFA** | Une application d'authentification sur votre téléphone |
| 🤖 **Un programme** sur votre ordinateur (dbt, Streamlit local, Python) | **Paire de clés** (*key-pair*) | Une clé privée sur votre ordinateur, la clé publique dans Snowflake |

> 💡 **Analogie : le cadenas et sa clé.** 🔐 Vous donnez à Snowflake un **cadenas ouvert** : c'est la **clé publique**. Il l'accroche à votre compte. Seule **votre clé**, la **clé privée**, peut ouvrir ce cadenas et prouver que c'est bien vous. Tout le monde peut voir le cadenas sans danger. En revanche, celui qui vole la clé entre chez vous.

---

## A. 🟢 La double authentification (MFA)

Cette étape se fait chez vous, avant la séance du [chapitre 3](3.SNOWFLAKE.md) ; le professeur dépanne en début de séance. À votre première connexion à Snowsight, Snowflake vous demande d'enregistrer un **deuxième facteur**. Si ce n'est pas le cas, allez dans le menu de votre profil (en bas à gauche) puis **Settings › Authentication** (le nom peut varier) pour l'ajouter.

1. Installez sur votre téléphone une **application d'authentification** : Google Authenticator, Microsoft Authenticator ou Duo Mobile (gratuites). Snowflake accepte aussi les **clés d'accès** (*passkeys*) de votre ordinateur ou de votre téléphone. 💡 Idéalement, installez-la **avant** la séance.
2. Suivez l'assistant de Snowsight : il affiche un **QR code**, que vous scannez avec l'application.
3. Saisissez le **code à 6 chiffres** affiché par l'application pour confirmer.
4. À chaque connexion, après votre mot de passe, Snowsight vous demandera ce code.

> [!CAUTION]
> **Votre mot de passe ne va JAMAIS dans Git**, ni dans un fichier du dépôt, ni dans un message sur GitHub ([cours 1, chapitre 4](../cours-devops-git/4.GITHUB.md)). Rangez-le dans un gestionnaire de mots de passe. Et si vous changez de téléphone, réinstallez l'application **avant** d'effacer l'ancien.

<details>
<summary>🆘 Ça ne marche pas ?</summary>

- **Le code est refusé** → l'heure de votre téléphone est peut-être décalée. Activez le réglage automatique de la date et de l'heure, puis réessayez avec un **nouveau** code (il change toutes les 30 secondes).
- **J'ai perdu mon téléphone** → un autre administrateur du compte peut désactiver votre MFA. Sur un compte d'essai personnel, il n'y en a pas : prévenez le professeur, qui vous dira s'il vaut mieux recréer un compte d'essai.
- **Je ne vois pas l'assistant MFA** → votre compte ne l'impose peut-être pas encore. Activez-la quand même depuis votre profil : c'est une excellente habitude.
</details>

---

## B. 🔴 La paire de clés, une fois pour toutes

> [!NOTE]
> Cette partie est un **guide de référence** : vous la suivez à votre rythme, pendant le défi 🔴 du [chapitre 6](../cours-architecture-data-snowflake-m2/6.MEDAILLON.md) ou du [chapitre 8](../cours-architecture-data-snowflake-m2/8.DATAOPS.md), ou en 🏠 avant la séance. Chaque étape se termine par une vérification ; en cas de blocage, ouvrez le 🆘 en fin de partie, puis appelez le professeur.

### Étape 1 : ouvrir le bon terminal

| Système | Terminal à utiliser | Pourquoi |
|---|---|---|
| 🪟 **Windows** | **Git Bash** (installé avec Git au [chapitre 3 du cours 1](../cours-devops-git/3.GIT.md)) | Il contient l'outil `openssl` ; PowerShell ne l'a pas |
| 🍎 **Mac** | **Terminal** | `openssl` est déjà installé |

Vérifiez :

```bash
openssl version
```

Vous devez voir un numéro de version (par exemple `OpenSSL 3.x` ou `LibreSSL 3.x`).

### Étape 2 : fabriquer les deux clés, hors du dépôt

On range les clés dans un dossier caché de votre dossier personnel, `~/.snowflake`, **loin** de tous vos dépôts Git :

```bash
mkdir -p ~/.snowflake
cd ~/.snowflake
openssl genrsa 2048 | openssl pkcs8 -topk8 -inform PEM -out rsa_key.p8 -nocrypt
openssl rsa -in rsa_key.p8 -pubout -out rsa_key.pub
ls
```

Traduction :

| Commande | Ce qu'elle fait |
|---|---|
| `mkdir -p ~/.snowflake` puis `cd ~/.snowflake` | Crée le dossier (s'il n'existe pas) et y entre. `~` est votre dossier personnel : `/Users/votre-nom` sur Mac, `C:\Users\votre-nom` sur Windows |
| `openssl genrsa 2048 \| openssl pkcs8 ... -out rsa_key.p8 -nocrypt` | Fabrique la **clé privée** (2048 bits) au format attendu par Snowflake, dans `rsa_key.p8` |
| `openssl rsa -in rsa_key.p8 -pubout -out rsa_key.pub` | Calcule la **clé publique** correspondante, dans `rsa_key.pub` |

`ls` doit afficher `rsa_key.p8` et `rsa_key.pub`.

> [!CAUTION]
> **`rsa_key.p8`, c'est votre mot de passe.** Ne l'envoyez à personne, ne le copiez jamais dans un dépôt, ne le collez jamais dans un chat. Si vous pensez qu'il a fuité, refaites les étapes 2 et 3 : la nouvelle clé publique remplace l'ancienne, et l'ancienne clé privée ne sert plus à rien.

### Étape 3 : donner la clé publique à Snowflake

Affichez la clé publique **sur une seule ligne**, sans les lignes `BEGIN` et `END` :

```bash
grep -v "PUBLIC KEY" rsa_key.pub | tr -d '\n'; echo
```

Copiez la longue suite de caractères qui commence par `MIIBIjANBgkqh...`. Puis, dans une worksheet Snowsight :

```sql
USE ROLE ACCOUNTADMIN;

SELECT CURRENT_USER();      -- votre nom d'utilisateur, à utiliser juste en dessous

ALTER USER TON_UTILISATEUR SET RSA_PUBLIC_KEY = 'MIIBIjANBgkqh...collez ici toute la clé...';

DESC USER TON_UTILISATEUR;  -- la ligne RSA_PUBLIC_KEY_FP affiche maintenant SHA256:...
```

🟡 **Vérifier que c'est bien la bonne clé.** Dans votre terminal, calculez l'empreinte de votre clé publique :

```bash
openssl rsa -pubin -in rsa_key.pub -outform DER | openssl dgst -sha256 -binary | openssl enc -base64
```

Le résultat doit être **identique** à ce qui suit `SHA256:` dans la ligne `RSA_PUBLIC_KEY_FP` de Snowflake.

### Étape 4 : noter votre identifiant de compte

Les programmes ont besoin de l'**identifiant de votre compte**, au format `ORGANISATION-COMPTE` (avec un **tiret**) :

```sql
SELECT CURRENT_ORGANIZATION_NAME() || '-' || CURRENT_ACCOUNT_NAME() AS identifiant_compte;
```

Vous le retrouvez aussi dans le menu de votre profil, rubrique « Connect a tool to Snowflake » ou « Account details » (selon la version). Notez-le avec votre nom d'utilisateur : ce ne sont pas des secrets, mais vous en aurez besoin à chaque connexion.

### Étape 5 : tester la connexion depuis votre ordinateur

Dans votre dépôt `datacafe-snowflake`, environnement `.venv` activé (comme au [chapitre 5 du cours 1](../cours-devops-git/5.STREAMLIT.md)) :

```bash
pip install snowflake-connector-python
```

Créez le fichier `test_connexion.py` à la racine du dépôt, en remplaçant les deux valeurs en majuscules :

```python
import os
import snowflake.connector

conn = snowflake.connector.connect(
    account="ORGANISATION-COMPTE",          # l'identifiant de l'étape 4
    user="TON_UTILISATEUR",
    authenticator="SNOWFLAKE_JWT",          # = connexion par paire de clés
    private_key_file=os.path.expanduser("~/.snowflake/rsa_key.p8"),
    warehouse="DATACAFE_WH",
)

ligne = conn.cursor().execute("SELECT CURRENT_USER(), CURRENT_ROLE()").fetchone()
print("✅ Connecté en tant que", ligne[0], "avec le rôle", ligne[1])
conn.close()
```

```bash
python test_connexion.py
```

✅ **Vous avez réussi si** le terminal affiche `✅ Connecté en tant que ...` **sans** vous demander de mot de passe ni de code sur votre téléphone. 🎉

Ce fichier ne contient **aucun secret** (seulement le **chemin** vers la clé, qui reste dans `~/.snowflake`). Vous pouvez le garder pour diagnostiquer vos connexions, ou le supprimer.

<details>
<summary>🆘 Ça ne marche pas ?</summary>

- **`openssl: command not found`** → 🪟 vous êtes dans PowerShell ou l'invite de commandes : ouvrez **Git Bash**. 🍎 lancez `xcode-select --install`, puis réessayez.
- **`JWT token is invalid`** → la clé publique a été mal copiée (lignes `BEGIN`/`END` incluses, morceau manquant, espace en trop), ou le `user` est faux. Refaites l'étape 3 et comparez les empreintes.
- **`Could not deserialize key data` ou `No such file or directory`** → le chemin vers `rsa_key.p8` est faux. Vérifiez avec `ls ~/.snowflake` dans Git Bash ou le Terminal.
- **`404 Not Found` ou `Could not connect to Snowflake backend`** → l'identifiant de compte est mal écrit : `ORGANISATION-COMPTE` avec un tiret, **sans** `https://` ni `.snowflakecomputing.com`.
- **`No module named 'snowflake'`** → l'environnement `.venv` n'est pas activé : il doit y avoir `(.venv)` au début de votre ligne de commande.
- **On vous demande quand même un code MFA** → le programme essaie de se connecter par mot de passe : vérifiez que `authenticator="SNOWFLAKE_JWT"` est bien présent.
</details>

---

## Le videur : vérifier le `.gitignore` 🛡️

Depuis le chapitre 1, votre `.gitignore` contient ces lignes. Vérifiez qu'elles y sont toujours :

```text
*.p8
*.pem
.streamlit/secrets.toml
```

La vraie protection est de ranger la clé **hors du dépôt** (`~/.snowflake`) ; le `.gitignore` est une ceinture de sécurité en plus. Avant chaque commit d'un chapitre qui touche aux connexions :

```bash
git status
```

ne doit montrer **ni** `rsa_key.p8`, **ni** `secrets.toml`.

> [!WARNING]
> **Une clé privée poussée sur GitHub est compromise pour toujours**, même si vous la supprimez au commit suivant : elle reste dans l'historique. Dans ce cas, fabriquez immédiatement une nouvelle paire (étapes 2 et 3).

---

## Où sert votre paire de clés ? 🗺️

| Chapitre | Outil | Où indiquer la clé |
|---|---|---|
| [6 · Défi dbt-snowflake](../cours-architecture-data-snowflake-m2/6.MEDAILLON.md) | dbt | `profiles.yml`, avec `private_key_path`, et le chemin passé par une variable d'environnement |
| [8 · Défi Streamlit local](../cours-architecture-data-snowflake-m2/8.DATAOPS.md) | Streamlit | `.streamlit/secrets.toml`, avec `authenticator = "SNOWFLAKE_JWT"` et `private_key_file` |
| [Projet LinkedIn](../cours-architecture-data-snowflake-m2/PROJET-LINKEDIN.md) | dbt (défi) | comme au chapitre 6 |

---

⬅️ [Retour au sommaire](README.md) · 📋 [L'antisèche Snowflake](MEMO-SNOWFLAKE.md)
