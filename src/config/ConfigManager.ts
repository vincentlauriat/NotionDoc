import * as fs from 'fs/promises';
import * as path from 'path';
import { AppConfig, ProjectConfig } from './types';

const CONFIG_PATH = path.join(process.cwd(), 'data', 'config.json');

const DEFAULT_CONFIG: AppConfig = {
  version: '1',
  projects: [],
};

export class ConfigManager {
  private configPath: string;

  constructor(configPath: string = CONFIG_PATH) {
    this.configPath = configPath;
  }

  async load(): Promise<AppConfig> {
    try {
      const raw = await fs.readFile(this.configPath, 'utf-8');
      return JSON.parse(raw) as AppConfig;
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }

  private async save(config: AppConfig): Promise<void> {
    await fs.mkdir(path.dirname(this.configPath), { recursive: true });
    await fs.writeFile(this.configPath, JSON.stringify(config, null, 2), 'utf-8');
  }

  async addProject(project: ProjectConfig): Promise<void> {
    const config = await this.load();
    const existing = config.projects.findIndex(p => p.name === project.name);
    if (existing >= 0) {
      config.projects[existing] = project;
    } else {
      config.projects.push(project);
    }
    await this.save(config);
  }

  async removeProject(name: string): Promise<void> {
    const config = await this.load();
    config.projects = config.projects.filter(p => p.name !== name);
    await this.save(config);
  }
}
