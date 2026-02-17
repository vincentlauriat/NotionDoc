import * as fs from 'fs/promises';
import * as path from 'path';

const TOKENS_PATH = path.join(process.cwd(), 'data', 'tokens.json');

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

export class TokenStore {
  private tokenPath: string;

  constructor(tokenPath: string = TOKENS_PATH) {
    this.tokenPath = tokenPath;
  }

  async save(token: Omit<NotionToken, 'stored_at'>): Promise<void> {
    await fs.mkdir(path.dirname(this.tokenPath), { recursive: true });
    const data: NotionToken = { ...token, stored_at: new Date().toISOString() };
    await fs.writeFile(this.tokenPath, JSON.stringify(data, null, 2), 'utf-8');
    // Permissions restrictives : lecture/écriture pour le propriétaire uniquement
    await fs.chmod(this.tokenPath, 0o600);
  }

  async load(): Promise<NotionToken | null> {
    try {
      const raw = await fs.readFile(this.tokenPath, 'utf-8');
      return JSON.parse(raw) as NotionToken;
    } catch {
      return null;
    }
  }

  async clear(): Promise<void> {
    try {
      await fs.unlink(this.tokenPath);
    } catch {
      // Fichier inexistant, ignoré
    }
  }
}
