# NotionDoc

TypeScript CLI to sync local files (`.md`, `.txt`, `.json`) into Notion pages.

## What it does

1. Scans configured local folders with glob patterns.
2. Converts file content into Notion blocks.
3. Creates or updates pages under a Notion parent page.
4. Tracks sync state in `data/sync-state.json` (hash + Notion page ID).

## Quick start

```bash
npm install
npm run build
cp .env.example .env
```

Set either:

```env
NOTION_TOKEN=secret_xxx
```

Or use OAuth:

```bash
notiondoc auth login
```

Then configure a project:

```bash
notiondoc config add
```

Run sync:

```bash
notiondoc sync
```

## CLI commands

```bash
notiondoc auth login
notiondoc auth logout
notiondoc auth status

notiondoc config list
notiondoc config add
notiondoc config remove <name>

notiondoc sync [project] [--dry-run] [--force]
notiondoc status [project]
```

## Token source priority

For `sync`, token resolution is:

1. `NOTION_TOKEN` from `.env`
2. fallback to OAuth token in `data/tokens.json`

## Additional docs

1. `docs/en/architecture.md`
2. `docs/en/configuration.md`
3. `docs/en/troubleshooting.md`
