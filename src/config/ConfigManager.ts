import * as fs from 'fs/promises';
import * as path from 'path';
import { AppConfig, LocalProjectConfig, ProjectConfig } from './types';
import { GLOBAL_CONFIG_PATH, LOCAL_CONFIG_FILENAME, NOTIONDOC_DIR } from './paths';

const DEFAULT_CONFIG: AppConfig = {
  version: '1',
  projects: [],
};

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export class ConfigManager {
  private configPath: string;

  constructor(configPath: string = GLOBAL_CONFIG_PATH) {
    this.configPath = configPath;
  }

  async load(): Promise<AppConfig> {
    // Migration one-shot : si le fichier global n'existe pas mais que data/config.json existe
    const legacyPath = path.join(process.cwd(), 'data', 'config.json');
    if (!(await fileExists(this.configPath)) && await fileExists(legacyPath)) {
      await fs.mkdir(NOTIONDOC_DIR, { recursive: true });
      await fs.copyFile(legacyPath, this.configPath);
    }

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

  async updateProject(name: string, updates: Partial<ProjectConfig>): Promise<void> {
    const config = await this.load();
    const idx = config.projects.findIndex(p => p.name === name);
    if (idx === -1) throw new Error(`Project "${name}" not found`);
    config.projects[idx] = { ...config.projects[idx], ...updates };
    await this.save(config);
  }

  async loadLocal(directory: string): Promise<ProjectConfig | null> {
    const localPath = path.join(directory, LOCAL_CONFIG_FILENAME);
    try {
      const raw = await fs.readFile(localPath, 'utf-8');
      const local = JSON.parse(raw) as LocalProjectConfig;
      return {
        name: local.name ?? path.basename(directory),
        sourcePath: directory,
        notionParentPageId: local.notionParentPageId,
        filePatterns: local.filePatterns,
        exclude: local.exclude,
      };
    } catch {
      return null;
    }
  }

  async resolveEffectiveProjects(
    cwd: string
  ): Promise<{ projects: ProjectConfig[]; source: 'local' | 'global' }> {
    const localProject = await this.loadLocal(cwd);
    if (localProject) {
      return { projects: [localProject], source: 'local' };
    }
    const globalConfig = await this.load();
    return { projects: globalConfig.projects, source: 'global' };
  }
}
