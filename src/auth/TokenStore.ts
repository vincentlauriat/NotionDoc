import * as fs from 'fs/promises';
import * as path from 'path';
import { TOKENS_PATH } from '../config/paths';
import { KeychainStore } from './KeychainStore';

export interface NotionToken {
  access_token: string;
  token_type: string;
  bot_id: string;
  workspace_name: string;
  workspace_icon: string | null;
  workspace_id: string;
  owner: {
    type: 'user' | 'workspace';
    user?: { id: string; name: string };
  };
  duplicated_template_id: string | null;
  stored_at: string;
}

/**
 * Entrée d'index du workspace dans tokens.json.
 * Quand le token est dans le keychain, access_token est absent.
 */
interface WorkspaceEntry extends Omit<NotionToken, 'access_token'> {
  access_token?: string;  // absent si stocké dans le keychain
  _keychainOnly?: true;   // marqueur : token uniquement dans le keychain
}

/**
 * Format multi-workspace du fichier tokens.json.
 */
interface MultiWorkspaceFile {
  default: string;
  workspaces: Record<string, WorkspaceEntry>;
}

const KEYCHAIN_PREFIX = 'workspace:';

export class TokenStore {
  private tokenPath: string;
  private keychain: KeychainStore;

  constructor(tokenPath: string = TOKENS_PATH) {
    this.tokenPath = tokenPath;
    this.keychain = new KeychainStore();
  }

  // ---------------------------------------------------------------------------
  // Helpers internes
  // ---------------------------------------------------------------------------

  private async readFile(): Promise<MultiWorkspaceFile | null> {
    try {
      const raw = await fs.readFile(this.tokenPath, 'utf-8');
      const parsed = JSON.parse(raw);

      // Migration : ancien format plat (NotionToken direct)
      if (parsed.access_token) {
        const token = parsed as NotionToken;
        const migrated: MultiWorkspaceFile = {
          default: token.workspace_id,
          workspaces: { [token.workspace_id]: token },
        };
        await this.writeFile(migrated);
        return migrated;
      }

      return parsed as MultiWorkspaceFile;
    } catch {
      return null;
    }
  }

  private async writeFile(data: MultiWorkspaceFile): Promise<void> {
    await fs.mkdir(path.dirname(this.tokenPath), { recursive: true });
    await fs.writeFile(this.tokenPath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.chmod(this.tokenPath, 0o600);
  }

  // ---------------------------------------------------------------------------
  // API publique — Workspace management
  // ---------------------------------------------------------------------------

  /**
   * Sauvegarde un token pour un workspace.
   * Si le keychain est disponible : token dans keychain + index dans fichier (sans access_token).
   * Sinon : token complet dans le fichier (permissions 0o600).
   */
  async saveWorkspace(token: Omit<NotionToken, 'stored_at'>): Promise<void> {
    const data: NotionToken = { ...token, stored_at: new Date().toISOString() };
    const workspaceId = token.workspace_id;
    const keychainAvailable = await this.keychain.isAvailable();

    const existing = await this.readFile();
    const file: MultiWorkspaceFile = existing ?? { default: workspaceId, workspaces: {} };

    if (keychainAvailable) {
      // Keychain : stocker le token complet dans le keychain, l'index seulement dans le fichier
      await this.keychain.save(`${KEYCHAIN_PREFIX}${workspaceId}`, data);
      const { access_token: _, ...meta } = data;
      file.workspaces[workspaceId] = { ...meta, _keychainOnly: true };
    } else {
      // Fallback fichier : token complet (permissions restrictives)
      file.workspaces[workspaceId] = data;
    }

    // Premier workspace = défaut automatique
    if (!existing || !existing.workspaces[workspaceId]) {
      if (!existing) file.default = workspaceId;
    }

    await this.writeFile(file);
  }

  /**
   * Charge un token par workspace_id.
   * Cherche d'abord dans le keychain (si l'entrée est marquée _keychainOnly),
   * puis dans le fichier.
   */
  async loadWorkspace(workspaceId: string): Promise<NotionToken | null> {
    // Essai keychain en premier
    const fromKeychain = await this.keychain.load<NotionToken>(`${KEYCHAIN_PREFIX}${workspaceId}`);
    if (fromKeychain) return fromKeychain;

    // Fallback fichier
    const file = await this.readFile();
    const entry = file?.workspaces[workspaceId];
    if (!entry) return null;

    // Si marqué keychain-only mais pas trouvé dans le keychain → token inaccessible
    if (entry._keychainOnly) return null;

    return entry as NotionToken;
  }

  /**
   * Charge le token du workspace par défaut.
   */
  async load(): Promise<NotionToken | null> {
    const file = await this.readFile();
    if (!file?.default) return null;
    return this.loadWorkspace(file.default);
  }

  /**
   * Liste tous les workspaces enregistrés.
   */
  async listWorkspaces(): Promise<Array<{ id: string; name: string; isDefault: boolean }>> {
    const file = await this.readFile();
    if (!file) return [];

    return Object.entries(file.workspaces).map(([id, entry]) => ({
      id,
      name: entry.workspace_name,
      isDefault: id === file.default,
    }));
  }

  /**
   * Supprime un workspace (keychain + fichier).
   */
  async removeWorkspace(workspaceId: string): Promise<void> {
    await this.keychain.remove(`${KEYCHAIN_PREFIX}${workspaceId}`);

    const file = await this.readFile();
    if (!file) return;

    delete file.workspaces[workspaceId];

    // Si c'était le défaut, choisir le premier restant
    if (file.default === workspaceId) {
      const remaining = Object.keys(file.workspaces);
      file.default = remaining[0] ?? '';
    }

    await this.writeFile(file);
  }

  /**
   * Définit le workspace par défaut.
   */
  async setDefault(workspaceId: string): Promise<void> {
    const file = await this.readFile();
    if (!file) throw new Error('Aucun workspace enregistré.');
    if (!file.workspaces[workspaceId]) {
      throw new Error(`Workspace "${workspaceId}" introuvable.`);
    }
    file.default = workspaceId;
    await this.writeFile(file);
  }

  /**
   * Supprime tous les tokens (keychain + fichier).
   */
  async clear(): Promise<void> {
    const file = await this.readFile();
    if (file) {
      for (const id of Object.keys(file.workspaces)) {
        await this.keychain.remove(`${KEYCHAIN_PREFIX}${id}`);
      }
    }
    try {
      await fs.unlink(this.tokenPath);
    } catch {
      // Fichier inexistant, ignoré
    }
  }

  /**
   * Indique si le keychain système est disponible.
   */
  async isKeychainAvailable(): Promise<boolean> {
    return this.keychain.isAvailable();
  }
}
