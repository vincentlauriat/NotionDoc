import { Command } from 'commander';
import { SyncEngine } from '../../sync/SyncEngine';
import { ConfigManager } from '../../config/ConfigManager';
import { ProjectConfig } from '../../config/types';
import { TokenStore } from '../../auth/TokenStore';
import { logger } from '../../utils/logger';

export function registerExportCommand(program: Command): void {
  program
    .command('export [project]')
    .description('Pull all Notion content to local files without pushing local changes.')
    .option('-d, --dry-run', 'Show what would be pulled without writing files')
    .option('--with-comments', 'Fetch Notion comments and append them to local Markdown files')
    .action(async (projectName: string | undefined, options: { dryRun?: boolean; withComments?: boolean }) => {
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
        logger.warn('Dry-run mode: no files will be written.');
      }

      logger.warn('Export mode: pulling Notion → local only (no local files will be pushed).');

      const engine = new SyncEngine(accessToken, {
        dryRun: options.dryRun ?? false,
        force: false,
        bidirectional: true,
        pullOnly: true,
        withComments: options.withComments ?? false,
      });

      let totalCreated = 0;
      let totalUpdated = 0;
      let totalSkipped = 0;
      let totalErrors = 0;
      let totalDurationMs = 0;

      for (const project of projectsToSync) {
        logger.section(`Exporting project: ${project.name}`);
        const result = await engine.syncProject(project);
        totalCreated += result.created;
        totalUpdated += result.updated;
        totalSkipped += result.skipped;
        totalErrors += result.errors;
        totalDurationMs += result.durationMs || 0;

        console.log('');
        logger.dim(`  Pulled (new) : ${result.created}`);
        logger.dim(`  Pulled (upd) : ${result.updated}`);
        logger.dim(`  Skipped      : ${result.skipped}`);
        if (result.durationMs) {
          logger.dim(`  Time         : ${(result.durationMs / 1000).toFixed(2)}s`);
        }
        if (result.errors > 0) {
          logger.error(`  Errors       : ${result.errors}`);
        }
      }

      if (projectsToSync.length > 1) {
        logger.section('Total Summary');
        logger.info(`  Pulled (new) : ${totalCreated}`);
        logger.info(`  Pulled (upd) : ${totalUpdated}`);
        logger.dim(`  Skipped      : ${totalSkipped}`);
        logger.info(`  Time         : ${(totalDurationMs / 1000).toFixed(2)}s`);
        if (totalErrors > 0) {
          logger.error(`  Errors       : ${totalErrors}`);
        }
      } else if (totalDurationMs > 0) {
        console.log('');
        logger.info(`Done in ${(totalDurationMs / 1000).toFixed(2)}s`);
      }

      if (totalErrors > 0) {
        process.exit(1);
      }
    });
}
