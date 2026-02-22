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

## 6) Bidirectional mode does not apply Notion edits back to local files

Fix:

1. Run sync with `--bidirectional`.
2. Or set `syncDirection: "bidirectional"` in project config.
3. Re-run `notiondoc sync --dry-run` and then `notiondoc sync`.
