
# 🚀 NotionDoc


**Synchronisez votre savoir, sans effort.**


NotionDoc est une CLI TypeScript puissante qui transforme votre structure de fichiers locale en un espace de documentation Notion élégant, organisé et toujours à jour. Il fait le pont entre la documentation technique stockée dans Git et les parties prenantes non-techniques.


![ai-generated-image.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/ada318be-ae70-4685-9348-646393522b77/b1af4ee5-f960-4077-b30d-44ef461cea46/ai-generated-image.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAZI2LB466SBEWF6FV%2F20260221%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260221T231900Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEOz%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJHMEUCIQDtygnPLe8dVVGEAnl4GnB5jHvJt8hr3HHDIrbqu9MxngIgQF4J%2B668VyjD3srMONUEmp2xnqjKyfRUv8pUgcrxevwqiAQItf%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FARAAGgw2Mzc0MjMxODM4MDUiDFVh7uDw7pD0YH6ShCrcA42s4fwa3JbBUwEjgYM67bR%2BNbAcqN7HLtXOBRF7xNZdxEhaJ1rbV4BIcT1arGEEQWLH%2BaDF7hYT9v929LNb6d57oTROqXJDJF3WdxV6vyIYgGuYBMhiRK4DW3R%2BatrlbYq1MI7LKlKr4%2FlblCpf7JrqLwHdG6ECP4KFyM0rMfj8mAu6C8O9h28AXp2AWe85Ur03swDny5LYNZ9Q2QbiZ3KgMkOITRvj5zlKtqrSECtKFW1tQilAMKu9fi391Gs2wA2iVM7DF1t8qRKe4pR9SjBK4t7LdxwA7vA6moLUgHM14f%2BD7gtrW0b1%2FBPLWaU52bH41RqeaCoTMDxTULu4c%2BhqDr1HyO4CYbL0pw3glpoxsCqhk8kHtqK4PhnDjf064iNoDbscSCUVWivAxZf9yh1BKKNnWCEBiKjbztJP1NQmbAQFbb0mfws3CZU7wQPN1CnPMDlakB%2Fa5MIK9HbK%2FVhqzpRlzVLZu%2FQ5CvvMGzTZEE%2BrLLiXcg4Snz6PZBoNqYHQsgaaYqcihJ5u0676GTGledDx3OARzaWnInEQ6E1a2E%2Bz237gZAs9QxEd%2F5WO1GBHCXvCMv7gK13Dz23YCHiFifOyRx7PCmXV7C%2Fwos5IlTb4wlhjmoeWdpteMN6k6MwGOqUBMfXPjvsMf0eIQ9cYymO7ea5r3TVMXF054yhNXwS9m90gqb%2Bxs1dhSZ0h4HKBuwmh0ZJmJFerX4vrZfJxIkvSOoRLVKwD5OE6tc1wwh%2Bb4dPLQjI9QIyBfpAxCJh%2FW8MxvBDoSCGnsYasZmXwY48GQuOiimnAbyLx2ZCCSfErOogMn%2FwG%2BQcFwG%2B80Po3K332GHSijWbWrfBqGtq1dilzGhCR%2FoNx&X-Amz-Signature=b354102fe4dde1aa4b0701d21cc971a5f3229e4cb2b57f422c192b7ee9e994c2&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject)


## 💡 Pourquoi NotionDoc ?


Dans le cadre du **Spec Driven Development (SDD)**, les outils comme **Bmad** ou **SpecKit** permettent de générer une documentation riche directement depuis le code. Cependant, pour un profil non-IT, consulter cette documentation dans un dépôt Git n'est pas intuitif.


NotionDoc résout ce problème en :

- **Accessibilité** : Synchronisant vos specs Git vers une page Notion accessible à tous.
- **Collaboration** : Permettant aux métiers de consulter et de modifier la doc dans Notion.
- **Cohérence** : Grâce à la synchronisation bidirectionnelle, les retours faits dans Notion peuvent être réimportés dans votre dépôt.

## ✨ Points forts

