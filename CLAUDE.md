# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

C'est un test

## Project Overview

NotionDoc (`notiondoc`) is a TypeScript CLI tool that synchronizes local Markdown/text/JSON files to Notion pages. It bridges technical documentation stored in Git with non-technical stakeholders via Notion.

## Commands

```bash
# Build (compile TypeScript → dist/)
npm run build

# Development (run without compiling)
npm run dev

# Watch mode (auto-recompile on changes)
npm run watch

# Run the compiled CLI
node dist/index.js <command>

# Or after npm link
notiondoc <command>
```

No test suite is currently configured.

## Architecture

### Entry Point & CLI

- `src/index.ts` — bootstraps dotenv (loads `.env` from the app directory, not CWD), then delegates to Commander
- `src/cli/program.ts` — registers all commands via `registerXxxCommand()` helpers
- `src/cli/commands/` — one file per CLI command: `sync`, `auth`, `config`, `export`, `open`, `status`, `pull`, `diff`, `restore`

### Sync Flow

The core sync pipeline connects these classes in sequence:

1. **`SyncEngine`** (`src/sync/SyncEngine.ts`) — orchestrates an entire project sync. Decides push/pull/skip/conflict for each file by comparing local hash vs. `notionLastEditedTime`
2. **`FileScanner`** (`src/sync/FileScanner.ts`) — walks the source directory using `fast-glob`, respects `filePatterns`, `exclude`, and `.notiondocignore`
3. **`SyncTracker`** (`src/sync/SyncTracker.ts`) — persists sync state (file SHA256 hashes ↔ Notion page IDs) to `~/.config/notiondoc/sync-state.json`
4. **`FileProcessor`** (`src/sync/FileProcessor.ts`) — converts a local file into Notion blocks and calls `PageCreator` to create/update Notion pages
5. **`RenameDetector`** (`src/sync/RenameDetector.ts`) — detects file renames/moves to preserve Notion page history
6. **`SyncCheckpoint`** (`src/sync/SyncCheckpoint.ts`) — saves progress to `~/.config/notiondoc/sync-checkpoint.json` so interrupted syncs can resume
7. **`WatchEngine`** (`src/sync/WatchEngine.ts`) — wraps `SyncEngine` to watch the filesystem and trigger incremental syncs in real time

### Notion Layer

- **`NotionClient`** (`src/notion/NotionClient.ts`) — thin wrapper around `@notionhq/client`, caches Client instances per token, handles rate limits
- **`PageCreator`** (`src/notion/PageCreator.ts`) — creates/updates Notion pages; batches blocks in groups of 100 (API limit), with 350ms delay between batches
- **`PageReader`** (`src/notion/PageReader.ts`) — reads Notion page content back to Markdown
- **`CommentReader`** (`src/notion/CommentReader.ts`) — fetches page and inline comments from Notion API
- **`UserCache`** (`src/notion/UserCache.ts`) — caches Notion user info to `~/.config/notiondoc/users-cache.json` (TTL 24h) to resolve comment author names

### Converters

All converters live in `src/converters/`. The main pipeline:
- `MarkdownConverter` — uses `@tryfabric/martian` to convert Markdown AST → Notion blocks
- `NotionToMarkdownConverter` — uses `notion-to-md` for the reverse direction
- `JsonConverter` — converts JSON arrays of objects → Notion table blocks
- `TextConverter`, `CsvConverter`, `ExcelConverter`, `PdfConverter` — format-specific converters
- `TocGenerator` — injects a table of contents block at the top of pages
- `FrontmatterParser` — extracts YAML frontmatter from `.md` files (used for page metadata)
- `TemplateManager` — loads JSON template files and applies `{{placeholder}}` interpolation

### Configuration

Two config scopes are resolved in priority order:
1. **Local** — `.notiondoc.json` in the current working directory (takes precedence)
2. **Global** — `~/.config/notiondoc/config.json`

`ConfigManager` (`src/config/ConfigManager.ts`) handles loading, saving, and migrating config. Key paths are defined in `src/config/paths.ts`:
- `~/.config/notiondoc/config.json` — global project registry
- `~/.config/notiondoc/tokens.json` — OAuth token storage
- `~/.config/notiondoc/sync-state.json` — file ↔ Notion page ID mapping + hashes
- `~/.config/notiondoc/sync-checkpoint.json` — resumable sync progress

### Authentication

Two token sources, resolved in this order by the sync command:
1. `NOTION_TOKEN` environment variable (simple integration token)
2. OAuth token from `~/.config/notiondoc/tokens.json` (via `notiondoc auth login`)

`NotionAuth` + `OAuthServer` implement the OAuth PKCE flow; requires `NOTION_CLIENT_ID` and `NOTION_CLIENT_SECRET` in `.env`.

### Media

`MediaProcessor` (`src/sync/MediaProcessor.ts`) uploads local images to ImgBB (requires `IMGBB_API_KEY` in `.env`) and substitutes the hosted URL into Notion blocks.

## Key Conventions

- The `dist/` directory is the compiled output; always `npm run build` before testing CLI changes
- The `.env` is loaded from the **application directory** (next to `dist/`), not from CWD — this matters when running `notiondoc` from a different directory
- Notion API rate limit: 3 requests/second — `PageCreator` adds 350ms delays between block batches
- Conflict resolution default: local file wins (`conflictMode: 'local'`); overridable via `--conflict notion|interactive`
- `--verbose` flag enables detailed API call logging via `logger.dim()` throughout the codebase


## Workflow Orchestration

### 1. Plan Node Default
- Enter plan mode for ANY non-trivial task (3+ steps or architectural decisions)
- If something goes sideways, STOP and re-plan immediately - don't keep pushing
- Use plan mode for verification steps, not just building
- Write detailed specs upfront to reduce ambiguity

### 2. Subagent Strategy
- Use subagents liberally to keep main context window clean
- Offload research, exploration, and parallel analysis to subagents
- For complex problems, throw more compute at it via subagents
- One tack per subagent for focused execution

### 3. Self-Improvement Loop
After ANY correction from the user: update tasks/lessons.md with the pattern
- Write rules for yourself that prevent the same mistake
- Ruthlessly iterate on these lessons until mistake rate drops
- Review lessons at session start for relevant project

### 4. Verification Before Done
- Never mark a task complete without proving it works
- Diff behavior between main and your changes when relevant
- Ask yourself: "Would a staff engineer approve this?"
- Run tests, check logs, demonstrate correctness

### 5. Demand Elegance (Balanced)
- For non-trivial changes: pause and ask "is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution"
- Skip this for simple, obvious fixes - don't over-engineer
- Challenge your own work before presenting it

### 6. Autonomous Bug Fizing
- When given a bug report: just fix it. Don't ask for hand-holding
- Point at logs, errors, failing tests - then resolve them
- Zero context switching required from the user
- Go fix failing CI tests without being told how

## Task Management
1. **PLan First**: Write plan to tasks/todo.md" with checkable items
2. **Verify Plan**: Check in before starting implementation
3. **Track Progress**: Mark items complete as you go
4. **Explain Changes**: High-level summary at each
5. **Document Results**: Add review section to
6. **Capture Lessons**: Update tasks/lessons. md after corrections

## Core Principles
- **Simplicity First**: Make every change as simple as possible. Impact minimal code.
- **No Laziness**: Find root causes. No temporary fixes. Senior developer standards.
- **Minimat Impact**: Changes should only touch what's necessary. Avoid introducing bugs.