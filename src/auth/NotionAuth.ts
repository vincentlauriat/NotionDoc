import * as crypto from 'crypto';
import open from 'open';
import { OAuthServer } from './OAuthServer';
import { TokenStore, NotionToken } from './TokenStore';
import { logger } from '../utils/logger';

const NOTION_AUTH_URL = 'https://api.notion.com/v1/oauth/authorize';
const NOTION_TOKEN_URL = 'https://api.notion.com/v1/oauth/token';

interface NotionTokenResponse {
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
  error?: string;
  error_description?: string;
}

export class NotionAuth {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;
  private port: number;
  private tokenStore: TokenStore;

  constructor() {
    this.clientId = process.env.NOTION_CLIENT_ID ?? '';
    this.clientSecret = process.env.NOTION_CLIENT_SECRET ?? '';
    this.redirectUri = process.env.NOTION_REDIRECT_URI ?? 'http://localhost:3333/oauth/callback';
    this.port = parseInt(process.env.OAUTH_PORT ?? '3333', 10);
    this.tokenStore = new TokenStore();

    if (!this.clientId || !this.clientSecret) {
      throw new Error(
        'NOTION_CLIENT_ID and NOTION_CLIENT_SECRET must be set in your .env file.\n' +
        'Create a Notion OAuth integration at https://www.notion.so/my-integrations\n' +
        'Then copy .env.example to .env and fill in your credentials.'
      );
    }
  }

  async login(): Promise<NotionToken> {
    // Génération d'un state aléatoire anti-CSRF
    const state = crypto.randomBytes(16).toString('hex');

    const authUrl = new URL(NOTION_AUTH_URL);
    authUrl.searchParams.set('client_id', this.clientId);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('owner', 'user');
    authUrl.searchParams.set('redirect_uri', this.redirectUri);
    authUrl.searchParams.set('state', state);

    // Démarrer le serveur AVANT d'ouvrir le navigateur
    const server = new OAuthServer(this.port);
    const callbackPromise = server.waitForCallback();

    logger.info(`Opening browser for Notion authentication...`);
    logger.dim(`If the browser doesn't open, visit:\n  ${authUrl.toString()}`);

    await open(authUrl.toString());

    const { code, state: returnedState } = await callbackPromise;

    // Validation CSRF
    if (returnedState !== state) {
      throw new Error('OAuth state mismatch. Possible CSRF attack detected.');
    }

    logger.info('Exchanging authorization code for access token...');
    const tokenData = await this.exchangeCodeForToken(code);

    await this.tokenStore.saveWorkspace(tokenData);
    return { ...tokenData, stored_at: new Date().toISOString() };
  }

  private async exchangeCodeForToken(code: string): Promise<NotionTokenResponse> {
    const credentials = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');

    const response = await fetch(NOTION_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28',
      },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.redirectUri,
      }),
    });

    const data = await response.json() as NotionTokenResponse;

    if (!response.ok || data.error) {
      throw new Error(
        `Token exchange failed: ${data.error ?? response.statusText}` +
        (data.error_description ? ` – ${data.error_description}` : '')
      );
    }

    return data;
  }

  async getStoredToken(): Promise<NotionToken | null> {
    return this.tokenStore.load();
  }

  async logout(): Promise<void> {
    await this.tokenStore.clear();
  }
}
