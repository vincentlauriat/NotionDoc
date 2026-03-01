import { Command } from 'commander';
import * as fs from 'fs/promises';
import * as path from 'path';
import { SyncEngine } from '../../sync/SyncEngine';
import { WatchEngine } from '../../sync/WatchEngine';
import { ConfigManager } from '../../config/ConfigManager';
import { ProjectConfig, SyncResult } from '../../config/types';
import { TokenStore } from '../../auth/TokenStore';
import { logger, setJsonMode, setVerboseMode } from '../../utils/logger';
import { isValidNotionId } from '../../utils/validators';
import { getSyncStatePath, getSyncStateBackupPath } from '../../config/paths';

export function registerSyncCommand(program: Command): void {
  program
    .command('sync [project]')
    .description('Synchronize files to Notion. Omit project name to sync all.')
    .option('-d, --dry-run', 'Show what would be synced without making changes')
    .option('-f, --force', 'Force re-sync even for unchanged files')
    .option('-b, --bidirectional', 'Enable syncing Notion changes downstream to local files')
    .option('-w, --watch', 'Watch for local changes and sync automatically')
    .option('--no-archive', 'Disable archiving of Notion pages whose local files have been deleted')
    .option('--with-comments', 'Fetch Notion comments and append them to local Markdown files')
    .option('--report [path]', 'Write a Markdown sync report to the given path (default: sync-report.md)')
    .option('--report-history [dir]', 'Write a timestamped Markdown report in a directory (default: sync-reports/)')
    .option('--json', 'Output results as JSON (silences all logs, useful for CI/CD)')
    .option('-v, --verbose', 'Show API calls, sync decisions and full error stacks')
    .option('--file <path>', 'Sync a single specific file (relative or absolute path)')
    .option('--conflict <mode>', 'Conflict resolution mode: local | notion | interactive (default: local)', 'local')
    .option('--workspace <id>', 'Use a specific workspace (overrides project config and default)')
    .action(async (projectName: string | undefined, options: { dryRun?: boolean; force?: boolean; bidirectional?: boolean; watch?: boolean; archive?: boolean; withComments?: boolean; report?: string | boolean; reportHistory?: string | boolean; json?: boolean; verbose?: boolean; file?: string; conflict?: string; workspace?: string }) => {
      if (options.json) setJsonMode(true);
      if (options.verbose) setVerboseMode(true);

      let accessToken = process.env.NOTION_TOKEN;
      let tokenSource = '.env (NOTION_TOKEN)';
      let resolvedWorkspaceId: string | undefined;

      if (!accessToken) {
        const tokenStore = new TokenStore();

        if (options.workspace) {
          // --workspace flag : charge le token du workspace spécifié
          const stored = await tokenStore.loadWorkspace(options.workspace);
          if (stored?.access_token) {
            accessToken = stored.access_token;
            resolvedWorkspaceId = stored.workspace_id;
            tokenSource = `workspace "${stored.workspace_name}" (${options.workspace})`;
          } else {
            logger.error(`Workspace "${options.workspace}" introuvable. Utilisez \`notiondoc auth list\`.`);
            process.exit(1);
          }
        } else {
          const stored = await tokenStore.load();
          if (stored?.access_token) {
            accessToken = stored.access_token;
            resolvedWorkspaceId = stored.workspace_id;
            tokenSource = `workspace par défaut "${stored.workspace_name}" (OAuth)`;
          }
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

      // Validate Notion page IDs before starting
      for (const project of projectsToSync) {
        if (!isValidNotionId(project.notionParentPageId)) {
          logger.error(
            `ID Notion invalide pour le projet "${project.name}" : "${project.notionParentPageId}". ` +
            `Attendu : UUID (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx) ou 32 caractères hex.`
          );
          process.exit(1);
        }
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
        noArchive: options.archive === false,
        withComments: options.withComments ?? false,
        verbose: options.verbose ?? false,
        targetFile: options.file ? path.resolve(options.file) : undefined,
        conflictMode: (options.conflict as 'local' | 'notion' | 'interactive') ?? 'local',
        workspaceId: resolvedWorkspaceId,
      });

      let totalCreated = 0;
      let totalUpdated = 0;
      let totalSkipped = 0;
      let totalArchived = 0;
      let totalErrors = 0;
      let totalDurationMs = 0;
      const projectResults: { name: string; result: SyncResult }[] = [];

      for (const project of projectsToSync) {
        const bidirectionalEnabled =
          (options.bidirectional ?? false) || project.syncDirection === 'bidirectional';
        const archivingEnabled =
          (options.archive !== false) && project.autoArchiveOrphans !== false;
        const commentsEnabled = options.withComments ?? false;

        logger.section(`Syncing project: ${project.name}`);
        logger.dim(
          `  Effective options: dryRun=${options.dryRun ?? false}, force=${options.force ?? false}, ` +
          `watch=${options.watch ?? false}, bidirectional=${bidirectionalEnabled}, ` +
          `archiveOrphans=${archivingEnabled}, withComments=${commentsEnabled}`
        );
        const result = await engine.syncProject(project);
        projectResults.push({ name: project.name, result });
        totalCreated += result.created;
        totalUpdated += result.updated;
        totalSkipped += result.skipped;
        totalArchived += result.archived;
        totalErrors += result.errors;
        totalDurationMs += result.durationMs || 0;

        console.log('');
        logger.dim(`  Created  : ${result.created}`);
        logger.dim(`  Updated  : ${result.updated}`);
        logger.dim(`  Skipped  : ${result.skipped}`);
        if (result.archived > 0) {
          logger.warn(`  Archived : ${result.archived}`);
        } else {
          logger.dim(`  Archived : ${result.archived}`);
        }
        if (result.durationMs) {
          logger.dim(`  Time     : ${(result.durationMs / 1000).toFixed(2)}s`);
        }
        if (result.errors > 0) {
          logger.error(`  Errors   : ${result.errors}`);
        } else {
          logger.dim(`  Errors   : ${result.errors}`);
        }
      }

      if (projectsToSync.length > 1) {
        logger.section('Total Summary');
        logger.info(`  Created  : ${totalCreated}`);
        logger.info(`  Updated  : ${totalUpdated}`);
        logger.dim(`  Skipped  : ${totalSkipped}`);
        if (totalArchived > 0) {
          logger.warn(`  Archived : ${totalArchived}`);
        }
        logger.info(`  Time     : ${(totalDurationMs / 1000).toFixed(2)}s`);
        if (totalErrors > 0) {
          logger.error(`  Errors   : ${totalErrors}`);
        }
      } else if (totalDurationMs > 0) {
        console.log('');
        logger.info(`Done in ${(totalDurationMs / 1000).toFixed(2)}s`);
      }

      if (options.json) {
        const output = {
          timestamp: new Date().toISOString(),
          mode: options.dryRun ? 'dry-run' : options.bidirectional ? 'bidirectional' : 'push',
          projects: projectResults.map(({ name, result }) => ({ name, ...result })),
          total: {
            created: totalCreated,
            updated: totalUpdated,
            skipped: totalSkipped,
            archived: totalArchived,
            errors: totalErrors,
            durationMs: totalDurationMs,
          },
        };
        process.stdout.write(JSON.stringify(output, null, 2) + '\n');
      }

      if (options.report !== undefined && options.report !== false) {
        const reportPath = typeof options.report === 'string'
          ? path.resolve(options.report)
          : path.resolve('sync-report.md');
        await writeSyncReport(reportPath, projectResults, {
          dryRun: options.dryRun ?? false,
          bidirectional: options.bidirectional ?? false,
          totalCreated, totalUpdated, totalSkipped, totalArchived, totalErrors, totalDurationMs,
        });
        logger.info(`Report written to ${reportPath}`);
      }

      if (options.reportHistory !== undefined && options.reportHistory !== false) {
        const historyDir = typeof options.reportHistory === 'string'
          ? path.resolve(options.reportHistory)
          : path.resolve('sync-reports');
        const timestamp = new Date().toISOString().replace(/:/g, '-').replace('T', '_').slice(0, 19);
        const historyPath = path.join(historyDir, `sync-report-${timestamp}.md`);
        await writeSyncReport(historyPath, projectResults, {
          dryRun: options.dryRun ?? false,
          bidirectional: options.bidirectional ?? false,
          totalCreated, totalUpdated, totalSkipped, totalArchived, totalErrors, totalDurationMs,
        });
        logger.info(`Historical report written to ${historyPath}`);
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

async function writeSyncReport(
  reportPath: string,
  projectResults: { name: string; result: SyncResult }[],
  totals: {
    dryRun: boolean;
    bidirectional: boolean;
    totalCreated: number;
    totalUpdated: number;
    totalSkipped: number;
    totalArchived: number;
    totalErrors: number;
    totalDurationMs: number;
  }
): Promise<void> {
  const now = new Date().toISOString();
  const mode = totals.dryRun ? 'dry-run' : totals.bidirectional ? 'bidirectional' : 'push';

  const rows = projectResults.map(({ name, result }) => {
    const dur = result.durationMs ? `${(result.durationMs / 1000).toFixed(2)}s` : '-';
    return `| ${name} | ${result.created} | ${result.updated} | ${result.skipped} | ${result.archived} | ${result.errors} | ${dur} |`;
  });

  const totalDur = totals.totalDurationMs > 0 ? `${(totals.totalDurationMs / 1000).toFixed(2)}s` : '-';

  const lines = [
    `# NotionDoc Sync Report`,
    ``,
    `**Date**: ${now}`,
    `**Mode**: ${mode}`,
    ``,
    `## Projects`,
    ``,
    `| Project | Created | Updated | Skipped | Archived | Errors | Duration |`,
    `|---------|---------|---------|---------|----------|--------|----------|`,
    ...rows,
    ``,
    `## Summary`,
    ``,
    `| Metric | Value |`,
    `|--------|-------|`,
    `| Created | ${totals.totalCreated} |`,
    `| Updated | ${totals.totalUpdated} |`,
    `| Skipped | ${totals.totalSkipped} |`,
    `| Archived | ${totals.totalArchived} |`,
    `| Errors | ${totals.totalErrors} |`,
    `| Duration | ${totalDur} |`,
    ``,
  ];

  await fs.mkdir(path.dirname(reportPath), { recursive: true });
  await fs.writeFile(reportPath, lines.join('\n'), 'utf-8');
}
