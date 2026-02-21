import chalk from 'chalk';

export function clearConsoleLine() {
  if (process.stdout.isTTY && process.stdout.clearLine) {
    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
  }
}

function writeLog(...args: any[]) {
  clearConsoleLine();
  console.log(...args);
}

export const logger = {
  info: (msg: string) => writeLog(chalk.blue('ℹ'), msg),
  success: (msg: string) => writeLog(chalk.green('✓'), msg),
  warn: (msg: string) => writeLog(chalk.yellow('⚠'), msg),
  error: (msg: string) => {
    if (process.stdout.isTTY) process.stdout.write('\x1b[2K\r');
    console.error(chalk.red('✗'), msg);
  },
  dim: (msg: string) => writeLog(chalk.dim(msg)),
  section: (msg: string) => {
    writeLog('');
    writeLog(chalk.bold.cyan(`▶ ${msg}`));
    writeLog(chalk.dim('─'.repeat(50)));
  },
};
