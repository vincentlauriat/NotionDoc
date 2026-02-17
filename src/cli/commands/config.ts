import { Command } from 'commander';
import * as readline from 'readline';
import { ConfigManager } from '../../config/ConfigManager';
import { logger } from '../../utils/logger';

function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise(resolve => {
    rl.question(question, answer => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

export function registerConfigCommand(program: Command): void {
  const config = program.command('config');
  config.description('Manage project configurations');

  config
    .command('list')
    .description('List all configured projects')
    .action(async () => {
      const manager = new ConfigManager();
      const cfg = await manager.load();

      if (cfg.projects.length === 0) {
        logger.warn('No projects configured. Run `notiondoc config add` to add one.');
        return;
      }

      logger.info(`${cfg.projects.length} project(s) configured:\n`);

      for (const p of cfg.projects) {
        logger.section(p.name);
        logger.dim(`  Source path : ${p.sourcePath}`);
        logger.dim(`  Notion page : ${p.notionParentPageId}`);
        logger.dim(`  Patterns    : ${p.filePatterns.join(', ')}`);
        logger.dim(`  Exclude     : ${(p.exclude ?? []).join(', ') || 'none'}`);
      }
    });

  config
    .command('add')
    .description('Add or update a project configuration')
    .action(async () => {
      console.log('');
      logger.info('Adding a new project (press Enter to accept defaults)\n');

      const name = await prompt('Project name: ');
      if (!name) {
        logger.error('Project name is required.');
        process.exit(1);
      }

      const sourcePath = await prompt('Local path to sync (e.g. /Users/you/projects/bmad): ');
      if (!sourcePath) {
        logger.error('Source path is required.');
        process.exit(1);
      }

      const notionParentPageId = await prompt('Notion parent page ID (from page URL): ');
      if (!notionParentPageId) {
        logger.error('Notion parent page ID is required.');
        process.exit(1);
      }

      const patternsInput = await prompt(
        'File patterns [default: **/*.md,**/*.txt,**/*.json]: '
      );
      const filePatterns = patternsInput
        ? patternsInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['**/*.md', '**/*.txt', '**/*.json'];

      const excludeInput = await prompt(
        'Exclude patterns [default: node_modules/**,dist/**,.git/**]: '
      );
      const exclude = excludeInput
        ? excludeInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['node_modules/**', 'dist/**', '.git/**'];

      const manager = new ConfigManager();
      await manager.addProject({ name, sourcePath, notionParentPageId, filePatterns, exclude });

      logger.success(`Project "${name}" saved successfully.`);
      logger.dim(`Run \`notiondoc sync ${name}\` to start syncing.`);
    });

  config
    .command('remove <name>')
    .description('Remove a project configuration')
    .action(async (name: string) => {
      const manager = new ConfigManager();
      const cfg = await manager.load();
      const exists = cfg.projects.some(p => p.name === name);

      if (!exists) {
        logger.error(`Project "${name}" not found.`);
        process.exit(1);
      }

      await manager.removeProject(name);
      logger.success(`Project "${name}" removed.`);
    });
}
