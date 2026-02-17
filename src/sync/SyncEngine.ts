import { ProjectConfig, SyncOptions, SyncResult } from '../config/types';
import { FileScanner } from './FileScanner';
import { SyncTracker } from './SyncTracker';
import { FileProcessor } from './FileProcessor';
import { logger } from '../utils/logger';

export class SyncEngine {
  private scanner: FileScanner;
  private tracker: SyncTracker;
  private processor: FileProcessor;
  private options: SyncOptions;

  constructor(accessToken: string, options: SyncOptions) {
    this.scanner = new FileScanner();
    this.tracker = new SyncTracker();
    this.processor = new FileProcessor(accessToken);
    this.options = options;
  }

  async syncProject(project: ProjectConfig): Promise<SyncResult> {
    const result: SyncResult = { created: 0, updated: 0, skipped: 0, errors: 0 };

    await this.tracker.load();

    const files = await this.scanner.scan(project);
    logger.dim(`  Found ${files.length} file(s) to process`);

    for (const file of files) {
      try {
        const { content, hash } = await this.processor.readAndHash(file);
        const existingState = this.tracker.getState(project.name, file.relativePath);

        const needsCreate = !existingState;
        const needsUpdate = existingState != null && existingState.contentHash !== hash;

        if (!needsCreate && !needsUpdate && !this.options.force) {
          logger.dim(`    ~ ${file.relativePath}`);
          result.skipped++;
          continue;
        }

        const blocks = this.processor.toNotionBlocks(file, content);

        // Titre : chemin relatif sans extension, '/' remplacé par ' / '
        const title = file.relativePath
          .replace(/\.[^.]+$/, '')
          .replace(/\//g, ' / ');

        if (this.options.dryRun) {
          const action = needsCreate ? 'CREATE' : 'UPDATE';
          logger.dim(`    [dry-run] ${action}: ${file.relativePath} (${blocks.length} blocs)`);
          if (needsCreate) result.created++;
          else result.updated++;
          continue;
        }

        if (needsCreate) {
          const pageId = await this.processor.createPage(
            project.notionParentPageId,
            title,
            blocks
          );
          this.tracker.setState(project.name, file.relativePath, {
            notionPageId: pageId,
            contentHash: hash,
            lastSyncedAt: new Date().toISOString(),
            relativePath: file.relativePath,
            projectName: project.name,
          });
          logger.success(`    + ${file.relativePath}`);
          result.created++;

        } else if (needsUpdate && existingState) {
          await this.processor.updatePage(existingState.notionPageId, title, blocks);
          this.tracker.setState(project.name, file.relativePath, {
            ...existingState,
            contentHash: hash,
            lastSyncedAt: new Date().toISOString(),
          });
          logger.info(`    ↑ ${file.relativePath}`);
          result.updated++;
        }

      } catch (err) {
        logger.error(`    ✗ ${file.relativePath}: ${(err as Error).message}`);
        result.errors++;
      }
    }

    if (!this.options.dryRun) {
      await this.tracker.persist();
    }

    return result;
  }
}
