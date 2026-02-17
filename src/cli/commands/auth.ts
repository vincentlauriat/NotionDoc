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
        logger.success('OAuth login successful!');
        logger.info(`  Workspace    : ${token.workspace_name}`);
        logger.info(`  Token source : data/tokens.json`);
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
        logger.success('Stored OAuth token removed from data/tokens.json.');
      } catch {
        // If OAuth env is not configured, still allow local token cleanup.
        const tokenStore = new TokenStore();
        await tokenStore.clear();
        logger.success('Stored OAuth token removed from data/tokens.json.');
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
        logger.info('Found token in data/tokens.json, verifying with Notion...');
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
        logger.warn('No stored OAuth token found in data/tokens.json.');
      }
    });
}
