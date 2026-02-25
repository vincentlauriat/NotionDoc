import * as fs from 'fs/promises';
import * as path from 'path';
import { SYNC_CHECKPOINT_PATH } from '../config/paths';

export interface CheckpointData {
  projectName: string;
  startedAt: string;
  processed: string[];   // chemins relatifs des fichiers déjà traités avec succès
  completed: boolean;
}

/**
 * Gère un point de reprise pour les synchronisations interrompues.
 * Permet de reprendre une sync là où elle s'était arrêtée.
 */
export class SyncCheckpoint {
  private data: CheckpointData | null = null;

  /** Charge le checkpoint existant depuis le disque (si présent). */
  async load(): Promise<void> {
    try {
      const raw = await fs.readFile(SYNC_CHECKPOINT_PATH, 'utf-8');
      this.data = JSON.parse(raw) as CheckpointData;
    } catch {
      this.data = null;
    }
  }

  /** Retourne le checkpoint courant, ou null si absent. */
  get(): CheckpointData | null {
    return this.data;
  }

  /** Démarre un nouveau checkpoint pour un projet. */
  async start(projectName: string): Promise<void> {
    this.data = {
      projectName,
      startedAt: new Date().toISOString(),
      processed: [],
      completed: false,
    };
    await this.persist();
  }

  /** Marque un fichier comme traité avec succès. */
  async markProcessed(relativePath: string): Promise<void> {
    if (!this.data) return;
    if (!this.data.processed.includes(relativePath)) {
      this.data.processed.push(relativePath);
      await this.persist();
    }
  }

  /** Retourne true si le fichier a déjà été traité dans la session précédente. */
  wasProcessed(relativePath: string): boolean {
    return this.data?.processed.includes(relativePath) ?? false;
  }

  /** Indique si un checkpoint incomplet existe pour ce projet. */
  hasIncompleteCheckpoint(projectName: string): boolean {
    return !!(this.data && !this.data.completed && this.data.projectName === projectName);
  }

  /** Marque la sync comme complète et supprime le checkpoint. */
  async complete(): Promise<void> {
    this.data = null;
    try {
      await fs.unlink(SYNC_CHECKPOINT_PATH);
    } catch {
      // Ignore si le fichier n'existe pas
    }
  }

  private async persist(): Promise<void> {
    if (!this.data) return;
    await fs.mkdir(path.dirname(SYNC_CHECKPOINT_PATH), { recursive: true });
    await fs.writeFile(SYNC_CHECKPOINT_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
  }
}
