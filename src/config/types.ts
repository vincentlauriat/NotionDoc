export interface ProjectConfig {
  name: string;
  sourcePath: string;
  notionParentPageId: string;
  filePatterns: string[];   // ex: ['**/*.md', '**/*.txt', '**/*.json']
  exclude?: string[];       // ex: ['node_modules/**', 'dist/**']
  syncDirection?: 'push' | 'bidirectional'; // Défaut : 'push'
  autoArchiveOrphans?: boolean; // Archiver les pages Notion dont le fichier local a été supprimé (défaut : true)
  enableToc?: boolean;          // Insérer une table des matières en haut des pages (défaut : false)
  tocMinHeadings?: number;      // Nombre minimum de headings requis pour générer la TOC (défaut : 3)
  templateFile?: string;        // Chemin vers le fichier JSON de templates (relatif à sourcePath)
  defaultTemplate?: string;     // Nom du template appliqué par défaut à toutes les pages
  accentColor?: string;         // Couleur d'accent des callouts (ex: 'blue_background', 'green_background')
  workspaceId?: string;         // ID du workspace Notion à utiliser (multi-workspace)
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
  autoArchiveOrphans?: boolean;
  enableToc?: boolean;
  tocMinHeadings?: number;
  templateFile?: string;
  defaultTemplate?: string;
  accentColor?: string;         // Couleur d'accent des callouts (ex: 'blue_background', 'green_background')
  workspaceId?: string;         // ID du workspace Notion à utiliser (multi-workspace)
}

export interface SyncOptions {
  dryRun: boolean;
  force: boolean;
  bidirectional?: boolean;
  noArchive?: boolean;      // Désactive l'archivage des orphelins (override autoArchiveOrphans)
  withComments?: boolean;   // Rapatrie les commentaires Notion (page et inline) dans les fichiers .md locaux
  pullOnly?: boolean;       // Mode export : tire Notion → local uniquement, sans pousser de fichiers locaux ni archiver
  verbose?: boolean;        // Affiche les détails des appels API, décisions push/pull/skip et erreurs complètes
  targetFile?: string;      // Chemin absolu : synchronise uniquement ce fichier
  conflictMode?: 'local' | 'notion' | 'interactive'; // Résolution des conflits (défaut: 'local')
  workspaceId?: string;     // ID du workspace Notion (pour scoper le sync-state)
}

export interface SyncResult {
  created: number;
  updated: number;
  skipped: number;
  archived: number;
  errors: number;
  durationMs?: number;
}
