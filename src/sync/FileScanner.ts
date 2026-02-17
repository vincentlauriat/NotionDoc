import fg from 'fast-glob';
import * as path from 'path';
import { ProjectConfig } from '../config/types';

export interface ScannedFile {
  absolutePath: string;
  relativePath: string;    // Relatif au sourcePath du projet
  extension: string;       // ex: 'md', 'txt', 'json'
  filename: string;        // basename sans extension
}

export class FileScanner {
  async scan(project: ProjectConfig): Promise<ScannedFile[]> {
    const entries = await fg(project.filePatterns, {
      cwd: project.sourcePath,
      ignore: project.exclude ?? ['node_modules/**', 'dist/**', '.git/**'],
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
