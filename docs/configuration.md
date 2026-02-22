# Configuration

## Variables d'environnement

Definir un fichier `.env` a la racine:

```env
NOTION_TOKEN=secret_xxx
NOTION_CLIENT_ID=
NOTION_CLIENT_SECRET=
NOTION_REDIRECT_URI=http://localhost:3333/oauth/callback
OAUTH_PORT=3333
```

Resolution du token pour `sync`:

1. Priorite a `NOTION_TOKEN` si defini.
2. Sinon fallback vers `~/.config/notiondoc/tokens.json` (token OAuth stocke via `auth login`).

## Sources de configuration

NotionDoc supporte 2 modes de configuration:

1. **Locale** (prioritaire): `.notiondoc.json` dans le dossier courant
2. **Globale**: `~/.config/notiondoc/config.json`

Si un fichier local `.notiondoc.json` est present, il est utilise en priorite.

## Structure de `~/.config/notiondoc/config.json` (globale)

```json
{
  "version": "1",
  "projects": [
    {
      "name": "BMAD",
      "sourcePath": "/Users/vincent/Documents/GitHub/NotionDoc",
      "notionParentPageId": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      "filePatterns": ["**/*.md", "**/*.txt", "**/*.json"],
      "exclude": ["node_modules/**", "dist/**", ".git/**"]
    }
  ]
}
```

## Description des champs projet

1. `name`: identifiant logique du projet dans les commandes CLI.
2. `sourcePath`: dossier local scanne.
3. `notionParentPageId`: page parent Notion qui recevra les pages generees.
4. `filePatterns`: patterns glob inclus.
5. `exclude`: patterns glob exclus.
   - Valeur proposee par `notiondoc config add`:
     `node_modules/**`, `dist/**`, `.git/**`.
   - Si ce champ est omis, le scanner utilise:
     `node_modules/**`, `_bmad/**`, `dist/**`, `.git/**`.
6. `syncDirection` (optionnel) : `'push'` (defaut) ou `'bidirectional'`. Indique si `notiondoc` peut rapatrier les modifications Notion vers les fichiers locaux `.md`.
7. `autoArchiveOrphans` (optionnel, defaut: `true`) : archive automatiquement dans Notion les pages dont le fichier local a ete supprime.
8. `enableToc` (optionnel, defaut: `false`) : insere une table des matieres en tete de page.
9. `tocMinHeadings` (optionnel, defaut: `3`) : nombre minimal de titres avant de generer une TOC.
10. `templateFile` (optionnel) : chemin vers un fichier JSON de templates, relatif a `sourcePath`.
11. `defaultTemplate` (optionnel) : nom du template applique par defaut lors des pushes.

## Structure de `.notiondoc.json` (locale)

Exemple:

```json
{
  "name": "notiondoc-local",
  "notionParentPageId": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "filePatterns": ["**/*.md", "**/*.txt", "**/*.json"],
  "exclude": ["node_modules/**", "dist/**", ".git/**", "_bmad/**"]
}
```

## Conseils de patterns

1. Projet documentation:
   - `filePatterns`: `["**/*.md"]`
   - `exclude`: `["node_modules/**", "dist/**", ".git/**"]`
2. Projet mixte:
   - `filePatterns`: `["**/*.md", "**/*.txt", "**/*.json"]`
   - `exclude`: ajouter `["coverage/**", "build/**", ".next/**"]` selon contexte.

## Structure de `~/.config/notiondoc/sync-state.json`

Le format actuel contient deux sections:

- `files`: etat des fichiers
- `folders`: cache des pages Notion de dossiers

Exemple:

```json
{
  "files": {
    "BMAD::README.md": {
      "notionPageId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      "contentHash": "sha256hex...",
      "lastSyncedAt": "2026-02-17T21:00:00.000Z",
      "relativePath": "README.md",
      "projectName": "BMAD"
    }
  }
  ,
  "folders": {
    "BMAD::docs": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
  }
}
```

## Modifier la configuration via CLI

La commande `notiondoc config set` permet de modifier un champ de configuration sans editer manuellement les fichiers JSON.

```bash
# Syntaxe
notiondoc config set <projet> <cle> <valeur>

# Utiliser "local" pour modifier le .notiondoc.json du repertoire courant
notiondoc config set local <cle> <valeur>
```

### Cles disponibles

| Cle | Type | Description |
| --- | --- | --- |
| `notionParentPageId` | string | URL ou ID de la page parent Notion (extraction auto depuis URL) |
| `sourcePath` | string | Dossier local a scanner (config globale uniquement) |
| `filePatterns` | liste | Patterns glob inclus, separes par des virgules |
| `exclude` | liste | Patterns glob exclus, separes par des virgules |
| `syncDirection` | enum | `push` ou `bidirectional` |
| `autoArchiveOrphans` | boolean | `true` ou `false` |
| `enableToc` | boolean | `true` ou `false` |
| `tocMinHeadings` | entier | Nombre minimal de titres pour generer la TOC |
| `templateFile` | string | Chemin relatif vers le fichier JSON de templates |
| `defaultTemplate` | string | Nom du template applique par defaut |

### Exemples

```bash
# Config locale (.notiondoc.json)
notiondoc config set local enableToc true
notiondoc config set local filePatterns "**/*.md,**/*.txt"
notiondoc config set local notionParentPageId https://notion.so/Ma-Page-abc123
notiondoc config set local syncDirection bidirectional
notiondoc config set local exclude "node_modules/**,dist/**,.git/**"
notiondoc config set local tocMinHeadings 2

# Projet global
notiondoc config set mon-projet sourcePath /nouveau/chemin
notiondoc config set mon-projet defaultTemplate rapport
notiondoc config set mon-projet autoArchiveOrphans false
```

> Les listes (`filePatterns`, `exclude`) sont passees separees par des virgules sans espace.
> Pour `notionParentPageId`, l'ID est extrait automatiquement depuis une URL Notion complete.

## Bonnes pratiques

1. Ne pas versionner `.env`, `.notiondoc.json`, ni les fichiers sous `~/.config/notiondoc/`.
2. Donner des noms de projets stables pour eviter de perdre la correspondance avec l'etat existant.
3. Utiliser `notiondoc config check` avant un premier sync sur un nouvel environnement.
4. Preferer `notiondoc config set` a l'edition manuelle des fichiers JSON pour eviter les erreurs de syntaxe.