- **📂 Synchronisation Intelligente** : Scanne vos dossiers et ne synchronise que ce qui a changé grâce à une détection par hash SHA256 robuste.
- **🖼️ Mise en page Premium** : Vos pages Notion sont automatiquement embellies avec des couvertures thématiques, des fils d'Ariane (breadcrumbs) et des bannières de métadonnées.
- **🔄 Bidirectionnel** : Modifiez votre Markdown sur Notion et rapatriez les changements localement en une commande.
- **📸 Gestion des Images** : Vos images locales sont automatiquement hébergées sur ImgBB et intégrées dans vos pages Notion.
- **📦 Multi-format** : Support natif du Markdown, du texte brut et du JSON (avec conversion intelligente en tableaux Notion).
- **🔍 Diagnostic Intégré** : Une commande `check` pour valider votre configuration et vos accès en un clin d'œil.

![ai-generated-image.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/ada318be-ae70-4685-9348-646393522b77/0c9e5306-06d9-4eae-af5f-030958df4c13/ai-generated-image.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAZI2LB466SBEWF6FV%2F20260221%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260221T231900Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEOz%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJHMEUCIQDtygnPLe8dVVGEAnl4GnB5jHvJt8hr3HHDIrbqu9MxngIgQF4J%2B668VyjD3srMONUEmp2xnqjKyfRUv8pUgcrxevwqiAQItf%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FARAAGgw2Mzc0MjMxODM4MDUiDFVh7uDw7pD0YH6ShCrcA42s4fwa3JbBUwEjgYM67bR%2BNbAcqN7HLtXOBRF7xNZdxEhaJ1rbV4BIcT1arGEEQWLH%2BaDF7hYT9v929LNb6d57oTROqXJDJF3WdxV6vyIYgGuYBMhiRK4DW3R%2BatrlbYq1MI7LKlKr4%2FlblCpf7JrqLwHdG6ECP4KFyM0rMfj8mAu6C8O9h28AXp2AWe85Ur03swDny5LYNZ9Q2QbiZ3KgMkOITRvj5zlKtqrSECtKFW1tQilAMKu9fi391Gs2wA2iVM7DF1t8qRKe4pR9SjBK4t7LdxwA7vA6moLUgHM14f%2BD7gtrW0b1%2FBPLWaU52bH41RqeaCoTMDxTULu4c%2BhqDr1HyO4CYbL0pw3glpoxsCqhk8kHtqK4PhnDjf064iNoDbscSCUVWivAxZf9yh1BKKNnWCEBiKjbztJP1NQmbAQFbb0mfws3CZU7wQPN1CnPMDlakB%2Fa5MIK9HbK%2FVhqzpRlzVLZu%2FQ5CvvMGzTZEE%2BrLLiXcg4Snz6PZBoNqYHQsgaaYqcihJ5u0676GTGledDx3OARzaWnInEQ6E1a2E%2Bz237gZAs9QxEd%2F5WO1GBHCXvCMv7gK13Dz23YCHiFifOyRx7PCmXV7C%2Fwos5IlTb4wlhjmoeWdpteMN6k6MwGOqUBMfXPjvsMf0eIQ9cYymO7ea5r3TVMXF054yhNXwS9m90gqb%2Bxs1dhSZ0h4HKBuwmh0ZJmJFerX4vrZfJxIkvSOoRLVKwD5OE6tc1wwh%2Bb4dPLQjI9QIyBfpAxCJh%2FW8MxvBDoSCGnsYasZmXwY48GQuOiimnAbyLx2ZCCSfErOogMn%2FwG%2BQcFwG%2B80Po3K332GHSijWbWrfBqGtq1dilzGhCR%2FoNx&X-Amz-Signature=374272eeacb634b6ec42883d956df04c8d83e755d1e6a2813b0c6750f353d750&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject)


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


## 🚀 Démarrage en 3 étapes

1. **Authentification** :

    ```bash
    notiondoc auth login
    ```

