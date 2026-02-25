
# 🚀 NotionDoc


![image.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/ada318be-ae70-4685-9348-646393522b77/653be436-2194-4f83-aca2-a632c9572b6b/image.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAZI2LB466QMJ24CIQ%2F20260222%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260222T113245Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEPf%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJGMEQCIDhNJYZfm4kysts5SXzXYTsnkI9Dfba%2FYvKuYpoNtR%2FuAiAxeo90kvUTH7mmYeCrJEWQdf%2FxTcw2gRMdrDcIhavRoCqIBAjA%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDYzNzQyMzE4MzgwNSIM9KprkHs7kygpyfdhKtwDq7iWFCBpr5X2iWxRKJFWqunz9R8NxLDY14YpnVklvy7L2oovhrGjrf%2BrHroQom2SC77UqbSWXDBsPn3OlFH%2BOGNTcj%2B28nT8piDhk6yHPHQBaMpEOx4nWIG1vAXpuC%2BDS9ysuNQEv8bijUG7rZpeO5qQVUackGXoR0IqOvdwaYwIYj%2BAqp2hngJQTYGz%2B3ok2YgtAvWLFifBt4bgxfAKxgvr6S%2FvsQ2GRrMsoBsF5nQtbQA9lzdQFoN4Ary8DKVqJQF4sV2i0b%2BFJFwbrDWyxCCYMh6YBz4%2F0zPFKR7AFL9XX8ShdptS93Mxd%2FAU6%2BJEHKBxqHXrkwy1JjacGH8fOh6yjlHX0o3Qwfk4lOx%2FIX%2BFfA%2BwJXy3%2FKY2%2Fem7ZwtQ2VAvGVfKdf6y7gB%2FpfdK0VPlmLEwl%2F5YrpQ6rZW2DAG0ZeE0Aq7MM0MdLcqQoZ70WzFPQ1pVHPNcww8bya75DHJHRr0voYV2P8KcNep4nWAdOTR9OMs6nHc8Kc37XMXsEB4E4GGops8TXTL01cVhvJFQ76ssLlr%2FY9BEjJecQ2Xmq8Cv%2FERtxpoAqitjflH5UyEDC0p5mvAK31czlCOmYblN3OJ4%2FzawNCZ4u2bs0tVK50ZnY5E8xp%2BfbbcwrsXqzAY6pgEfbrfYFBjWax59Kd2LGzu9ZgARmWgwsJYvvlF8UsZBkJ6Okpy1Adiubfrg%2Fcnyd5dhvxTLQgShid5640WhEyq%2Ba62AAP5eo4jllp98KkmmViwG2MeWFuNlcnhEfoaxHhfYUI218n020LR5jdM4t8NbNnoKCr%2BIRICr4bn9Vs%2FWIBtVRb1vHnDoNDzztijthILnc3hrhNjqRF6sZKWxl5Xv2ysUx0qz&X-Amz-Signature=8f1933bfcefa537af0835afe0e4840c3bf0a060928eb75614c33c4da52603136&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject)


**Synchronisez votre savoir, sans effort.**


NotionDoc est une CLI TypeScript puissante qui transforme votre structure de fichiers locale en un espace de documentation Notion élégant, organisé et toujours à jour. Il fait le pont entre la documentation technique stockée dans Git et les parties prenantes non-techniques.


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

![image]()


![image.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/ada318be-ae70-4685-9348-646393522b77/051257b6-7c25-4ec1-b3e8-a4c0520f7ec9/image.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAZI2LB466QMJ24CIQ%2F20260222%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260222T113245Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEPf%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJGMEQCIDhNJYZfm4kysts5SXzXYTsnkI9Dfba%2FYvKuYpoNtR%2FuAiAxeo90kvUTH7mmYeCrJEWQdf%2FxTcw2gRMdrDcIhavRoCqIBAjA%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDYzNzQyMzE4MzgwNSIM9KprkHs7kygpyfdhKtwDq7iWFCBpr5X2iWxRKJFWqunz9R8NxLDY14YpnVklvy7L2oovhrGjrf%2BrHroQom2SC77UqbSWXDBsPn3OlFH%2BOGNTcj%2B28nT8piDhk6yHPHQBaMpEOx4nWIG1vAXpuC%2BDS9ysuNQEv8bijUG7rZpeO5qQVUackGXoR0IqOvdwaYwIYj%2BAqp2hngJQTYGz%2B3ok2YgtAvWLFifBt4bgxfAKxgvr6S%2FvsQ2GRrMsoBsF5nQtbQA9lzdQFoN4Ary8DKVqJQF4sV2i0b%2BFJFwbrDWyxCCYMh6YBz4%2F0zPFKR7AFL9XX8ShdptS93Mxd%2FAU6%2BJEHKBxqHXrkwy1JjacGH8fOh6yjlHX0o3Qwfk4lOx%2FIX%2BFfA%2BwJXy3%2FKY2%2Fem7ZwtQ2VAvGVfKdf6y7gB%2FpfdK0VPlmLEwl%2F5YrpQ6rZW2DAG0ZeE0Aq7MM0MdLcqQoZ70WzFPQ1pVHPNcww8bya75DHJHRr0voYV2P8KcNep4nWAdOTR9OMs6nHc8Kc37XMXsEB4E4GGops8TXTL01cVhvJFQ76ssLlr%2FY9BEjJecQ2Xmq8Cv%2FERtxpoAqitjflH5UyEDC0p5mvAK31czlCOmYblN3OJ4%2FzawNCZ4u2bs0tVK50ZnY5E8xp%2BfbbcwrsXqzAY6pgEfbrfYFBjWax59Kd2LGzu9ZgARmWgwsJYvvlF8UsZBkJ6Okpy1Adiubfrg%2Fcnyd5dhvxTLQgShid5640WhEyq%2Ba62AAP5eo4jllp98KkmmViwG2MeWFuNlcnhEfoaxHhfYUI218n020LR5jdM4t8NbNnoKCr%2BIRICr4bn9Vs%2FWIBtVRb1vHnDoNDzztijthILnc3hrhNjqRF6sZKWxl5Xv2ysUx0qz&X-Amz-Signature=4a5b6f383a6b5947d1e434d3124fc2bed3e82a686c0faebc30856b87b7be7868&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject)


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


## 🎨 Rendu visuel dans Notion


NotionDoc ne se contente pas de copier du texte. Il crée une véritable **expérience de lecture** :

- **Couvertures thématiques** : Une image Unsplash est choisie selon le type de fichier (ou dossier).
- **Bannières de statut** : Un callout coloré indique la provenance du fichier et l'heure de dernière synchro.
- **Fil d'Ariane** : Navigation facilitée entre vos dossiers directement depuis Notion.
- **Tableaux JSON** : Vos listes d'objets JSON deviennent de vraies bases de données/tableaux Notion.

## ⚙️ Configuration avancée


Dans votre fichier `.env` :


```plain text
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

**Options** **`notiondoc sync`** **:**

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
> Pour plus de détails techniques, consultez la Documentation de l'Architecture.

## 🚀 Prochaines étapes (Roadmap)


Retrouvez toutes les idées d'évolutions dans le fichier TODOS.md :

- [ ] Diff bloc-à-bloc Notion (éviter le remplacement complet des blocs à chaque update).
- [ ] Paralléliser les uploads ImgBB pour réduire la durée de sync sur les docs riches en images.
- [ ] Cache ImgBB par hash d'image (éviter de ré-uploader une image déjà publiée).
- [ ] Chiffrement du token Notion via le keychain système (`keytar`).
- [ ] Webhook Notion → local pour un pull automatique lors de modifications côté Notion.
