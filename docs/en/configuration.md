# Configuration

## Environment variables

Create `.env` at project root:

```env
NOTION_TOKEN=
NOTION_CLIENT_ID=
NOTION_CLIENT_SECRET=
NOTION_REDIRECT_URI=http://localhost:3333/oauth/callback
OAUTH_PORT=3333
```

## `data/config.json` format

```json
{
  "version": "1",
  "projects": [
    {
      "name": "BMAD",
      "sourcePath": "/path/to/project",
      "notionParentPageId": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      "filePatterns": ["**/*.md", "**/*.txt", "**/*.json"],
      "exclude": ["node_modules/**", "dist/**", ".git/**"]
    }
  ]
}
```

## Token source resolution

For sync commands:

1. Use `NOTION_TOKEN` from `.env` when available.
2. Otherwise use OAuth token from `data/tokens.json` if present.

`notiondoc config add` suggests these exclude patterns by default:

1. `node_modules/**`
2. `dist/**`
3. `.git/**`

### Optional project properties

- `syncDirection`: `'push'` (default) or `'bidirectional'`. Defines if `notiondoc` should download Notion changes to overwrite local `.md` files.

If `exclude` is not defined for a project, scanner defaults are:

1. `node_modules/**`
2. `_bmad/**`
3. `dist/**`
4. `.git/**`

## `data/sync-state.json` format

Key format:

`<projectName>::<relativePath>`

Value fields:

1. `notionPageId`
2. `contentHash`
3. `lastSyncedAt`
4. `relativePath`
5. `projectName`
