import { DesktopApi, AuthStatusVM, ProjectVM, SyncSummaryVM } from '../types';

const BASE_URL = (import.meta.env.VITE_NOTIONDOC_API_URL as string | undefined) ?? 'http://localhost:4242';

interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    }
  });

  const payload = (await response.json()) as ApiResult<T>;
  if (!response.ok || !payload.ok || payload.data === undefined) {
    throw new Error(payload.error ?? `HTTP ${response.status}`);
  }

  return payload.data;
}

export async function isBackendAvailable(): Promise<boolean> {
  try {
    await request<{ service: string }>('/health', { method: 'GET' });
    return true;
  } catch {
    return false;
  }
}

export const httpApi: DesktopApi = {
  async authStatus(): Promise<AuthStatusVM> {
    const data = await request<{
      envTokenPresent: boolean;
      oauthTokenPresent: boolean;
    }>('/auth/status', { method: 'GET' });

    return {
      envTokenPresent: data.envTokenPresent,
      oauthTokenPresent: data.oauthTokenPresent
    };
  },

  async authLogin(): Promise<string> {
    const data = await request<{ workspace_name?: string }>('/auth/login', { method: 'POST' });
    return data.workspace_name
      ? `OAuth login successful. Workspace: ${data.workspace_name}`
      : 'OAuth login successful.';
  },

  async authLogout(): Promise<string> {
    const data = await request<{ message: string }>('/auth/logout', { method: 'POST' });
    return data.message;
  },

  async listProjects(): Promise<ProjectVM[]> {
    const data = await request<Array<{
      name: string;
      sourcePath: string;
      notionParentPageId: string;
    }>>('/projects', { method: 'GET' });

    return data.map(project => ({
      name: project.name,
      sourcePath: project.sourcePath,
      notionParentPageId: project.notionParentPageId
    }));
  },

  async removeProject(name: string): Promise<string> {
    const data = await request<{ message: string }>(`/projects/${encodeURIComponent(name)}`, {
      method: 'DELETE'
    });
    return data.message;
  },

  async runSync(projectName?: string, dryRun?: boolean, force?: boolean): Promise<SyncSummaryVM> {
    const data = await request<{
      total: SyncSummaryVM;
    }>('/sync/run', {
      method: 'POST',
      body: JSON.stringify({ projectName, dryRun, force })
    });

    return data.total;
  },

  async getStatus(projectName?: string): Promise<string> {
    const query = projectName ? `?project=${encodeURIComponent(projectName)}` : '';
    const data = await request<Array<{ project: { name: string }; states: unknown[] }>>(`/status${query}`, {
      method: 'GET'
    });

    if (data.length === 0) {
      return 'No projects configured.';
    }

    const lines = data.map(item => `${item.project.name}: ${item.states.length} file(s) synced`);
    return lines.join(' | ');
  }
};
