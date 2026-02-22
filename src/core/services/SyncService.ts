import { ProjectConfig, SyncResult } from '../../config/types';
import { SyncEngine } from '../../sync/SyncEngine';
import { AuthService } from './AuthService';
import { ProjectConfigService } from './ProjectConfigService';
import { ProjectSyncResult, SyncRunRequest, SyncRunResponse } from '../types';

export class SyncService {
  private authService: AuthService;
  private configService: ProjectConfigService;

  constructor(
    authService: AuthService = new AuthService(),
    configService: ProjectConfigService = new ProjectConfigService()
  ) {
    this.authService = authService;
    this.configService = configService;
  }

  async run(request: SyncRunRequest): Promise<SyncRunResponse> {
    const token = await this.authService.resolveToken();
    if (!token) {
      throw new Error('No token found. Set NOTION_TOKEN in .env or run `notiondoc auth login`.');
    }

    const projects = await this.selectProjects(request.projectName);
    if (projects.length === 0) {
      throw new Error('No projects configured. Run `notiondoc config add` first.');
    }

    const engine = new SyncEngine(token.accessToken, {
      dryRun: request.dryRun,
      force: request.force,
    });

    const projectResults: ProjectSyncResult[] = [];
    for (const project of projects) {
      const result = await engine.syncProject(project);
      projectResults.push({
        projectName: project.name,
        ...result,
      });
    }

    return {
      tokenSource: token.source,
      projects: projectResults,
      total: this.aggregate(projectResults),
    };
  }

  private async selectProjects(projectName?: string): Promise<ProjectConfig[]> {
    const projects = await this.configService.listProjects();
    if (!projectName) {
      return projects;
    }
    const selected = projects.find(project => project.name === projectName);
    return selected ? [selected] : [];
  }

  private aggregate(results: SyncResult[]): SyncResult {
    return results.reduce(
      (acc, current) => ({
        created: acc.created + current.created,
        updated: acc.updated + current.updated,
        skipped: acc.skipped + current.skipped,
        archived: acc.archived + current.archived,
        errors: acc.errors + current.errors,
      }),
      { created: 0, updated: 0, skipped: 0, archived: 0, errors: 0 }
    );
  }
}
