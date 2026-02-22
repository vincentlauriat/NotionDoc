import * as fs from 'fs/promises';
import * as path from 'path';
import { NOTIONDOC_DIR } from '../config/paths';

const CACHE_PATH = path.join(NOTIONDOC_DIR, 'users-cache.json');
const TTL_MS = 24 * 60 * 60 * 1000; // 24 heures

interface CacheEntry {
  name: string;
  cachedAt: string; // ISO date
}

interface PersistedCache {
  entries: Record<string, CacheEntry>;
}

/**
 * Cache persistant des noms d'utilisateurs Notion.
 * Stocké dans ~/.config/notiondoc/users-cache.json avec un TTL de 24h.
 */
export class UserCache {
  private entries = new Map<string, { name: string; cachedAt: number }>();
  private dirty = false;

  async load(): Promise<void> {
    try {
      const raw = await fs.readFile(CACHE_PATH, 'utf-8');
      const data = JSON.parse(raw) as PersistedCache;
      for (const [id, entry] of Object.entries(data.entries ?? {})) {
        this.entries.set(id, {
          name: entry.name,
          cachedAt: new Date(entry.cachedAt).getTime(),
        });
      }
    } catch {
      // Fichier absent ou corrompu — on repart de zéro
    }
  }

  get(userId: string): string | undefined {
    const entry = this.entries.get(userId);
    if (!entry) return undefined;
    if (Date.now() - entry.cachedAt > TTL_MS) {
      this.entries.delete(userId);
      this.dirty = true;
      return undefined;
    }
    return entry.name;
  }

  set(userId: string, name: string): void {
    this.entries.set(userId, { name, cachedAt: Date.now() });
    this.dirty = true;
  }

  async persist(): Promise<void> {
    if (!this.dirty) return;
    const data: PersistedCache = { entries: {} };
    for (const [id, entry] of this.entries) {
      data.entries[id] = {
        name: entry.name,
        cachedAt: new Date(entry.cachedAt).toISOString(),
      };
    }
    await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
    await fs.writeFile(CACHE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    this.dirty = false;
  }
}
