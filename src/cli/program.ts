import { Command } from 'commander';
import { registerAuthCommand } from './commands/auth';
import { registerSyncCommand } from './commands/sync';
import { registerExportCommand } from './commands/export';
import { registerOpenCommand } from './commands/open';
import { registerStatusCommand } from './commands/status';
import { registerConfigCommand } from './commands/config';
import { registerRestoreCommand } from './commands/restore';
import { registerPullCommand } from './commands/pull';
import { registerDiffCommand } from './commands/diff';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { version } = require('../../package.json') as { version: string };

export const program = new Command();

program
  .name('notiondoc')
  .description('Synchronize local Markdown/Text/JSON files to Notion pages')
  .version(version);

registerAuthCommand(program);
registerSyncCommand(program);
registerExportCommand(program);
registerOpenCommand(program);
registerStatusCommand(program);
registerConfigCommand(program);
registerRestoreCommand(program);
registerPullCommand(program);
registerDiffCommand(program);

program.addHelpText('after', () => {
  const COL = 26;
  const lines: string[] = ['\nCommand details:'];

  for (const cmd of program.commands) {
    if (cmd.name() === 'help') continue;

    lines.push('');

    if (cmd.commands.length > 0) {
      // Groupe de sous-commandes (auth, config)
      lines.push(`  notiondoc ${cmd.name()}`);
      for (const sub of cmd.commands) {
        const nameUsage = sub.usage() ? `${sub.name()} ${sub.usage()}` : sub.name();
        lines.push(`    ${nameUsage.padEnd(COL)}  ${sub.description()}`);
        for (const opt of sub.options) {
          if (opt.flags.includes('--help')) continue;
          lines.push(`      ${opt.flags.padEnd(COL)}  ${opt.description}`);
        }
      }
    } else {
      // Commande directe (sync, status)
      const nameUsage = cmd.usage() ? `${cmd.name()} ${cmd.usage()}` : cmd.name();
      lines.push(`  notiondoc ${nameUsage}`);
      for (const opt of cmd.options) {
        if (opt.flags.includes('--help')) continue;
        lines.push(`    ${opt.flags.padEnd(COL)}  ${opt.description}`);
      }
    }
  }

  return lines.join('\n');
});
