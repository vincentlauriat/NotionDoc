import { ConfigManager } from '../../config/ConfigManager';
import { ProjectConfig } from '../../config/types';

export class ProjectConfigService {
  private configManager: ConfigManager;

  constructor(configManager: ConfigManager = new ConfigManager()) {
    this.configManager = configManager;
  }

  async listProjects(): Promise<ProjectConfig[]> {
    const config = await this.configManager.load();
    return config.projects;
  }

  async getProjectByName(name: string): Promise<ProjectConfig | null> {
    const projects = await this.listProjects();
    return projects.find(project => project.name === name) ?? null;
  }

  async upsertProject(project: ProjectConfig): Promise<void> {
    await this.configManager.addProject(project);
  }

  async removeProject(name: string): Promise<boolean> {
    const existing = await this.getProjectByName(name);
    if (!existing) {
      return false;
    }
    await this.configManager.removeProject(name);
    return true;
  }
}
