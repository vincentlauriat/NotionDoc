import { Command } from 'commander';
import { SyncTracker } from '../../sync/SyncTracker';
import { ConfigManager } from '../../config/ConfigManager';
import { logger } from '../../utils/logger';

export function registerStatusCommand(program: Command): void {
  program
    .command('status [project]')
    .description('Show sync status for all or a specific project')
    .action(async (projectName: string | undefined) => {
      const tracker = new SyncTracker();
      await tracker.load();

      const configManager = new ConfigManager();
      const { projects: allProjects } = await configManager.resolveEffectiveProjects(process.cwd());

      const projects = projectName
        ? allProjects.filter(p => p.name === projectName)
        : allProjects;

      if (projects.length === 0) {
        logger.warn('No projects configured. Run `notiondoc config add` first.');
        return;
      }

      for (const project of projects) {
        logger.section(`Project: ${project.name}`);
        logger.dim(`  Source : ${project.sourcePath}`);
        logger.dim(`  Parent : ${project.notionParentPageId}`);

        const states = tracker.getProjectStates(project.name);

        if (states.length === 0) {
          logger.warn('  No files synced yet. Run `notiondoc sync` to start.');
        } else {
          logger.info(`  ${states.length} file(s) synced:`);
          for (const state of states) {
            const date = new Date(state.lastSyncedAt).toLocaleString('fr-FR');
            logger.dim(`    ${state.relativePath}`);
            logger.dim(`      → Page ID : ${state.notionPageId}`);
            logger.dim(`      → Last sync: ${date}`);
          }
        }
      }
    });
}
