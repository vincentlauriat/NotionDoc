import * as fs from 'fs/promises';
import * as path from 'path';
import { Command } from 'commander';
import { TokenStore } from '../../auth/TokenStore';
import { logger } from '../../utils/logger';
import { getPage } from '../../notion/NotionClient';
import { FileProcessor } from '../../sync/FileProcessor';
import { SyncTracker } from '../../sync/SyncTracker';

export function registerPullCommand(program: Command): void {
  program
    .command('pull <pageId>')
    .description('Download a single Notion page and save it as a local Markdown file.')
    .option('-o, --output <path>', 'Output file path (default: <title>.md in current directory)')
    .action(async (pageId: string, options: { output?: string }) => {
      let accessToken = process.env.NOTION_TOKEN;

      if (!accessToken) {
        const tokenStore = new TokenStore();
        const stored = await tokenStore.load();
        if (stored?.access_token) {
          accessToken = stored.access_token;
        }
      }

      if (!accessToken) {
        logger.error('No token found. Set NOTION_TOKEN in .env or run `notiondoc auth login`.');
        process.exit(1);
      }

      logger.info(`Pulling page: ${pageId}`);

      try {
        // 1. Récupérer les métadonnées de la page
        const pageInfo = await getPage(accessToken, pageId);
        let title = pageId;
        if ('properties' in pageInfo) {
          const titleProp = Object.values(pageInfo.properties).find(
            (p: any) => p.type === 'title'
          ) as any;
          if (titleProp?.title?.[0]?.plain_text) {
            title = titleProp.title[0].plain_text;
          }
        }

        // 2. Convertir en Markdown
        const processor = new FileProcessor(accessToken);
        const markdown = await processor.convertNotionToMarkdown(pageId);

        // 3. Déterminer le chemin de sortie
        const safeTitle = title.replace(/[^a-zA-Z0-9\u00C0-\u024F\s_-]/g, '').trim().replace(/\s+/g, '-');
        const outputPath = options.output
          ? path.resolve(options.output)
          : path.join(process.cwd(), `${safeTitle}.md`);

        await fs.mkdir(path.dirname(outputPath), { recursive: true });
        await fs.writeFile(outputPath, markdown, 'utf-8');
        logger.success(`  Saved to: ${outputPath}`);

        // 4. Mettre à jour le sync-state si un projet local correspond à cette page
        const tracker = new SyncTracker();
        await tracker.load();
        const allStates = Object.values(tracker.getAllStates());
        const existing = allStates.find(s => s.notionPageId === pageId);
        if (existing) {
          tracker.setState(existing.projectName, existing.relativePath, {
            ...existing,
            lastSyncedAt: new Date().toISOString(),
          });
          await tracker.persist();
          logger.dim(`  Sync state updated for project "${existing.projectName}".`);
        }

        logger.info(`Done. "${title}" saved to ${outputPath}`);
      } catch (err: any) {
        logger.error(`  Failed to pull page: ${err.message}`);
        process.exit(1);
      }
    });
}
