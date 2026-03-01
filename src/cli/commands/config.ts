import { Command } from 'commander';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as readline from 'readline';
import chalk from 'chalk';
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
    .description('Create a local .notiondoc.json config in the current directory (interactive wizard)')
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

      const TOTAL_STEPS = 6;
      const step = (n: number, label: string) => {
        console.log('');
        console.log(chalk.bold.cyan(`  Étape ${n}/${TOTAL_STEPS}`) + chalk.dim(` · ${label}`));
        console.log(chalk.dim('  ' + '─'.repeat(44)));
      };

      console.log('');
      console.log(chalk.bold.cyan('╔══════════════════════════════════════════════╗'));
      console.log(chalk.bold.cyan('║') + chalk.bold('  NotionDoc — Initialisation du projet        ') + chalk.bold.cyan('║'));
      console.log(chalk.bold.cyan('╚══════════════════════════════════════════════╝'));
      console.log(chalk.dim(`  Répertoire : ${cwd}`));

      // Étape 1 : Nom du projet
      step(1, 'Nom du projet');
      const defaultName = path.basename(cwd);
      const nameInput = await prompt(`  Nom [défaut : ${chalk.yellow(defaultName)}] : `);
      const name = nameInput || defaultName;

      // Étape 2 : Page Notion parente
      step(2, 'Page Notion parente');
      console.log(chalk.dim('  Collez l\'URL ou l\'ID de la page Notion cible.'));
      let notionParentPageId = '';
      while (true) {
        const notionInput = await prompt('  URL ou ID Notion : ');
        const extracted = extractNotionId(notionInput);
        if (extracted && isValidNotionId(extracted)) {
          notionParentPageId = extracted;
          if (notionInput !== extracted) {
            logger.dim(`  ID extrait : ${extracted}`);
          }
          break;
        }
        logger.warn('  URL ou ID Notion invalide, réessayez.');
      }

      // Étape 3 : Patterns de fichiers
      step(3, 'Patterns de fichiers à synchroniser');
      console.log(chalk.dim('  Séparés par des virgules. Ex: **/*.md,**/*.txt'));
      const patternsInput = await prompt(`  Patterns [défaut : ${chalk.yellow('**/*.md,**/*.txt,**/*.json')}] : `);
      const filePatterns = patternsInput
        ? patternsInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['**/*.md', '**/*.txt', '**/*.json'];

      // Étape 4 : Patterns d'exclusion
      step(4, 'Patterns d\'exclusion');
      console.log(chalk.dim('  Fichiers et dossiers à ignorer lors de la sync.'));
      const excludeInput = await prompt(`  Exclusions [défaut : ${chalk.yellow('node_modules/**,dist/**,.git/**')}] : `);
      const exclude = excludeInput
        ? excludeInput.split(',').map(s => s.trim()).filter(Boolean)
        : ['node_modules/**', 'dist/**', '.git/**'];

      // Étape 5 : Options avancées
      step(5, 'Options avancées');

      const directionInput = await prompt(`  Direction de sync — push / bidirectional [défaut : ${chalk.yellow('push')}] : `);
      const syncDirection: 'push' | 'bidirectional' =
        directionInput.toLowerCase() === 'bidirectional' ? 'bidirectional' : 'push';

      const archiveInput = await prompt(`  Archiver les pages orphelines sur Notion ? o/n [défaut : ${chalk.yellow('o')}] : `);
      const autoArchiveOrphans = archiveInput.toLowerCase() !== 'n';

      const tocInput = await prompt(`  Ajouter une table des matières automatique ? o/n [défaut : ${chalk.yellow('n')}] : `);
      const enableToc = tocInput.toLowerCase() === 'o';

      // Étape 6 : Template JSON (optionnel)
      step(6, 'Fichier de template JSON (optionnel)');
      console.log(chalk.dim('  Chemin relatif vers un fichier .json de templates Notion.'));
      console.log(chalk.dim('  Variables disponibles : {{title}}, {{filename}}, {{date}}, {{author}}, {{projectName}}, {{extension}}, {{datetime}}'));
      const templateInput = await prompt('  Chemin du template [Entrée pour ignorer] : ');

      // Récapitulatif
      console.log('');
      console.log(chalk.bold.cyan('  ─── Récapitulatif ──────────────────────────────'));
      console.log(`  ${chalk.dim('Nom du projet  :')} ${chalk.white(name)}`);
      console.log(`  ${chalk.dim('Page Notion    :')} ${chalk.white(notionParentPageId)}`);
      console.log(`  ${chalk.dim('Patterns       :')} ${chalk.white(filePatterns.join(', '))}`);
      console.log(`  ${chalk.dim('Exclusions     :')} ${chalk.white(exclude.join(', '))}`);
      console.log(`  ${chalk.dim('Direction sync :')} ${chalk.white(syncDirection)}`);
      console.log(`  ${chalk.dim('Archive orphel :')} ${chalk.white(autoArchiveOrphans ? 'oui' : 'non')}`);
      console.log(`  ${chalk.dim('Table matières :')} ${chalk.white(enableToc ? 'oui' : 'non')}`);
      if (templateInput) {
        console.log(`  ${chalk.dim('Template JSON  :')} ${chalk.white(templateInput)}`);
      }
      console.log(chalk.bold.cyan('  ────────────────────────────────────────────────'));
      console.log('');

      const confirm = await prompt(`  Créer ${chalk.yellow(LOCAL_CONFIG_FILENAME)} ? [O/n] : `);
      if (confirm.toLowerCase() === 'n') {
        logger.warn('Initialisation annulée.');
        process.exit(0);
      }

      const localConfig: LocalProjectConfig = {
        name,
        notionParentPageId,
        filePatterns,
        exclude,
        syncDirection,
        autoArchiveOrphans,
        enableToc,
        ...(templateInput ? { templateFile: templateInput } : {}),
      };

      await fs.writeFile(localConfigPath, JSON.stringify(localConfig, null, 2), 'utf-8');

      console.log('');
      logger.success(`${LOCAL_CONFIG_FILENAME} créé avec succès.`);
      logger.dim(`Lancez \`notiondoc sync\` depuis ce répertoire pour démarrer la synchronisation.`);
      logger.dim(`\nConseil : ajoutez ${LOCAL_CONFIG_FILENAME} à votre .gitignore si l'ID de page est sensible.`);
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
    .command('set <project> <key> <value>')
    .description('Update a specific setting of a project config (use "local" for .notiondoc.json)')
    .action(async (project: string, key: string, value: string) => {
      const VALID_KEYS = [
        'notionParentPageId',
        'sourcePath',
        'filePatterns',
        'exclude',
        'syncDirection',
        'autoArchiveOrphans',
        'enableToc',
        'tocMinHeadings',
        'templateFile',
        'defaultTemplate',
        'workspaceId',
      ];

      if (!VALID_KEYS.includes(key)) {
        logger.error(`Unknown key "${key}". Valid keys: ${VALID_KEYS.join(', ')}`);
        process.exit(1);
      }

      // Convertir la valeur selon le type de la clé
      let parsed: unknown;

      if (key === 'filePatterns' || key === 'exclude') {
        parsed = value.split(',').map(s => s.trim()).filter(Boolean);
      } else if (key === 'autoArchiveOrphans' || key === 'enableToc') {
        if (value !== 'true' && value !== 'false') {
          logger.error(`"${key}" must be "true" or "false".`);
          process.exit(1);
        }
        parsed = value === 'true';
      } else if (key === 'tocMinHeadings') {
        const n = parseInt(value, 10);
        if (isNaN(n) || n <= 0) {
          logger.error(`"${key}" must be a positive integer.`);
          process.exit(1);
        }
        parsed = n;
      } else if (key === 'syncDirection') {
        if (value !== 'push' && value !== 'bidirectional') {
          logger.error(`"${key}" must be "push" or "bidirectional".`);
          process.exit(1);
        }
        parsed = value;
      } else if (key === 'notionParentPageId') {
        const extracted = extractNotionId(value);
        if (!extracted || !isValidNotionId(extracted)) {
          logger.error('Invalid Notion page URL or ID.');
          process.exit(1);
        }
        if (value !== extracted) {
          logger.dim(`  Extracted ID: ${extracted}`);
        }
        parsed = extracted;
      } else {
        parsed = value;
      }

      const manager = new ConfigManager();

      if (project === 'local') {
        if (key === 'sourcePath') {
          logger.error('"sourcePath" cannot be set in local config (.notiondoc.json).');
          process.exit(1);
        }
        const cwd = process.cwd();
        const localConfigPath = path.join(cwd, LOCAL_CONFIG_FILENAME);
        let localConfig: Record<string, unknown>;
        try {
          const raw = await fs.readFile(localConfigPath, 'utf-8');
          localConfig = JSON.parse(raw);
        } catch {
          logger.error(`No ${LOCAL_CONFIG_FILENAME} found in current directory.`);
          logger.dim(`Run \`notiondoc config init\` to create one.`);
          process.exit(1);
        }
        localConfig[key] = parsed;
        await fs.writeFile(localConfigPath, JSON.stringify(localConfig, null, 2), 'utf-8');
        logger.success(`Updated "${key}" in ${LOCAL_CONFIG_FILENAME}`);
        logger.dim(`  ${key}: ${JSON.stringify(parsed)}`);
      } else {
        const cfg = await manager.load();
        const exists = cfg.projects.some(p => p.name === project);
        if (!exists) {
          logger.error(`Project "${project}" not found.`);
          logger.dim(`Run \`notiondoc config list\` to see available projects.`);
          process.exit(1);
        }
        await manager.updateProject(project, { [key]: parsed } as any);
        logger.success(`Updated "${key}" for project "${project}"`);
        logger.dim(`  ${key}: ${JSON.stringify(parsed)}`);
      }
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
