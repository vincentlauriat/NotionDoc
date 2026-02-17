import { NotionAuth } from '../../auth/NotionAuth';
import { NotionToken, TokenStore } from '../../auth/TokenStore';
import { getNotionClient } from '../../notion/NotionClient';
import { AuthStatus, ResolvedToken, TokenValidation } from '../types';

export class AuthService {
  private tokenStore: TokenStore;

  constructor(tokenStore: TokenStore = new TokenStore()) {
    this.tokenStore = tokenStore;
  }

  async loginWithOAuth(): Promise<NotionToken> {
    const notionAuth = new NotionAuth();
    return notionAuth.login();
  }

  async logoutOAuth(): Promise<void> {
    await this.tokenStore.clear();
  }

  async resolveToken(): Promise<ResolvedToken | null> {
    const envToken = process.env.NOTION_TOKEN;
    if (envToken) {
      return { accessToken: envToken, source: 'env' };
    }

    const stored = await this.tokenStore.load();
    if (stored?.access_token) {
      return { accessToken: stored.access_token, source: 'oauth-store' };
    }

    return null;
  }

  async status(validateRemote: boolean = true): Promise<AuthStatus> {
    const envToken = process.env.NOTION_TOKEN;
    const stored = await this.tokenStore.load();

    const authStatus: AuthStatus = {
      envTokenPresent: Boolean(envToken),
      oauthTokenPresent: Boolean(stored?.access_token),
    };

    if (validateRemote && envToken) {
      authStatus.envTokenValidation = await this.validateToken(envToken);
    }

    if (validateRemote && stored?.access_token) {
      authStatus.oauthTokenValidation = await this.validateToken(stored.access_token);
    }

    return authStatus;
  }

  private async validateToken(token: string): Promise<TokenValidation> {
    try {
      const client = getNotionClient(token);
      const response = await client.users.me({});
      return {
        valid: true,
        connectedAs: response.name ?? 'Unknown',
        accountType: response.type,
      };
    } catch (err) {
      return {
        valid: false,
        error: (err as Error).message,
      };
    }
  }
}
