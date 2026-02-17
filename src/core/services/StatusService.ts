import { SyncTracker } from '../../sync/SyncTracker';
import { ProjectConfigService } from './ProjectConfigService';
import { ProjectStatus } from '../types';

export class StatusService {
  private tracker: SyncTracker;
  private configService: ProjectConfigService;

  constructor(
    tracker: SyncTracker = new SyncTracker(),
    configService: ProjectConfigService = new ProjectConfigService()
  ) {
    this.tracker = tracker;
    this.configService = configService;
  }

  async list(projectName?: string): Promise<ProjectStatus[]> {
    await this.tracker.load();

    const projects = await this.configService.listProjects();
    const selected = projectName
      ? projects.filter(project => project.name === projectName)
      : projects;

    return selected.map(project => ({
      project,
      states: this.tracker.getProjectStates(project.name),
    }));
  }
}
