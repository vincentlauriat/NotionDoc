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

## Configuration sources

NotionDoc supports 2 configuration modes:

1. **Local** (highest priority): `.notiondoc.json` in current directory
2. **Global**: `~/.config/notiondoc/config.json`

If a local `.notiondoc.json` exists, it is used first.

## `~/.config/notiondoc/config.json` format (global)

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
2. Otherwise use OAuth token from `~/.config/notiondoc/tokens.json` if present.

`notiondoc config add` suggests these exclude patterns by default:

1. `node_modules/**`
2. `dist/**`
3. `.git/**`

### Optional project properties

- `syncDirection`: `'push'` (default) or `'bidirectional'`. Defines if `notiondoc` should download Notion changes to overwrite local `.md` files.
- `autoArchiveOrphans` (optional, default: `true`): archives orphan Notion pages when local files are deleted.
- `enableToc` (optional, default: `false`): inserts a table of contents at the top of generated pages.
- `tocMinHeadings` (optional, default: `3`): minimum heading count before generating a TOC.
- `templateFile` (optional): path to a JSON templates file, relative to `sourcePath`.
- `defaultTemplate` (optional): template name applied by default during push.

If `exclude` is not defined for a project, scanner defaults are:

1. `node_modules/**`
2. `_bmad/**`
3. `dist/**`
4. `.git/**`

## `.notiondoc.json` format (local)

```json
{
  "name": "notiondoc-local",
  "notionParentPageId": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "filePatterns": ["**/*.md", "**/*.txt", "**/*.json"],
  "exclude": ["node_modules/**", "dist/**", ".git/**", "_bmad/**"]
}
```

## Edit configuration via CLI

The `notiondoc config set` command lets you update a configuration field without manually editing JSON files.

```bash
# Syntax
notiondoc config set <project> <key> <value>

# Use "local" to modify the .notiondoc.json in the current directory
notiondoc config set local <key> <value>
```

### Available keys

| Key | Type | Description |
| --- | --- | --- |
| `notionParentPageId` | string | Notion parent page URL or ID (auto-extracted from full URL) |
| `sourcePath` | string | Local folder to scan (global config only) |
| `filePatterns` | list | Included glob patterns, comma-separated |
| `exclude` | list | Excluded glob patterns, comma-separated |
| `syncDirection` | enum | `push` or `bidirectional` |
| `autoArchiveOrphans` | boolean | `true` or `false` |
| `enableToc` | boolean | `true` or `false` |
| `tocMinHeadings` | integer | Minimum heading count before generating a TOC |
| `templateFile` | string | Relative path to the JSON templates file |
| `defaultTemplate` | string | Template name applied by default on push |

### Examples

```bash
# Local config (.notiondoc.json)
notiondoc config set local enableToc true
notiondoc config set local filePatterns "**/*.md,**/*.txt"
notiondoc config set local notionParentPageId https://notion.so/My-Page-abc123
notiondoc config set local syncDirection bidirectional
notiondoc config set local exclude "node_modules/**,dist/**,.git/**"
notiondoc config set local tocMinHeadings 2

# Global project
notiondoc config set my-project sourcePath /new/path
notiondoc config set my-project defaultTemplate report
notiondoc config set my-project autoArchiveOrphans false
```

> Lists (`filePatterns`, `exclude`) are passed as comma-separated values without spaces.
> For `notionParentPageId`, the ID is automatically extracted from a full Notion URL.

## `~/.config/notiondoc/sync-state.json` format

Current format uses two sections:

- `files`: file sync states
- `folders`: cached folder Notion page IDs

File state key format:

`<projectName>::<relativePath>`
