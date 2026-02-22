import * as fs from 'fs/promises';
import * as path from 'path';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';
import { Template, TemplateMap } from './types';

export class TemplateManager {
  private templates: TemplateMap = {};

  /**
   * Charge un fichier JSON de templates depuis le disque.
   * Le chemin est résolu relativement au sourcePath du projet.
   */
  async load(templateFile: string, basePath: string): Promise<void> {
    const fullPath = path.isAbsolute(templateFile)
      ? templateFile
      : path.resolve(basePath, templateFile);

    const raw = await fs.readFile(fullPath, 'utf-8');
    this.templates = JSON.parse(raw) as TemplateMap;
  }

  /**
   * Retourne les blocs du template nommé avec les placeholders interpolés,
   * ou un tableau vide si le template n'existe pas.
   */
  apply(name: string, data: Record<string, string>): BlockObjectRequest[] {
    const template = this.templates[name];
    if (!template) return [];
    return this.interpolate(template.blocks, data);
  }

  /**
   * Liste les noms de templates disponibles.
   */
  list(): string[] {
    return Object.keys(this.templates);
  }

  /**
   * Remplace les placeholders {{key}} dans les rich_text de tous les blocs.
   */
  private interpolate(blocks: BlockObjectRequest[], data: Record<string, string>): BlockObjectRequest[] {
    const json = JSON.stringify(blocks);
    const replaced = json.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] ?? `{{${key}}}`);
    return JSON.parse(replaced) as BlockObjectRequest[];
  }
}
