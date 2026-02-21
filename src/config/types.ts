export interface ProjectConfig {
  name: string;
  sourcePath: string;
  notionParentPageId: string;
  filePatterns: string[];   // ex: ['**/*.md', '**/*.txt', '**/*.json']
  exclude?: string[];       // ex: ['node_modules/**', 'dist/**']
  syncDirection?: 'push' | 'bidirectional'; // Défaut : 'push'
}

export interface AppConfig {
  version: string;
  projects: ProjectConfig[];
}

export interface LocalProjectConfig {
  name?: string;               // optionnel, défaut = basename du répertoire
  notionParentPageId: string;
  filePatterns: string[];
  exclude?: string[];
  syncDirection?: 'push' | 'bidirectional';
}

export interface SyncOptions {
  dryRun: boolean;
  force: boolean;
  bidirectional?: boolean;
}

export interface SyncResult {
  created: number;
  updated: number;
  skipped: number;
  errors: number;
  durationMs?: number;
}
