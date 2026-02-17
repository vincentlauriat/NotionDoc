export interface ProjectConfig {
  name: string;
  sourcePath: string;
  notionParentPageId: string;
  filePatterns: string[];   // ex: ['**/*.md', '**/*.txt', '**/*.json']
  exclude?: string[];       // ex: ['node_modules/**', 'dist/**']
}

export interface AppConfig {
  version: string;
  projects: ProjectConfig[];
}

export interface SyncOptions {
  dryRun: boolean;
  force: boolean;
}

export interface SyncResult {
  created: number;
  updated: number;
  skipped: number;
  errors: number;
}
