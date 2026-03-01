import * as fs from 'fs/promises';
import * as path from 'path';
import { SYNC_STATE_PATH, SYNC_STATE_BACKUP_PATH } from '../config/paths';

export interface FileSyncState {
  notionPageId: string;
  contentHash: string;      // SHA256 du contenu lors du dernier sync
  lastSyncedAt: string;     // ISO date
  notionLastEditedTime?: string; // Date de dernière modif sur Notion lors du dernier sync
  relativePath: string;
  projectName: string;
}

// Clé composite : `${projectName}::${relativePath}`
type SyncStateMap = Record<string, FileSyncState>;

// Clé composite : `${projectName}::${folderRelPath}` → page ID Notion
type FolderStateMap = Record<string, string>;

interface PersistedState {
  files: SyncStateMap;
  folders: FolderStateMap;
}

/**
 * Manages the local synchronization state, tracking file hashes and Notion page IDs.
 * Used to determine if a file needs to be pushed to Notion or pulled.
 */
export class SyncTracker {
  private statePath: string;
  private backupPath: string;
  private state: SyncStateMap = {};
  private folderState: FolderStateMap = {};

  /**
   * @param statePath - Path where the sync state JSON file is stored.
   * @param backupPath - Path for the automatic backup (default: sync-state.backup.json).
   */
  constructor(statePath: string = SYNC_STATE_PATH, backupPath: string = SYNC_STATE_BACKUP_PATH) {
    this.statePath = statePath;
    this.backupPath = backupPath;
  }

  /**
   * Loads the sync state from disk. 
   * Supports both modern (nested files/folders) and legacy (flat) formats.
   */
  async load(): Promise<void> {
    try {
      const raw = await fs.readFile(this.statePath, 'utf-8');
      const parsed = JSON.parse(raw) as PersistedState | SyncStateMap;
      if ('files' in parsed) {
        // Nouveau format
        this.state = (parsed as PersistedState).files ?? {};
        this.folderState = (parsed as PersistedState).folders ?? {};
      } else {
        // Legacy : ancienne structure plate
        this.state = parsed as SyncStateMap;
        this.folderState = {};
      }
    } catch {
      this.state = {};
      this.folderState = {};
    }
  }

  private key(projectName: string, relativePath: string): string {
    return `${projectName}::${relativePath}`;
  }

  getState(projectName: string, relativePath: string): FileSyncState | undefined {
    return this.state[this.key(projectName, relativePath)];
  }

  setState(projectName: string, relativePath: string, state: FileSyncState): void {
    this.state[this.key(projectName, relativePath)] = state;
  }

  removeState(projectName: string, relativePath: string): void {
    delete this.state[this.key(projectName, relativePath)];
  }

  getFolderPageId(projectName: string, folderRelPath: string): string | undefined {
    return this.folderState[this.key(projectName, folderRelPath)];
  }

  setFolderPageId(projectName: string, folderRelPath: string, pageId: string): void {
    this.folderState[this.key(projectName, folderRelPath)] = pageId;
  }

  /**
   * Persists the current sync state to disk as JSON.
   * Creates a backup of the previous state before overwriting.
   */
  async persist(): Promise<void> {
    await fs.mkdir(path.dirname(this.statePath), { recursive: true });

    // Backup existing state before overwriting
    try {
      await fs.copyFile(this.statePath, this.backupPath);
    } catch {
      // No existing file to backup — first run
    }

    const data: PersistedState = { files: this.state, folders: this.folderState };
    await fs.writeFile(this.statePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  /**
   * Restores the sync state from the backup file.
   * Returns true if the backup was successfully restored.
   */
  async restoreFromBackup(): Promise<boolean> {
    try {
      await fs.copyFile(this.backupPath, this.statePath);
      await this.load();
      return true;
    } catch {
      return false;
    }
  }

  /** Returns the path to the backup file. */
  getBackupPath(): string {
    return this.backupPath;
  }

  getProjectStates(projectName: string): FileSyncState[] {
    return Object.entries(this.state)
      .filter(([key]) => key.startsWith(`${projectName}::`))
      .map(([, state]) => state);
  }

  getAllStates(): SyncStateMap {
    return { ...this.state };
  }

  /** Recherche un état par notionPageId pour un projet donné. */
  findByNotionPageId(projectName: string, notionPageId: string): FileSyncState | undefined {
    return this.getProjectStates(projectName).find(s => s.notionPageId === notionPageId);
  }

  /** Retourne l'ensemble des pageIds Notion correspondant à des dossiers trackés pour un projet. */
  getFolderPageIds(projectName: string): Set<string> {
    const prefix = `${projectName}::`;
    return new Set(
      Object.entries(this.folderState)
        .filter(([key]) => key.startsWith(prefix))
        .map(([, pageId]) => pageId)
    );
  }
}
