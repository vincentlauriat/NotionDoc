import { Command } from 'commander';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as readline from 'readline';
import { ConfigManager } from '../../config/ConfigManager';
import { LocalProjectConfig } from '../../config/types';
import { LOCAL_CONFIG_FILENAME } from '../../config/paths';
import { logger } from '../../utils/logger';
import { extractNotionId, isValidNotionId } from '../../utils/notion';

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
      const cwd = process.cwd();

      const localProject = await manager.loadLocal(cwd);
      if (localProject) {
        logger.info('Config locale (.notiondoc.json) — active pour ce répertoire :\n');
        logger.section(localProject.name);
        logger.dim(`  Source path : ${localProject.sourcePath}`);
        logger.dim(`  Notion page : ${localProject.notionParentPageId}`);
        logger.dim(`  Patterns    : ${localProject.filePatterns.join(', ')}`);
        logger.dim(`  Exclude     : ${(localProject.exclude ?? []).join(', ') || 'none'}`);
        console.log('');
      }

      const cfg = await manager.load();

      if (cfg.projects.length === 0) {
        if (!localProject) {
          logger.warn('No projects configured. Run `notiondoc config add` to add one.');
        } else {
          logger.dim('No global projects configured.');
        }
        return;
      }

      logger.info(`${cfg.projects.length} global project(s) configured:\n`);

      for (const p of cfg.projects) {
        logger.section(p.name);
        logger.dim(`  Source path : ${p.sourcePath}`);
        logger.dim(`  Notion page : ${p.notionParentPageId}`);
        logger.dim(`  Patterns    : ${p.filePatterns.join(', ')}`);
        logger.dim(`  Exclude     : ${(p.exclude ?? []).join(', ') || 'none'}`);
      }
    });

  config
    .command('init')
    .description('Create a local .notiondoc.json config in the current directory')
    .action(async () => {
      const cwd = process.cwd();
      const localConfigPath = path.join(cwd, LOCAL_CONFIG_FILENAME);

      try {
        await fs.access(localConfigPath);
        logger.error(`${LOCAL_CONFIG_FILENAME} already exists in this directory.`);
        logger.dim(`Edit it directly or delete it and run \`notiondoc config init\` again.`);
        process.exit(1);
      } catch {
        // Fichier absent, on continue
      }

      console.log('');
      logger.info(`Creating ${LOCAL_CONFIG_FILENAME} in ${cwd}\n`);

      const defaultName = path.basename(cwd);
      const nameInput = await prompt(`Project name [default: ${defaultName}]: `);
      const name = nameInput || defaultName;

      const notionInput = await prompt('Notion page URL or ID: ');
      const notionParentPageId = extractNotionId(notionInput);

      if (!notionParentPageId || !isValidNotionId(notionParentPageId)) {
        logger.error('Invalid Notion page URL or ID.');
        process.exit(1);
      }

      if (notionInput !== notionParentPageId) {
        logger.dim(`  Extracted ID: ${notionParentPageId}`);
      }

      const patternsInput = await prompt(
        'File patterns [default: **/*.md,**/*.txt,**/*.json]: '
      );
      const filePatterns = patternsInput
        ? patternsInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['**/*.md', '**/*.txt', '**/*.json'];

      const excludeInput = await prompt(
        'Exclude patterns [default: node_modules/**,dist/**,.git/**,_bmad/**]: '
      );
      const exclude = excludeInput
        ? excludeInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['node_modules/**', 'dist/**', '.git/**', '_bmad/**'];

      const localConfig: LocalProjectConfig = {
        name,
        notionParentPageId,
        filePatterns,
        exclude,
      };

      await fs.writeFile(localConfigPath, JSON.stringify(localConfig, null, 2), 'utf-8');

      logger.success(`${LOCAL_CONFIG_FILENAME} created successfully.`);
      logger.dim(`Run \`notiondoc sync\` from this directory to start syncing.`);
      logger.dim(`\nNote: consider adding ${LOCAL_CONFIG_FILENAME} to your .gitignore`);
      logger.dim(`if your Notion page ID is sensitive.`);
    });

  config
    .command('add')
    .description('Add or update a global project configuration')
    .action(async () => {
      console.log('');
      logger.info('Adding a new project (press Enter to accept defaults)\n');

      const name = await prompt('Project name: ');
      if (!name) {
        logger.error('Project name is required.');
        process.exit(1);
      }

      const sourcePathInput = await prompt(`Local path to sync [default: ${process.cwd()}]: `);
      const sourcePath = sourcePathInput || process.cwd();

      const notionInput = await prompt('Notion page URL or ID: ');
      const notionParentPageId = extractNotionId(notionInput);

      if (!notionParentPageId || !isValidNotionId(notionParentPageId)) {
        logger.error('Invalid Notion page URL or ID.');
        process.exit(1);
      }

      if (notionInput !== notionParentPageId) {
        logger.dim(`  Extracted ID: ${notionParentPageId}`);
      }

      const patternsInput = await prompt(
        'File patterns [default: **/*.md,**/*.txt,**/*.json]: '
      );
      const filePatterns = patternsInput
        ? patternsInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['**/*.md', '**/*.txt', '**/*.json'];

      const excludeInput = await prompt(
        'Exclude patterns [default: node_modules/**,dist/**,.git/**,_bmad/**]: '
      );
      const exclude = excludeInput
        ? excludeInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['node_modules/**', 'dist/**', '.git/**', '_bmad/**'];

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

  config
    .command('check')
    .description('Validate configuration (token and project pages)')
    .action(async () => {
      const manager = new ConfigManager();

      let token = process.env.NOTION_TOKEN;
      if (!token) {
        const { TokenStore } = await import('../../auth/TokenStore');
        const store = new TokenStore();
        const stored = await store.load();
        token = stored?.access_token;
      }

      console.log('');
      logger.info('🔍 Validating configuration...\n');

      if (!token) {
        logger.error('Notion token not found in token store or .env');
        logger.dim('Run `notiondoc auth login` to set the token.');
        process.exit(1);
      }

      const { Client } = await import('@notionhq/client');
      const notion = new Client({ auth: token });

      // 1. Valider le token
      try {
        const me = await notion.users.me({});
        logger.success(`Connection to Notion OK (Authenticated as: ${me.name || 'Bot'})`);
      } catch (err: any) {
        logger.error(`Connection failed: ${err.message}`);
        process.exit(1);
      }

      // 2. Valider les projets
      const localProject = await manager.loadLocal(process.cwd());
      const cfg = await manager.load();
      const projectsToVerify = [...cfg.projects];
      if (localProject) projectsToVerify.push(localProject as any);

      if (projectsToVerify.length === 0) {
        logger.warn('No projects configured to verify.');
        return;
      }

      logger.info(`Checking ${projectsToVerify.length} project(s)...\n`);

      for (const p of projectsToVerify) {
        try {
          const page = await notion.pages.retrieve({ page_id: p.notionParentPageId });
          if ('archived' in page && page.archived) {
            logger.warn(`[${p.name}] Page is ARCHIVED: ${p.notionParentPageId}`);
          } else {
            logger.success(`[${p.name}] Parent page OK: ${p.notionParentPageId}`);
          }
        } catch (err: any) {
          logger.error(`[${p.name}] Parent page error: ${err.message}`);
        }
      }

      // 3. Valider ImgBB
      console.log('');
      logger.info('Checking Image Hosting (ImgBB)...\n');
      const imgbbKey = process.env.IMGBB_API_KEY;
      if (!imgbbKey) {
        logger.warn('IMGBB_API_KEY not found in .env');
        logger.dim('Local images will not be uploaded to Notion.');
      } else {
        try {
          // Utilisation d'un test simple : une requête vide pour voir si l'API répond
          // (L'API ImgBB renvoie une erreur 400 si la clé est valide mais l'image absente, 
          // ou 401 si la clé est invalide)
          const response = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`);
          const result = await response.json() as any;

          if (result.status === 400) {
            logger.success('ImgBB API Key OK (Ready for uploads)');
          } else if (result.status === 401 || result.error) {
            logger.error(`ImgBB API configuration error: ${result.error?.message || 'Invalid Key'}`);
          } else {
            logger.warn('ImgBB API unexpected response, key might be invalid.');
          }
        } catch (err: any) {
          logger.error(`ImgBB connectivity error: ${err.message}`);
        }
      }
    });
}
