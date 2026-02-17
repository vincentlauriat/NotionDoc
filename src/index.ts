#!/usr/bin/env node
import * as dotenv from 'dotenv';
import * as path from 'path';

// Charger le .env depuis le répertoire de l'application
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import { program } from './cli/program';

program.parseAsync(process.argv).catch((err: Error) => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
