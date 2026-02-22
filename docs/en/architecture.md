# NotionDoc Architecture

## High-level flow

1. CLI command is parsed (`src/cli`).
2. Project config is loaded from `data/config.json`.
3. Files are scanned with glob patterns.
4. Content is converted to Notion blocks.
5. Pages are created/updated in Notion.
6. Sync state is persisted to `data/sync-state.json`.
7. (Optional) In bidirectional mode, Notion updates are synced back to local `.md` files.

## Main components

1. `src/cli`: command wiring and handlers.
2. `src/config`: app/project config management.
3. `src/sync`: scanning, hashing, diffing, orchestration.
4. `src/converters`: Markdown/Text/JSON conversion to blocks.
5. `src/notion`: API client and page create/update operations.
6. `src/auth`: OAuth flow and local token storage.

## Sync behavior

1. New file -> create page.
2. Content hash changed -> update page.
3. Same hash -> skip.
4. `--force` -> update even if unchanged.
5. `--dry-run` -> simulate without writing to Notion/state.
6. `--watch` -> keep monitoring local changes and auto-sync.
7. `--bidirectional` (or `syncDirection: "bidirectional"`) -> apply Notion edits back to local markdown.
8. `--no-archive` -> disable archiving of orphan Notion pages for locally deleted files.
9. `--with-comments` -> in bidirectional mode, append Notion comments to local Markdown files.

## Technical constraints

1. Notion block append uses batches of 100 blocks.
2. Small delay is added between batches to reduce rate-limit issues.
3. Page update currently replaces all existing blocks (no block-level patching).