2. **Configuration** : Initialisez un projet dans votre répertoire courant :

    ```bash
    notiondoc config init
    ```

    Modifiez ensuite la configuration sans toucher aux fichiers JSON :

    ```bash
    notiondoc config set local enableToc true
    notiondoc config set local syncDirection bidirectional
    notiondoc config set local filePatterns "**/*.md,**/*.txt"
    ```

3. **Synchronisation** :

    ```bash
    # Synchronisation standard (local → Notion)
    notiondoc sync

    # Mode Watch (temps réel)
    notiondoc sync --watch

    # Forcer la mise à jour (écrase Notion)
    notiondoc sync --force

    # Exporter tout Notion → local (sans push)
    notiondoc export

    # Ouvrir la page Notion d'un fichier dans le navigateur
    notiondoc open docs/architecture.md

    # Générer un rapport Markdown après la sync
    notiondoc sync --report

    # Sortie JSON structurée (CI/CD)
    notiondoc sync --json
    ```

---

## 🎨 Rendu visuel dans Notion

NotionDoc ne se contente pas de copier du texte. Il crée une véritable **expérience de lecture** :

- **Couvertures thématiques** : Une image Unsplash est choisie selon le type de fichier (ou dossier).
- **Bannières de statut** : Un callout coloré indique la provenance du fichier et l'heure de dernière synchro.
- **Fil d'Ariane** : Navigation facilitée entre vos dossiers directement depuis Notion.
- **Tableaux JSON** : Vos listes d'objets JSON deviennent de vraies bases de données/tableaux Notion.

---

## ⚙️ Configuration avancée

Dans votre fichier `.env` :

```env
NOTION_TOKEN=secret_xxx       # Votre jeton d'intégration
IMGBB_API_KEY=xxx            # Optionnel : Pour l'hébergement d'images
```


Pour ignorer des fichiers spécifiques, créez simplement un fichier `.notiondocignore` à la racine de votre projet.


## 🗺️ Architecture & Concepts


NotionDoc est conçu pour être modulaire et extensible :

- **SyncEngine** : Le cœur de la logique de détection et de décision (push/pull/skip/conflict).
- **FileProcessor** : Transforme vos fichiers physiques en structures Notion.
- **ConfigManager** : Gère la résolution de configuration locale (`.notiondoc.json`) et globale.
- **CommentReader** : Récupère les commentaires Notion (page et inline) et résout les noms d'auteurs.
- **UserCache** : Cache persistant des utilisateurs Notion (`~/.config/notiondoc/users-cache.json`, TTL 24h).
- **RenameDetector** : Détecte les renommages/déplacements de fichiers pour préserver l'historique Notion.
- **WatchEngine** : Surveille le système de fichiers et déclenche la sync en temps réel.

**Options `notiondoc sync` :**

- `--watch`, `-w` : Surveille les changements locaux et synchronise en temps réel
- `--force`, `-f` : Ignore les hashs et renvoie tout vers Notion
- `--bidirectional`, `-b` : Active la synchronisation descendante Notion → local
- `--no-archive` : Désactive l'archivage automatique des pages Notion orphelines
- `--with-comments` : Rapatrie les commentaires Notion (page et inline) dans les fichiers Markdown locaux
- `--report [chemin]` : Génère un rapport Markdown après la sync (défaut : `sync-report.md`)
- `--json` : Sortie JSON structurée, silences les logs (utile en CI/CD)

**Autres commandes :**

- `notiondoc export [projet]` : Tire tout le contenu Notion → local sans push
- `notiondoc open <fichier>` : Ouvre la page Notion correspondante dans le navigateur par défaut

