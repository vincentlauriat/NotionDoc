# Troubleshooting

## 1) `NOTION_TOKEN not found` / no token available

Fix:

1. Set `NOTION_TOKEN` in `.env`, or
2. Run `notiondoc auth login`, then
3. Check with `notiondoc auth status`.
4. Verify OAuth token presence in `~/.config/notiondoc/tokens.json`.

## 2) `Project "<name>" not found`

Fix:

1. Run `notiondoc config list`.
2. Add/update project with `notiondoc config add`.
3. If using local setup, verify `.notiondoc.json` in current directory.

## 3) OAuth timeout

Fix:

1. Verify `NOTION_REDIRECT_URI` matches Notion integration settings exactly.
2. Verify `OAUTH_PORT` (default `3333`) is available.
3. Ensure browser can reach `http://localhost:3333/oauth/callback`.

## 4) Unauthorized token errors

Fix:

1. Regenerate internal token or reconnect via `notiondoc auth login`.
2. Re-run `notiondoc auth status`.

## 5) Sync runs but no pages are created

Fix:

1. Validate `filePatterns` and `exclude` in `.notiondoc.json` (local) or `~/.config/notiondoc/config.json` (global).
2. Run `notiondoc sync --dry-run` to inspect matched files.
3. Ensure the parent Notion page is shared with the integration.

## 6) `Can't edit page on block with an archived ancestor`

Cause: a parent folder page was archived or deleted in Notion, but its ID is still in the local cache.

Fix:

1. NotionDoc now handles this automatically by detecting archived pages and recreating the folder hierarchy.
2. If the problem persists, delete `~/.config/notiondoc/sync-state.json` to force a full re-scan.

## 7) Bidirectional mode does not apply Notion edits back to local files

Fix:

1. Run sync with `--bidirectional`.
2. Or set `syncDirection: "bidirectional"` in project config.
3. Re-run `notiondoc sync --dry-run` and then `notiondoc sync`.

## 8) `notiondoc open` cannot find a Notion page for a file

Cause: the file has not been synced yet, or its project `sourcePath` does not cover the current directory.

Fix:

1. Run `notiondoc sync` first to sync the file.
2. Verify the file matches the project's `filePatterns`.
3. Make sure you are running the command from a directory covered by a configured project.

## 9) Notion comments do not appear in the local Markdown file

Cause:

- `--with-comments` was not passed to the `sync` command.
- The integration token lacks permission to read comments.

Fix:

1. Run `notiondoc sync --with-comments`.
2. Verify the Notion integration has comment read permissions on the page.
3. Inline comments require the page to be shared with the integration with full access.

## 10) `--report` file is not generated

Fix:

1. Use `notiondoc sync --report` (generates `sync-report.md` in the current directory).
2. Or specify a custom path: `notiondoc sync --report ./reports/sync.md`.
3. Verify the target directory exists and is writable.
