# Architecture NotionDoc

## Vue d'ensemble

NotionDoc suit un pipeline simple, avec un mode push par defaut et une option bidirectionnelle:

1. CLI (`src/cli`) parse la commande.
2. Configuration projet chargee depuis `data/config.json`.
3. Scan des fichiers locaux via glob.
4. Conversion contenu fichier -> blocs Notion.
5. Creation/mise a jour des pages Notion.
6. Persistance de l'etat de sync dans `data/sync-state.json`.
7. (Optionnel) Synchronisation descendante Notion -> local en mode bidirectionnel.

## Composants

### Entree CLI

1. `src/index.ts`: point d'entree, charge `.env`, puis lance Commander.
2. `src/cli/program.ts`: enregistre les sous-commandes.
3. `src/cli/commands/*.ts`: logique applicative des commandes `auth`, `config`, `sync`, `status`.

### Configuration

1. `src/config/ConfigManager.ts`: lecture/ecriture `data/config.json`.
2. `src/config/types.ts`: interfaces `ProjectConfig`, `AppConfig`, `SyncOptions`, `SyncResult`.

### Synchronisation

1. `src/sync/SyncEngine.ts`: orchestration de la sync d'un projet.
2. `src/sync/FileScanner.ts`: resolution des fichiers selon `filePatterns` et `exclude`.
3. `src/sync/FileProcessor.ts`: lecture, hash, conversion, creation/update Notion.
4. `src/sync/SyncTracker.ts`: suivi de l'etat par cle `{projectName}::{relativePath}`.

### Notion

1. `src/notion/NotionClient.ts`: singleton du client `@notionhq/client`.
2. `src/notion/PageCreator.ts`: create/update de pages, gestion des blocs par batch (100 max/appel).

### Conversion

1. `src/converters/MarkdownConverter.ts`
2. `src/converters/TextConverter.ts`
3. `src/converters/JsonConverter.ts`

### Utilitaires

1. `src/utils/hash.ts`: hash SHA256 du contenu.
2. `src/utils/logger.ts`: logs CLI.
3. `src/utils/errors.ts`: classes d'erreur.

## Flux detaille d'une commande `sync`

1. Resolution du token: `NOTION_TOKEN` (`.env`) puis fallback OAuth `data/tokens.json`.
2. Chargement des projets depuis la config.
3. Pour chaque projet:
   - charger etat existant
   - scanner les fichiers
   - pour chaque fichier:
     - lire + hasher
     - comparer au hash du dernier sync
     - convertir en blocs Notion
     - creer ou mettre a jour la page
     - ecrire le nouvel etat
4. Sauvegarde de l'etat (hors `--dry-run`).
5. Si `--bidirectional` (ou `syncDirection: "bidirectional"`), application des changements Notion vers les fichiers `.md` locaux.

## Options d'execution importantes

1. `--dry-run`: simulation sans ecriture Notion ni etat local.
2. `--force`: force la mise a jour Notion meme si le hash est identique.
3. `--watch`: surveille les changements locaux et relance la sync automatiquement.
4. `--bidirectional`: active la synchro descendante Notion -> local.
5. `--no-archive`: desactive l'archivage des pages Notion orphelines (fichiers supprimes localement).
6. `--with-comments`: en mode bidirectionnel, rapatrie les commentaires Notion vers les fichiers Markdown locaux.

## Decisions techniques

1. Delta base sur hash de contenu: simple et robuste.
2. Update de page par remplacement complet du contenu: implementation claire, mais couteuse pour grosses pages.
3. Batchs de 100 blocs + pause 350 ms: respect des limites Notion et reduction des erreurs de rate-limit.
4. Stockage local JSON: facile a auditer et versionner (sauf secrets).

1. Stratégie update = remplacement complet des blocs (pas de diff bloc-a-bloc).
2. Pas de suppression dans Notion des pages devenues orphelines (fichiers locaux supprimés).
