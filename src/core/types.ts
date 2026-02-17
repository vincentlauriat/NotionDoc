import { ProjectConfig, SyncOptions, SyncResult } from '../config/types';
import { FileSyncState } from '../sync/SyncTracker';

export type TokenSource = 'env' | 'oauth-store';

export interface ResolvedToken {
  accessToken: string;
  source: TokenSource;
}

export interface TokenValidation {
  valid: boolean;
  connectedAs?: string;
  accountType?: string;
  error?: string;
}

export interface AuthStatus {
  envTokenPresent: boolean;
  oauthTokenPresent: boolean;
  envTokenValidation?: TokenValidation;
  oauthTokenValidation?: TokenValidation;
}

export interface SyncRunRequest extends SyncOptions {
  projectName?: string;
}

export interface ProjectSyncResult extends SyncResult {
  projectName: string;
}

export interface SyncRunResponse {
  tokenSource: TokenSource;
  projects: ProjectSyncResult[];
  total: SyncResult;
}

export interface ProjectStatus {
  project: ProjectConfig;
  states: FileSyncState[];
}
