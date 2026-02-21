import fg from 'fast-glob';
import * as path from 'path';
import * as fs from 'fs/promises';
import { ProjectConfig } from '../config/types';

// Toujours exclus, quoi que contienne project.exclude
const MANDATORY_EXCLUDES = ['node_modules/**', '**/node_modules/**', '.git/**', 'Build/**', 'bin/**', 'obj/**', 'dist/**'];

export interface ScannedFile {
  absolutePath: string;
  relativePath: string;    // Relatif au sourcePath du projet
  extension: string;       // ex: 'md', 'txt', 'json'
  filename: string;        // basename sans extension
}

/**
 * Scans the local filesystem for files matching project patterns.
 * Handles inclusion and exclusion rules, including mandatory ignores (e.g., node_modules).
 */
export class FileScanner {
  /**
   * Performs a glob scan based on project configuration.
   * 
   * @param project - The project configuration containing source path and patterns.
   * @returns A promise resolving to an array of ScannedFile objects.
   */
  async scan(project: ProjectConfig): Promise<ScannedFile[]> {
    const userExcludes = project.exclude ?? ['dist/**', '_bmad/**'];

    // Support de .notiondocignore
    const ignorePatterns = [...MANDATORY_EXCLUDES, ...userExcludes];
    const ignoreFilePath = path.join(project.sourcePath, '.notiondocignore');
    try {
      const content = await fs.readFile(ignoreFilePath, 'utf-8');
      const extraIgnore = content
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !line.startsWith('#'));
      ignorePatterns.push(...extraIgnore);
    } catch (err) {
      // Le fichier n'existe probablement pas, on ignore silencieusement
    }

    const ignore = [...new Set(ignorePatterns)];

    const entries = await fg(project.filePatterns, {
      cwd: project.sourcePath,
      ignore,
      absolute: false,
      onlyFiles: true,
      followSymbolicLinks: false,
      dot: false,
    });

    return entries.sort().map(relativePath => {
      const absolutePath = path.join(project.sourcePath, relativePath);
      const ext = path.extname(relativePath).slice(1).toLowerCase();
      const filename = path.basename(relativePath, path.extname(relativePath));

      return { absolutePath, relativePath, extension: ext, filename };
    });
  }
}
