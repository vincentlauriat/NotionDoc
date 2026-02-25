import { Command } from 'commander';
import { SyncEngine } from '../../sync/SyncEngine';
import { ConfigManager } from '../../config/ConfigManager';
import { ProjectConfig } from '../../config/types';
import { TokenStore } from '../../auth/TokenStore';
import { logger } from '../../utils/logger';

export function registerDiffCommand(program: Command): void {
  program
    .command('diff [project]')
    .description('Preview what a sync would do without making any changes.')
    .action(async (projectName: string | undefined) => {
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

      const configManager = new ConfigManager();
      const { projects: allProjects, source } = await configManager.resolveEffectiveProjects(process.cwd());

      let projectsToCheck: ProjectConfig[];

      if (projectName) {
        const found = allProjects.find(p => p.name === projectName);
        if (!found) {
          logger.error(`Project "${projectName}" not found.`);
          if (source === 'local') logger.dim('Config locale active (.notiondoc.json).');
          else logger.dim('Run `notiondoc config list` to see available projects.');
          process.exit(1);
        }
        projectsToCheck = [found];
      } else {
        projectsToCheck = allProjects;
      }

      if (projectsToCheck.length === 0) {
        logger.warn('No projects configured. Run `notiondoc config add` first.');
        process.exit(0);
      }

      logger.info('Diff mode: showing planned sync actions (no changes will be made).');
      logger.dim('Legend: [PUSH-CREATE] new page • [PUSH-UPDATE] update • [PULL] pull from Notion • [SKIP] no change • [ARCHIVE] archive\n');

      const engine = new SyncEngine(accessToken, {
        dryRun: true,
        force: false,
        bidirectional: false,
      });

      for (const project of projectsToCheck) {
        logger.section(`Project: ${project.name}`);
        const result = await engine.syncProject(project);

        console.log('');
        const total = result.created + result.updated + result.skipped + result.archived;
        logger.dim(`  ${result.created} to create, ${result.updated} to update, ${result.archived} to archive, ${result.skipped} unchanged  (${total} total)`);
      }
    });
}
