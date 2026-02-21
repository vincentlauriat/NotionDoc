<p align="center">
  <img src="docs/assets/banner.png" alt="NotionDoc Banner" width="800">
</p>

# 🚀 NotionDoc

**Synchronisez votre savoir, sans effort.**

NotionDoc est une CLI TypeScript puissante qui transforme votre structure de fichiers locale en un espace de documentation Notion élégant, organisé et toujours à jour. Il fait le pont entre la documentation technique stockée dans Git et les parties prenantes non-techniques.

[![GitHub license](https://img.shields.io/github/license/vincentlauriat/NotionDoc)](https://github.com/vincentlauriat/NotionDoc/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/vincentlauriat/NotionDoc)](https://github.com/vincentlauriat/NotionDoc/stargazers)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)

---

## 💡 Pourquoi NotionDoc ?

Dans le cadre du **Spec Driven Development (SDD)**, les outils comme **Bmad** ou **SpecKit** permettent de générer une documentation riche directement depuis le code. Cependant, pour un profil non-IT, consulter cette documentation dans un dépôt Git n'est pas intuitif.

NotionDoc résout ce problème en :
*   **Accessibilité** : Synchronisant vos specs Git vers une page Notion accessible à tous.
*   **Collaboration** : Permettant aux métiers de consulter et de modifier la doc dans Notion.
*   **Cohérence** : Grâce à la synchronisation bidirectionnelle, les retours faits dans Notion peuvent être réimportés dans votre dépôt.

## ✨ Points forts

*   **📂 Synchronisation Intelligente** : Scanne vos dossiers et ne synchronise que ce qui a changé grâce à une détection par hash SHA256 robuste.
*   **🖼️ Mise en page Premium** : Vos pages Notion sont automatiquement embellies avec des couvertures thématiques, des fils d'Ariane (breadcrumbs) et des bannières de métadonnées.
*   **🔄 Bidirectionnel** : Modifiez votre Markdown sur Notion et rapatriez les changements localement en une commande.
*   **📸 Gestion des Images** : Vos images locales sont automatiquement hébergées sur ImgBB et intégrées dans vos pages Notion.
*   **📦 Multi-format** : Support natif du Markdown, du texte brut et du JSON (avec conversion intelligente en tableaux Notion).
*   **🔍 Diagnostic Intégré** : Une commande `check` pour valider votre configuration et vos accès en un clin d'œil.

---

## 🛠️ Installation rapide

```bash
# Clonez le projet
git clone https://github.com/vincentlauriat/NotionDoc.git
cd NotionDoc

# Installez les dépendances
npm install

# Compilez le projet
npm run build

# (Optionnel) Liez la commande globalement
npm link
```

---

## 🚀 Démarrage en 3 étapes

1.  **Authentification** :
    ```bash
    notiondoc auth login
    ```
2.  **Configuration** : Initialisez un projet dans votre répertoire courant :
    ```bash
    notiondoc config init
    ```
3.  **Synchronisation** :
    ```bash
# Synchronisation standard
notiondoc sync

# Mode Watch (temps réel)
notiondoc sync --watch

# Forcer la mise à jour (écrase Notion)
notiondoc sync --force
```

---

## 🎨 Rendu visuel dans Notion

NotionDoc ne se contente pas de copier du texte. Il crée une véritable **expérience de lecture** :

*   **Couvertures thématiques** : Une image Unsplash est choisie selon le type de fichier (ou dossier).
*   **Bannières de statut** : Un callout coloré indique la provenance du fichier et l'heure de dernière synchro.
*   **Fil d'Ariane** : Navigation facilitée entre vos dossiers directement depuis Notion.
*   **Tableaux JSON** : Vos listes d'objets JSON deviennent de vraies bases de données/tableaux Notion.

---

## ⚙️ Configuration avancée

Dans votre fichier `.env` :

```env
NOTION_TOKEN=secret_xxx       # Votre jeton d'intégration
IMGBB_API_KEY=xxx            # Optionnel : Pour l'hébergement d'images
```

Pour ignorer des fichiers spécifiques, créez simplement un fichier `.notiondocignore` à la racine de votre projet.

---

## 🗺️ Architecture & Concepts

NotionDoc est conçu pour être modulaire et extensible :

-   **SyncEngine** : Le cœur de la logique de détection et de décision.
-   **FileProcessor** : Transforme vos fichiers physiques en structures Notion.
-   `--watch`, `-w` : Surveille les changements locaux et synchronise en temps réel.
-   `--force`, `-f` : Ignore les hashs et renvoie tout vers Notion.

## 🤖 Automatisation (GitHub Actions)

Vous pouvez automatiser la synchronisation à chaque `git push` en ajoutant un fichier `.github/workflows/sync-notion.yml` :

```yaml
name: Sync to Notion
on:
  push:
    branches: [main]
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm install && npm run build
      - run: node dist/index.js sync
        env:
          NOTION_TOKEN: ${{ secrets.NOTION_TOKEN }}
          IMGBB_API_KEY: ${{ secrets.IMGBB_API_KEY }}
```

> [!IMPORTANT]
> N'oubliez pas d'ajouter `NOTION_TOKEN` et `IMGBB_API_KEY` dans les **Secrets** de votre dépôt GitHub (Settings > Secrets and variables > Actions).
-   **MediaProcessor** : Gère l'upload et le caching de vos médias.

> [!NOTE]
> Pour plus de détails techniques, consultez la [Documentation de l'Architecture](docs/architecture.md).

---

## 🚀 Prochaines étapes (Roadmap)

Retrouvez toutes les idées d'évolutions dans le fichier [TODOS.md](TODOS.md) :
- [ ] Mode "Watch" pour une synchro en temps réel.
- [ ] Support des bases de données Notion natives.
- [ ] GitHub Action officielle.

---

<p align="center">
  Fait avec ❤️ par <a href="https://github.com/vincentlauriat">Vincent</a>
</p>
