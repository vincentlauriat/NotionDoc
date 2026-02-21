import { Command } from 'commander';
import { SyncEngine } from '../../sync/SyncEngine';
import { WatchEngine } from '../../sync/WatchEngine';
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
    .option('-b, --bidirectional', 'Enable syncing Notion changes downstream to local files')
    .option('-w, --watch', 'Watch for local changes and sync automatically')
    .action(async (projectName: string | undefined, options: { dryRun?: boolean; force?: boolean; bidirectional?: boolean; watch?: boolean }) => {
      let accessToken = process.env.NOTION_TOKEN;
      let tokenSource = '.env (NOTION_TOKEN)';

      if (!accessToken) {
        const tokenStore = new TokenStore();
        const stored = await tokenStore.load();
        if (stored?.access_token) {
          accessToken = stored.access_token;
          tokenSource = '~/.config/notiondoc/tokens.json (OAuth)';
        }
      }

      if (!accessToken) {
        logger.error('No token found. Set NOTION_TOKEN in .env or run `notiondoc auth login`.');
        process.exit(1);
      }

      const configManager = new ConfigManager();
      const { projects: allProjects, source } = await configManager.resolveEffectiveProjects(process.cwd());

      logger.dim(`Using token source: ${tokenSource}`);
      logger.dim(`Config source: ${source === 'local' ? '.notiondoc.json (local)' : '~/.config/notiondoc/config.json (global)'}`);

      let projectsToSync: ProjectConfig[];

      if (projectName) {
        const found = allProjects.find(p => p.name === projectName);
        if (!found) {
          logger.error(`Project "${projectName}" not found.`);
          if (source === 'local') logger.dim('Config locale active (.notiondoc.json).');
          else logger.dim('Run `notiondoc config list` to see available projects.');
          process.exit(1);
        }
        projectsToSync = [found];
      } else {
        projectsToSync = allProjects;
      }

      if (projectsToSync.length === 0) {
        logger.warn('No projects configured. Run `notiondoc config add` first.');
        process.exit(0);
      }

      if (options.dryRun) {
        logger.warn('Dry-run mode: no changes will be made to Notion.');
      }

      if (options.force) {
        logger.warn('Force mode: Notion pages will be overwritten by local files, even if they have been modified on Notion.');
      }

      const engine = new SyncEngine(accessToken, {
        dryRun: options.dryRun ?? false,
        force: options.force ?? false,
        bidirectional: options.bidirectional ?? false,
      });

      let totalCreated = 0;
      let totalUpdated = 0;
      let totalSkipped = 0;
      let totalErrors = 0;
      let totalDurationMs = 0;

      for (const project of projectsToSync) {
        logger.section(`Syncing project: ${project.name}`);
        const result = await engine.syncProject(project);
        totalCreated += result.created;
        totalUpdated += result.updated;
        totalSkipped += result.skipped;
        totalErrors += result.errors;
        totalDurationMs += result.durationMs || 0;

        console.log('');
        logger.dim(`  Created : ${result.created}`);
        logger.dim(`  Updated : ${result.updated}`);
        logger.dim(`  Skipped : ${result.skipped}`);
        if (result.durationMs) {
          logger.dim(`  Time    : ${(result.durationMs / 1000).toFixed(2)}s`);
        }
        if (result.errors > 0) {
          logger.error(`  Errors  : ${result.errors}`);
        } else {
          logger.dim(`  Errors  : ${result.errors}`);
        }
      }

      if (projectsToSync.length > 1) {
        logger.section('Total Summary');
        logger.info(`  Created : ${totalCreated}`);
        logger.info(`  Updated : ${totalUpdated}`);
        logger.dim(`  Skipped : ${totalSkipped}`);
        logger.info(`  Time    : ${(totalDurationMs / 1000).toFixed(2)}s`);
        if (totalErrors > 0) {
          logger.error(`  Errors  : ${totalErrors}`);
        }
      } else if (totalDurationMs > 0) {
        console.log('');
        logger.info(`Done in ${(totalDurationMs / 1000).toFixed(2)}s`);
      }

      if (options.watch) {
        if (options.dryRun) {
          logger.error('Watch mode is not compatible with dry-run.');
          process.exit(1);
        }

        const watchEngine = new WatchEngine(engine);
        for (const project of projectsToSync) {
          await watchEngine.watchProject(project);
        }

        // Graceful shutdown
        process.on('SIGINT', () => {
          console.log('\n');
          logger.info('Stopping watchers...');
          watchEngine.stop();
          process.exit(0);
        });

        // Keep process alive indefinitely
        return new Promise(() => { });
      }

      if (totalErrors > 0) {
        process.exit(1);
      }
    });
}
