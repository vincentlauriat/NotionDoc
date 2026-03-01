import { Command } from 'commander';
import { getNotionClient } from '../../notion/NotionClient';
import { NotionAuth } from '../../auth/NotionAuth';
import { TokenStore } from '../../auth/TokenStore';
import { logger } from '../../utils/logger';

export function registerAuthCommand(program: Command): void {
  const auth = program.command('auth');
  auth.description('Manage Notion authentication');

  auth
    .command('login')
    .description('Authenticate with Notion OAuth and store access token locally')
    .action(async () => {
      try {
        const notionAuth = new NotionAuth();
        const token = await notionAuth.login();

        const store = new TokenStore();
        const keychainAvailable = await store.isKeychainAvailable();

        logger.success('OAuth login successful!');
        logger.info(`  Workspace    : ${token.workspace_name}`);
        logger.info(`  Workspace ID : ${token.workspace_id}`);
        logger.info(`  Stockage     : ${keychainAvailable ? 'Keychain système (sécurisé)' : '~/.config/notiondoc/tokens.json'}`);
      } catch (err) {
        logger.error(`OAuth login failed: ${(err as Error).message}`);
        process.exit(1);
      }
    });

  auth
    .command('logout')
    .description('Remove locally stored OAuth token')
    .action(async () => {
      try {
        const notionAuth = new NotionAuth();
        await notionAuth.logout();
        logger.success('Token OAuth supprimé.');
      } catch {
        // Si OAuth n'est pas configuré, nettoyage manuel
        const tokenStore = new TokenStore();
        await tokenStore.clear();
        logger.success('Token OAuth supprimé.');
      }
    });

  auth
    .command('status')
    .description('Check authentication status from .env and/or local OAuth storage')
    .action(async () => {
      const envToken = process.env.NOTION_TOKEN;
      const tokenStore = new TokenStore();
      const storedToken = await tokenStore.load();

      if (!envToken && !storedToken?.access_token) {
        logger.error('No token found.');
        logger.dim('Set NOTION_TOKEN in .env or run `notiondoc auth login`.');
        process.exit(1);
      }

      if (envToken) {
        logger.info('Found token in .env, verifying with Notion...');
        try {
          const client = getNotionClient(envToken);
          const response = await client.users.me({});
          logger.success('NOTION_TOKEN is valid.');
          logger.info(`  Connected as : ${response.name ?? 'Unknown'}`);
          logger.info(`  Type         : ${response.type}`);
        } catch (err) {
          logger.error(`NOTION_TOKEN invalid: ${(err as Error).message}`);
          process.exit(1);
        }
      } else {
        logger.warn('NOTION_TOKEN not found in .env.');
      }

      if (storedToken?.access_token) {
        logger.info('Found stored OAuth token, verifying with Notion...');
        try {
          const client = getNotionClient(storedToken.access_token);
          const response = await client.users.me({});
          logger.success('Stored OAuth token is valid.');
          logger.info(`  Connected as : ${response.name ?? 'Unknown'}`);
          logger.info(`  Type         : ${response.type}`);
        } catch (err) {
          logger.error(`Stored OAuth token invalid: ${(err as Error).message}`);
          process.exit(1);
        }
      } else {
        logger.warn('No stored OAuth token found.');
      }
    });

  auth
    .command('list')
    .description('List all registered Notion workspaces')
    .action(async () => {
      const store = new TokenStore();
      const workspaces = await store.listWorkspaces();

      if (workspaces.length === 0) {
        logger.warn('Aucun workspace enregistré. Lancez `notiondoc auth login` pour en ajouter un.');
        return;
      }

      logger.info(`${workspaces.length} workspace(s) enregistré(s) :\n`);
      for (const ws of workspaces) {
        const badge = ws.isDefault ? ' ← défaut' : '';
        logger.info(`  ${ws.isDefault ? '★' : '○'} ${ws.name}${badge}`);
        logger.dim(`      ID : ${ws.id}`);
      }
    });

  auth
    .command('remove <workspaceId>')
    .description('Remove a registered workspace')
    .action(async (workspaceId: string) => {
      const store = new TokenStore();
      const workspaces = await store.listWorkspaces();
      const found = workspaces.find(ws => ws.id === workspaceId);

      if (!found) {
        logger.error(`Workspace "${workspaceId}" introuvable.`);
        logger.dim('Utilisez `notiondoc auth list` pour voir les workspaces disponibles.');
        process.exit(1);
      }

      await store.removeWorkspace(workspaceId);
      logger.success(`Workspace "${found.name}" (${workspaceId}) supprimé.`);
    });

  auth
    .command('use <workspaceId>')
    .description('Set the default workspace')
    .action(async (workspaceId: string) => {
      const store = new TokenStore();
      try {
        await store.setDefault(workspaceId);
        const workspaces = await store.listWorkspaces();
        const ws = workspaces.find(w => w.id === workspaceId);
        logger.success(`Workspace par défaut : ${ws?.name ?? workspaceId}`);
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}
