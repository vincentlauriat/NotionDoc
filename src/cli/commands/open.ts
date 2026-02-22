import { Command } from 'commander';
import * as path from 'path';
import { SyncTracker } from '../../sync/SyncTracker';
import { ConfigManager } from '../../config/ConfigManager';
import { logger } from '../../utils/logger';

export function registerOpenCommand(program: Command): void {
  program
    .command('open <file>')
    .description('Open the Notion page corresponding to a local file in the browser.')
    .action(async (filePath: string) => {
      const configManager = new ConfigManager();
      const { projects } = await configManager.resolveEffectiveProjects(process.cwd());

      if (projects.length === 0) {
        logger.error('No projects configured. Run `notiondoc config add` first.');
        process.exit(1);
      }

      const tracker = new SyncTracker();
      await tracker.load();

      // Résoudre le chemin absolu du fichier demandé
      const absoluteTarget = path.resolve(filePath);

      let foundPageId: string | undefined;

      for (const project of projects) {
        const sourcePath = path.resolve(project.sourcePath);
        if (!absoluteTarget.startsWith(sourcePath)) continue;

        const relativePath = path.relative(sourcePath, absoluteTarget).replace(/\\/g, '/');
        const state = tracker.getState(project.name, relativePath);
        if (state) {
          foundPageId = state.notionPageId;
          break;
        }
      }

      if (!foundPageId) {
        logger.error(`No Notion page found for "${filePath}". Has this file been synced yet?`);
        process.exit(1);
      }

      // Formater l'URL Notion (sans tirets dans l'ID)
      const cleanId = foundPageId.replace(/-/g, '');
      const url = `https://notion.so/${cleanId}`;

      logger.info(`Opening ${url}`);

      // Utiliser le module open (déjà dans les dépendances)
      const { default: open } = await import('open');
      await open(url);
    });
}
