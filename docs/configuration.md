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
2. Sinon fallback vers `data/tokens.json` (token OAuth stocke via `auth login`).

## Structure de `data/config.json`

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
6. `syncDirection` (optionnel) : `'push'` (défaut) ou `'bidirectional'`. Indique si `notiondoc` doit écraser les fichiers locaux `.md` avec le contenu modifié depuis Notion.

## Conseils de patterns

1. Projet documentation:
   - `filePatterns`: `["**/*.md"]`
   - `exclude`: `["node_modules/**", "dist/**", ".git/**"]`
2. Projet mixte:
   - `filePatterns`: `["**/*.md", "**/*.txt", "**/*.json"]`
   - `exclude`: ajouter `["coverage/**", "build/**", ".next/**"]` selon contexte.

## Structure de `data/sync-state.json`

Chaque entree utilise la cle:

`<projectName>::<relativePath>`

Exemple:

```json
{
  "BMAD::README.md": {
    "notionPageId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "contentHash": "sha256hex...",
    "lastSyncedAt": "2026-02-17T21:00:00.000Z",
    "relativePath": "README.md",
    "projectName": "BMAD"
  }
}
```

## Bonnes pratiques

1. Versionner `data/sync-state.json` seulement si vous souhaitez tracer l'etat entre machines.
2. Ne jamais versionner `.env`, `data/config.json`, `data/tokens.json`.
3. Donner des noms de projets stables pour eviter de perdre la correspondance avec l'etat existant.
