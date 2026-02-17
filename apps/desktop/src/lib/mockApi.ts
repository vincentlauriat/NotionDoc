import { AuthStatusVM, DesktopApi, ProjectVM, SyncSummaryVM } from '../types';

const mockProjects: ProjectVM[] = [
  {
    name: 'BMAD',
    sourcePath: '/Users/vincent/Documents/GitHub/NotionDoc',
    notionParentPageId: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  }
];

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export const mockApi: DesktopApi = {
  async authStatus(): Promise<AuthStatusVM> {
    await sleep(120);
    return {
      envTokenPresent: true,
      oauthTokenPresent: false
    };
  },

  async authLogin(): Promise<string> {
    await sleep(250);
    return 'OAuth login started (mock).';
  },

  async authLogout(): Promise<string> {
    await sleep(100);
    return 'OAuth token removed (mock).';
  },

  async listProjects(): Promise<ProjectVM[]> {
    await sleep(100);
    return mockProjects;
  },

  async removeProject(name: string): Promise<string> {
    await sleep(80);
    const index = mockProjects.findIndex(project => project.name.toLowerCase() === name.toLowerCase());
    if (index < 0) {
      return `Project "${name}" not found.`;
    }
    mockProjects.splice(index, 1);
    return `Project "${name}" removed.`;
  },

  async runSync(projectName?: string, dryRun?: boolean, force?: boolean): Promise<SyncSummaryVM> {
    await sleep(400);
    if (projectName && !mockProjects.some(project => project.name.toLowerCase() === projectName.toLowerCase())) {
      return { created: 0, updated: 0, skipped: 0, errors: 1 };
    }

    if (dryRun) {
      return { created: 1, updated: 2, skipped: 4, errors: 0 };
    }

    if (force) {
      return { created: 0, updated: 7, skipped: 0, errors: 0 };
    }

    return { created: 1, updated: 1, skipped: 5, errors: 0 };
  },

  async getStatus(projectName?: string): Promise<string> {
    await sleep(120);
    if (projectName) {
      return `Status for ${projectName}: 3 files synced (mock).`;
    }
    return 'Global status: 1 project, 3 files synced (mock).';
  }
};
