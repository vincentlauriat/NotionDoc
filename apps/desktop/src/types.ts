export type IntentType =
  | 'sync'
  | 'status'
  | 'auth_login'
  | 'auth_logout'
  | 'auth_status'
  | 'project_list'
  | 'project_remove'
  | 'unknown';

export interface PromptIntent {
  type: IntentType;
  raw: string;
  projectName?: string;
  dryRun?: boolean;
  force?: boolean;
}

export interface AuthStatusVM {
  envTokenPresent: boolean;
  oauthTokenPresent: boolean;
}

export interface ProjectVM {
  name: string;
  sourcePath: string;
  notionParentPageId: string;
}

export interface SyncSummaryVM {
  created: number;
  updated: number;
  skipped: number;
  errors: number;
}

export interface DesktopApi {
  authStatus(): Promise<AuthStatusVM>;
  authLogin(): Promise<string>;
  authLogout(): Promise<string>;
  listProjects(): Promise<ProjectVM[]>;
  removeProject(name: string): Promise<string>;
  runSync(projectName?: string, dryRun?: boolean, force?: boolean): Promise<SyncSummaryVM>;
  getStatus(projectName?: string): Promise<string>;
}
