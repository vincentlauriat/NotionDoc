import { Command } from 'commander';
import { SyncEngine } from '../../sync/SyncEngine';
import { ConfigManager } from '../../config/ConfigManager';
import { ProjectConfig } from '../../config/types';
import { TokenStore } from '../../auth/TokenStore';
import { logger } from '../../utils/logger';

export function registerSyncCommand(program: Command): void {
  program
    .command('sync [project]')
    .description('Synchronize files to Notion. Omit project name to sync all.')
    .option('-d, --dry-run', 'Show what would be synced without making changes')
    .option('-f, --force', 'Force re-sync even for unchanged files')
    .action(async (projectName: string | undefined, options: { dryRun?: boolean; force?: boolean }) => {
      let accessToken = process.env.NOTION_TOKEN;
      let tokenSource = '.env (NOTION_TOKEN)';

      if (!accessToken) {
        const tokenStore = new TokenStore();
        const stored = await tokenStore.load();
        if (stored?.access_token) {
          accessToken = stored.access_token;
          tokenSource = 'data/tokens.json (OAuth)';
        }
      }

      if (!accessToken) {
        logger.error('No token found. Set NOTION_TOKEN in .env or run `notiondoc auth login`.');
        process.exit(1);
      }

      const configManager = new ConfigManager();
      const config = await configManager.load();

      let projectsToSync: ProjectConfig[];

      if (projectName) {
        const found = config.projects.find(p => p.name === projectName);
        if (!found) {
          logger.error(`Project "${projectName}" not found.`);
          logger.dim('Run `notiondoc config list` to see available projects.');
          logger.dim('Run `notiondoc config add` to add a new project.');
          process.exit(1);
        }
        projectsToSync = [found];
      } else {
        projectsToSync = config.projects;
      }

      if (projectsToSync.length === 0) {
        logger.warn('No projects configured. Run `notiondoc config add` first.');
        process.exit(0);
      }

      if (options.dryRun) {
        logger.warn('Dry-run mode: no changes will be made to Notion.');
      }
      logger.dim(`Using token source: ${tokenSource}`);

      const engine = new SyncEngine(accessToken, {
        dryRun: options.dryRun ?? false,
        force: options.force ?? false,
      });

      let totalCreated = 0;
      let totalUpdated = 0;
      let totalSkipped = 0;
      let totalErrors = 0;

      for (const project of projectsToSync) {
        logger.section(`Syncing project: ${project.name}`);
        const result = await engine.syncProject(project);
        totalCreated += result.created;
        totalUpdated += result.updated;
        totalSkipped += result.skipped;
        totalErrors += result.errors;

        console.log('');
        logger.dim(`  Created : ${result.created}`);
        logger.dim(`  Updated : ${result.updated}`);
        logger.dim(`  Skipped : ${result.skipped}`);
        if (result.errors > 0) {
          logger.error(`  Errors  : ${result.errors}`);
        } else {
          logger.dim(`  Errors  : ${result.errors}`);
        }
      }

      if (projectsToSync.length > 1) {
        logger.section('Total');
        logger.info(`  Created : ${totalCreated}`);
        logger.info(`  Updated : ${totalUpdated}`);
        logger.dim(`  Skipped : ${totalSkipped}`);
        if (totalErrors > 0) {
          logger.error(`  Errors  : ${totalErrors}`);
        }
      }

      if (totalErrors > 0) {
        process.exit(1);
      }
    });
}
