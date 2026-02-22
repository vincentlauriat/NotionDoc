# NotionDoc Architecture

## High-level flow

1. CLI command is parsed (`src/cli`).
2. Project config is loaded from `.notiondoc.json` (local) or `~/.config/notiondoc/config.json` (global).
3. File renames/moves are detected before the main loop.
4. Files are scanned with glob patterns.
5. For each file: read, hash, decide push/pull/skip.
6. Pages are created/updated in Notion (push).
7. Sync state is persisted to `~/.config/notiondoc/sync-state.json`.
8. (Optional) Notion pages without a local counterpart are pulled (bidirectional mode).

## Main components

### CLI

- `src/cli/commands/sync.ts`: `sync` command (push local → Notion).
- `src/cli/commands/export.ts`: `export` command (pull Notion → local only, no push).
- `src/cli/commands/open.ts`: `open` command (open a file's Notion page in the browser).
- `src/cli/commands/status.ts`: sync state summary.
- `src/cli/commands/auth.ts`: Notion OAuth authentication.
- `src/cli/commands/config.ts`: config management (add, list, set, check).

### Sync

- `src/sync/SyncEngine.ts`: project sync orchestration (push/pull/skip/conflict loop).
- `src/sync/FileScanner.ts`: file resolution using `filePatterns`, `exclude`, `.notiondocignore`.
- `src/sync/FileProcessor.ts`: read, hash, convert, Notion create/update.
- `src/sync/SyncTracker.ts`: state tracking by composite key `{projectName}::{relativePath}`.
- `src/sync/RenameDetector.ts`: detects renames/moves to preserve Notion page history.
- `src/sync/WatchEngine.ts`: filesystem watcher for `--watch` mode.

### Notion

- `src/notion/NotionClient.ts`: `@notionhq/client` wrapper with token cache, retry/backoff, `getChildPages`.
- `src/notion/PageCreator.ts`: page create/update, block batching (100 max per call).
- `src/notion/CommentReader.ts`: fetches page-level and inline (block-level) Notion comments.
- `src/notion/UserCache.ts`: persistent Notion user name cache (24h TTL, `~/.config/notiondoc/users-cache.json`).

### Converters

- `src/converters/MarkdownConverter.ts`: Markdown → Notion blocks.
- `src/converters/TextConverter.ts`: plain text → Notion blocks.
- `src/converters/JsonConverter.ts`: JSON → Notion tables.
- `src/converters/CommentConverter.ts`: inserts Notion comments into local Markdown files.
- `src/converters/TocGenerator.ts`: table of contents generation.
- `src/converters/ColumnConverter.ts`, `CsvConverter.ts`, `ExcelConverter.ts`, `PdfConverter.ts`, `MentionConverter.ts`: additional format support.

## Sync behavior

- New file → create page.
- Content hash changed → update page.
- Same hash → skip (optionally fetch comments if `--with-comments`).
- `--force` → update even if unchanged.
- `--dry-run` → simulate without writing to Notion or state.
- `--watch` → keep monitoring local changes and auto-sync.
- `--bidirectional` (or `syncDirection: "bidirectional"`) → apply Notion edits back to local markdown, pull new Notion pages.
- `--no-archive` → disable archiving of orphan Notion pages for locally deleted files.
- `--with-comments` → fetch page-level and inline Notion comments and insert them into local Markdown files.
- `--report [path]` → write a Markdown sync report after each run.
- `--json` → output structured JSON, silence all logs (CI/CD).

The `notiondoc export` command is an alias for `sync --bidirectional --pull-only`: it pulls Notion content to local without ever pushing local files.

## Technical decisions

1. **Content hash delta**: simple, robust, filesystem-independent.
2. **Full block replacement on update**: straightforward but costly for large pages (no block-level diff yet).
3. **100-block batches + 350ms delay**: respects Notion rate limits.
4. **Local JSON state storage**: easy to audit and version-control (excluding secrets).
5. **Persistent user cache**: reduces repeated `users.retrieve` API calls across syncs.
6. **Rename detection by content similarity**: compares hashes of orphan candidates and new files to avoid recreating pages and losing Notion history.
