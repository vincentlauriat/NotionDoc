# Architecture NotionDoc

## Vue d'ensemble

NotionDoc suit un pipeline de synchronisation bidirectionnel optionnel :

1. CLI (`src/cli`) parse la commande et les options.
2. Configuration projet chargée depuis `.notiondoc.json` (local) ou `~/.config/notiondoc/config.json` (global).
3. Détection des renommages/déplacements de fichiers avant la boucle principale.
4. Scan des fichiers locaux via glob.
5. Pour chaque fichier : lecture, hash, décision push/pull/skip.
6. Création/mise à jour des pages Notion (push).
7. Persistance de l'état dans `~/.config/notiondoc/sync-state.json`.
8. (Optionnel) Rapatriement des pages Notion sans fichier local correspondant (pull).

## Composants

### Entrée CLI

- `src/index.ts` : point d'entrée, charge `.env`, puis lance Commander.
- `src/cli/program.ts` : enregistre toutes les sous-commandes.
- `src/cli/commands/sync.ts` : commande `sync` (push local → Notion).
- `src/cli/commands/export.ts` : commande `export` (pull Notion → local uniquement, sans push).
- `src/cli/commands/open.ts` : commande `open` (ouvre la page Notion d'un fichier dans le navigateur).
- `src/cli/commands/status.ts` : résumé de l'état de synchronisation.
- `src/cli/commands/auth.ts` : authentification OAuth Notion.
- `src/cli/commands/config.ts` : gestion de la configuration (add, list, set, check).

### Configuration

- `src/config/ConfigManager.ts` : résolution de la configuration locale et globale.
- `src/config/types.ts` : interfaces `ProjectConfig`, `AppConfig`, `SyncOptions`, `SyncResult`.

### Synchronisation

- `src/sync/SyncEngine.ts` : orchestration de la sync d'un projet (boucle principale push/pull/skip/conflict).
- `src/sync/FileScanner.ts` : résolution des fichiers selon `filePatterns`, `exclude` et `.notiondocignore`.
- `src/sync/FileProcessor.ts` : lecture, hash SHA256, conversion et opérations Notion.
- `src/sync/SyncTracker.ts` : suivi de l'état par clé composite `{projectName}::{relativePath}`.
- `src/sync/RenameDetector.ts` : détection des renommages/déplacements pour préserver l'historique Notion.
- `src/sync/WatchEngine.ts` : surveillance du système de fichiers (mode `--watch`).

### Notion

- `src/notion/NotionClient.ts` : client `@notionhq/client` avec cache par token, retry/backoff, et `getChildPages`.
- `src/notion/PageCreator.ts` : create/update de pages, gestion des blocs par batch (100 max/appel).
- `src/notion/CommentReader.ts` : lecture des commentaires Notion (niveau page et niveau bloc/inline).
- `src/notion/UserCache.ts` : cache persistant des noms d'utilisateurs Notion (TTL 24h, `~/.config/notiondoc/users-cache.json`).

### Conversion

- `src/converters/MarkdownConverter.ts` : Markdown → blocs Notion.
- `src/converters/TextConverter.ts` : texte brut → blocs Notion.
- `src/converters/JsonConverter.ts` : JSON → tableaux Notion.
- `src/converters/CommentConverter.ts` : insertion des commentaires Notion dans les fichiers Markdown locaux.
- `src/converters/TocGenerator.ts` : génération de table des matières.
- `src/converters/ColumnConverter.ts`, `CsvConverter.ts`, `ExcelConverter.ts`, `PdfConverter.ts`, `MentionConverter.ts` : formats supplémentaires.

### Utilitaires

- `src/utils/hash.ts` : hash SHA256 du contenu.
- `src/utils/logger.ts` : logs CLI colorés avec support mode JSON (`--json`) et barre de progression.
- `src/config/paths.ts` : chemins des fichiers de configuration persistants.

## Flux détaillé d'une commande `sync`

1. Résolution du token : `NOTION_TOKEN` (`.env`) puis fallback OAuth `~/.config/notiondoc/tokens.json`.
2. Chargement des projets depuis la config (locale prioritaire sur globale).
3. Pour chaque projet :
   - Charger l'état existant (`SyncTracker.load()`).
   - Scanner les fichiers locaux (`FileScanner.scan()`).
   - Détecter les renommages (`RenameDetector.detectRenames()`).
   - Pour chaque fichier :
     - Lire + hasher le contenu.
     - Récupérer les métadonnées de la page Notion existante (date de dernière modification).
     - **Décision** :
       - Notion plus récent + pas de modif locale → **PULL** (si bidirectionnel) ou skip.
       - Local modifié → **PUSH-UPDATE**.
       - Fichier non tracké → **PUSH-CREATE**.
       - Aucun changement → **SKIP** (avec fetch des commentaires si `--with-comments`).
   - Archiver les pages orphelines (fichiers supprimés localement).
   - Rapatrier les pages Notion sans fichier local (`pullNotionOrphans`, si bidirectionnel).
4. Sauvegarde de l'état (hors `--dry-run`).
5. Afficher le rapport de durée, ou écrire `--report`, ou sortir en `--json`.

## Options d'exécution

- `--dry-run` : simulation sans écriture Notion ni état local.
- `--force` : force la mise à jour Notion même si le hash est identique.
- `--watch` : surveille les changements locaux et relance la sync automatiquement.
- `--bidirectional` : active la synchro descendante Notion → local.
- `--no-archive` : désactive l'archivage des pages Notion orphelines.
- `--with-comments` : rapatrie les commentaires Notion (page et inline) dans les fichiers Markdown locaux.
- `--report [chemin]` : génère un rapport Markdown après la sync (défaut : `sync-report.md`).
- `--json` : sortie JSON structurée, silences les logs (utile en CI/CD).

La commande `notiondoc export` est un alias de `sync --bidirectional --pull-only` : elle tire le contenu Notion vers le local sans jamais pousser de fichiers locaux vers Notion.

## Décisions techniques

1. **Delta basé sur hash de contenu** : simple, robuste, indépendant du système de fichiers.
2. **Update de page par remplacement complet des blocs** : implémentation claire, mais coûteuse pour les grandes pages (pas de diff bloc-à-bloc pour l'instant).
3. **Batchs de 100 blocs + pause 350 ms** : respect des limites Notion et réduction des erreurs de rate-limit.
4. **Stockage local JSON** : facile à auditer et versionner (sauf secrets).
5. **Cache utilisateurs persistant** : réduit les appels `users.retrieve` répétés entre les syncs.
6. **Détection des renommages par similarité de contenu** : compare le hash du contenu des candidats orphelins et nouveaux fichiers pour éviter de recréer des pages et perdre l'historique Notion.
