#!/usr/bin/env node

// Filtre le warning de dépréciation punycode (DEP0040) provenant des dépendances tierces
const _emit = process.emit;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(process.emit as any) = function (event: string, ...args: unknown[]) {
  if (event === 'warning') {
    const w = args[0] as Error;
    if (w?.name === 'DeprecationWarning' && w?.message?.includes('punycode')) return false;
  }
  return Reflect.apply(_emit, process, [event, ...args]);
};

import * as dotenv from 'dotenv';
import * as path from 'path';

// Charger le .env depuis le répertoire de l'application
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import { program } from './cli/program';

program.parseAsync(process.argv).catch((err: Error) => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
