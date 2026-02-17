import * as fs from 'fs/promises';
import * as path from 'path';

const STATE_PATH = path.join(process.cwd(), 'data', 'sync-state.json');

export interface FileSyncState {
  notionPageId: string;
  contentHash: string;      // SHA256 du contenu lors du dernier sync
  lastSyncedAt: string;     // ISO date
  relativePath: string;
  projectName: string;
}

// Clé composite : `${projectName}::${relativePath}`
type SyncStateMap = Record<string, FileSyncState>;

export class SyncTracker {
  private statePath: string;
  private state: SyncStateMap = {};

  constructor(statePath: string = STATE_PATH) {
    this.statePath = statePath;
  }

  async load(): Promise<void> {
    try {
      const raw = await fs.readFile(this.statePath, 'utf-8');
      this.state = JSON.parse(raw) as SyncStateMap;
    } catch {
      this.state = {};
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

  async persist(): Promise<void> {
    await fs.mkdir(path.dirname(this.statePath), { recursive: true });
    await fs.writeFile(this.statePath, JSON.stringify(this.state, null, 2), 'utf-8');
  }

  getProjectStates(projectName: string): FileSyncState[] {
    return Object.entries(this.state)
      .filter(([key]) => key.startsWith(`${projectName}::`))
      .map(([, state]) => state);
  }

  getAllStates(): SyncStateMap {
    return { ...this.state };
  }
}
