import { Command } from 'commander';
import { registerAuthCommand } from './commands/auth';
import { registerSyncCommand } from './commands/sync';
import { registerStatusCommand } from './commands/status';
import { registerConfigCommand } from './commands/config';

export const program = new Command();

program
  .name('notiondoc')
  .description('Synchronize local Markdown/Text/JSON files to Notion pages')
  .version('1.0.0');

registerAuthCommand(program);
registerSyncCommand(program);
registerStatusCommand(program);
registerConfigCommand(program);