![ai-generated-image.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/ada318be-ae70-4685-9348-646393522b77/4cbcdff1-4cc3-44b8-8c27-eceb531d9f69/ai-generated-image.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAZI2LB466SBEWF6FV%2F20260221%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260221T231900Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEOz%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJHMEUCIQDtygnPLe8dVVGEAnl4GnB5jHvJt8hr3HHDIrbqu9MxngIgQF4J%2B668VyjD3srMONUEmp2xnqjKyfRUv8pUgcrxevwqiAQItf%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FARAAGgw2Mzc0MjMxODM4MDUiDFVh7uDw7pD0YH6ShCrcA42s4fwa3JbBUwEjgYM67bR%2BNbAcqN7HLtXOBRF7xNZdxEhaJ1rbV4BIcT1arGEEQWLH%2BaDF7hYT9v929LNb6d57oTROqXJDJF3WdxV6vyIYgGuYBMhiRK4DW3R%2BatrlbYq1MI7LKlKr4%2FlblCpf7JrqLwHdG6ECP4KFyM0rMfj8mAu6C8O9h28AXp2AWe85Ur03swDny5LYNZ9Q2QbiZ3KgMkOITRvj5zlKtqrSECtKFW1tQilAMKu9fi391Gs2wA2iVM7DF1t8qRKe4pR9SjBK4t7LdxwA7vA6moLUgHM14f%2BD7gtrW0b1%2FBPLWaU52bH41RqeaCoTMDxTULu4c%2BhqDr1HyO4CYbL0pw3glpoxsCqhk8kHtqK4PhnDjf064iNoDbscSCUVWivAxZf9yh1BKKNnWCEBiKjbztJP1NQmbAQFbb0mfws3CZU7wQPN1CnPMDlakB%2Fa5MIK9HbK%2FVhqzpRlzVLZu%2FQ5CvvMGzTZEE%2BrLLiXcg4Snz6PZBoNqYHQsgaaYqcihJ5u0676GTGledDx3OARzaWnInEQ6E1a2E%2Bz237gZAs9QxEd%2F5WO1GBHCXvCMv7gK13Dz23YCHiFifOyRx7PCmXV7C%2Fwos5IlTb4wlhjmoeWdpteMN6k6MwGOqUBMfXPjvsMf0eIQ9cYymO7ea5r3TVMXF054yhNXwS9m90gqb%2Bxs1dhSZ0h4HKBuwmh0ZJmJFerX4vrZfJxIkvSOoRLVKwD5OE6tc1wwh%2Bb4dPLQjI9QIyBfpAxCJh%2FW8MxvBDoSCGnsYasZmXwY48GQuOiimnAbyLx2ZCCSfErOogMn%2FwG%2BQcFwG%2B80Po3K332GHSijWbWrfBqGtq1dilzGhCR%2FoNx&X-Amz-Signature=fa948dad5593499b2b043555da4e490cb76f181ab2fb637f0edc479397433bdc&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject)


## 🤖 Automatisation CI/CD

### GitHub Actions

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

### GitLab CI/CD

Un fichier `.gitlab-ci.yml` est fourni à la racine du projet. Copiez-le dans votre dépôt GitLab :

```yaml
default:
  image: node:20-alpine
stages:
  - sync
cache:
  key: ${CI_COMMIT_REF_SLUG}-node
  paths: [node_modules/]
  policy: pull-push
workflow:
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
    - if: $CI_PIPELINE_SOURCE == "web"
sync-to-notion:
  stage: sync
  script:
    - npm ci
    - npm run build
    - node dist/index.js sync
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: on_success
    - if: $CI_PIPELINE_SOURCE == "web"
      when: manual
```

> [!IMPORTANT]
> Ajoutez `NOTION_TOKEN` et `IMGBB_API_KEY` dans les variables CI/CD de votre projet GitLab (Settings > CI/CD > Variables), en les marquant **masquées**.
> [!NOTE]
> Pour plus de détails techniques, consultez la [Documentation de l'Architecture](docs/architecture.md).

## 🚀 Prochaines étapes (Roadmap)

Retrouvez toutes les idées d'évolutions dans le fichier [TODOS.md](TODOS.md) :

- [ ] Diff bloc-à-bloc Notion (éviter le remplacement complet des blocs à chaque update).
- [ ] Paralléliser les uploads ImgBB pour réduire la durée de sync sur les docs riches en images.
- [ ] Cache ImgBB par hash d'image (éviter de ré-uploader une image déjà publiée).
- [ ] Chiffrement du token Notion via le keychain système (`keytar`).
- [ ] Webhook Notion → local pour un pull automatique lors de modifications côté Notion.
