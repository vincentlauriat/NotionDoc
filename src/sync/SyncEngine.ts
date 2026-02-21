import * as path from 'path';
import { ProjectConfig, SyncOptions, SyncResult } from '../config/types';
import { FileScanner } from './FileScanner';
import { SyncTracker } from './SyncTracker';
import { FileProcessor } from './FileProcessor';
import { logger, clearConsoleLine } from '../utils/logger';
import { getPage } from '../notion/NotionClient';
import * as fs from 'fs/promises';
import { computeHash } from '../utils/hash';

function isArchivedError(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  if (e?.code !== 'validation_error') return false;
  const msg = (e?.message ?? '').toLowerCase();
  return msg.includes('archived') || msg.includes('archived ancestor');
}

export class SyncEngine {
  private scanner: FileScanner;
  private tracker: SyncTracker;
  private processor: FileProcessor;
  private options: SyncOptions;

  /**
   * @param accessToken - The Notion access token.
   * @param options - Global synchronization options.
   */
  constructor(accessToken: string, options: SyncOptions) {
    this.scanner = new FileScanner();
    this.tracker = new SyncTracker();
    this.processor = new FileProcessor(accessToken);
    this.options = options;
  }

  /**
   * Retourne l'ID de la page Notion correspondant à un dossier,
   * en créant la page si elle n'existe pas encore (récursif pour les dossiers imbriqués).
   * Vérifie également si la page existante n'a pas été archivée.
   */
  private async ensureFolderPage(project: ProjectConfig, folderRelPath: string): Promise<string> {
    const existing = this.tracker.getFolderPageId(project.name, folderRelPath);
    if (existing) {
      try {
        const page = await getPage(this.processor['notionAccessToken'], existing);
        if ('archived' in page && !page.archived) {
          if (this.options.force) {
            const segments = folderRelPath.split('/');
            const folderName = segments[segments.length - 1];
            await this.processor.updatePage(existing, folderName, [], undefined, folderRelPath);
          }
          return existing;
        }
        logger.warn(`    ! Folder page for ${folderRelPath} is archived, recreating...`);
      } catch (err: any) {
        if (err.status !== 404) throw err;
        logger.warn(`    ! Folder page for ${folderRelPath} not found, recreating...`);
      }
    }

    const segments = folderRelPath.split('/');
    const folderName = segments[segments.length - 1];
    const parentRelPath = segments.slice(0, -1).join('/');

    const parentPageId =
      parentRelPath === ''
        ? project.notionParentPageId
        : await this.ensureFolderPage(project, parentRelPath);

    const pageId = await this.processor.createPage(parentPageId, folderName, [], undefined, folderRelPath);
    this.tracker.setFolderPageId(project.name, folderRelPath, pageId);
    logger.dim(`    [dir] ${folderRelPath}/ (new ID: ${pageId})`);
    return pageId;
  }

  /**
   * Synchronizes an entire project.
   * 1. Scans local files.
   * 2. For each file, compares local hash with tracked hash.
   * 3. Handles conflicts and bidirectional sync if enabled.
   * 4. Pushes changes to Notion or pulls from Notion accordingly.
   * 
   * @param project - The project configuration to sync.
   * @returns A summary of the synchronization results.
   */
  async syncProject(project: ProjectConfig): Promise<SyncResult> {
    const startTime = Date.now();
    const result: SyncResult = { created: 0, updated: 0, skipped: 0, errors: 0 };

    await this.tracker.load();

    const files = await this.scanner.scan(project);
    logger.dim(`  Found ${files.length} file(s) to process`);

    for (const file of files) {
      if (process.stdout.isTTY) {
        clearConsoleLine();
        process.stdout.write(`    ... evaluating ${file.relativePath}`);
      }
      try {
        const { content, hash } = await this.processor.readAndHash(file);
        const existingState = this.tracker.getState(project.name, file.relativePath);

        // Options additionnelles
        const { force, dryRun } = this.options;
        const actionPrefix = dryRun ? '[dry-run] ' : '';

        // Récupérer les métadonnées de la page Notion existante
        let notionLastEditedTime: string | undefined;
        let notionPageMissing = false;
        if (existingState) {
          try {
            const pageInfo = await getPage(this.processor['notionAccessToken'], existingState.notionPageId);
            if ('archived' in pageInfo && pageInfo.archived) {
              notionPageMissing = true;
            } else if ('last_edited_time' in pageInfo) {
              notionLastEditedTime = pageInfo.last_edited_time;
            }
          } catch (err: any) {
            // Si la page est supprimée (404), on la marquera comme manquante pour la recréer
            if (err.status === 404) {
              notionPageMissing = true;
            } else {
              logger.warn(`    ! Impossible de récupérer les infos Notion pour ${file.relativePath}`);
            }
          }
        }

        // --- Détection des états ---
        const needsCreate = !existingState || notionPageMissing;
        const needsUpdate =
          existingState != null && !notionPageMissing && (existingState.contentHash !== hash || this.options.force);

        const isLocalModified = needsCreate || (existingState && existingState.contentHash !== hash);
        const notionSavedTime = existingState?.notionLastEditedTime || existingState?.lastSyncedAt;

        let isNotionModified = false;
        if (notionLastEditedTime && notionSavedTime) {
          const apiTime = new Date(notionLastEditedTime).getTime();
          const savedTime = new Date(notionSavedTime).getTime();
          // On ajoute une tolérance de 1s au cas où notionSavedTime était basé sur lastSyncedAt (horloge locale)
          const tolerance = existingState?.notionLastEditedTime ? 0 : 1000;
          isNotionModified = apiTime > (savedTime + tolerance);
        }

        if (this.options.bidirectional) {
          logger.dim(`    [DEBUG] ${file.relativePath}:`);
          logger.dim(`      - Local Hash:  ${hash}`);
          logger.dim(`      - State Hash:  ${existingState?.contentHash}`);
          logger.dim(`      - Notion Time: ${notionLastEditedTime}`);
          logger.dim(`      - State Time:  ${notionSavedTime}`);
          logger.dim(`      - Results:     isNotionModified=${isNotionModified}, isLocalModified=${isLocalModified}`);

          if (isNotionModified && isLocalModified) {
            logger.warn(`      - [CONFLICT] Local and Notion both modified. Local wins by default.`);
          } else if (isNotionModified && !isLocalModified) {
            logger.success(`      - [DECISION] Notion is newer. PULL expected.`);
          } else if (!isNotionModified && isLocalModified) {
            logger.info(`      - [DECISION] Local is newer. PUSH expected.`);
          } else {
            logger.dim(`      - [DECISION] Up to date.`);
          }
        }

        // --- Cas: notion_newer_than_local (Synchronisation descendante) ---
        if (isNotionModified && !isLocalModified) {
          const isBidirectionalAllowed = this.options.bidirectional || project.syncDirection === 'bidirectional';

          if (!isBidirectionalAllowed) {
            logger.dim(`    [SKIP] ${file.relativePath} (Notion newer, but bidirectional sync is disabled)`);
            result.skipped++;
            continue;
          }

          logger.dim(`    ${actionPrefix}PULL: Notion has newer version for ${file.relativePath}`);
          if (!dryRun) {
            try {
              const mdContent = await this.processor.convertNotionToMarkdown(existingState.notionPageId);
              const savePath = file.absolutePath;
              await fs.writeFile(savePath, mdContent, 'utf-8');

              // Mettre à jour l'état tracking avec le hash du nouveau contenu fraîchement tiré
              const newHash = computeHash(mdContent);
              this.tracker.setState(project.name, file.relativePath, {
                ...existingState,
                contentHash: newHash,
                lastSyncedAt: new Date().toISOString(),
                notionLastEditedTime,
              });
              logger.success(`    [PULL] ${file.relativePath}`);
              result.updated++;
            } catch (err: any) {
              logger.error(`    x ${file.relativePath}: Failed to pull from Notion. ${(err as Error).message}`);
              result.errors++;
            }
          } else {
            result.updated++;
            logger.success(`    [PULL] ${file.relativePath} (Would pull from Notion)`);
          }
          continue;
        }

        // --- Cas: Conflit (Oversimplifié : on pousse par-dessus) ---
        if (isNotionModified && isLocalModified) {
          logger.warn(`    ! ${file.relativePath} modified locally AND on Notion. Overwriting Notion with local changes.`);
          // Comportement actuel: On écrase (Update Notion)
        }

        // Dry-run : afficher l'action prévue (CREATE / UPDATE / SKIP)
        if (dryRun) {
          const blocks = await this.processor.toNotionBlocks(file, content);
          const action = needsCreate ? 'PUSH-CREATE' : needsUpdate ? 'PUSH-UPDATE' : 'SKIP';
          logger.dim(`    ${actionPrefix}[${action}] ${file.relativePath} (${blocks.length} blocs)`);
          if (needsCreate) result.created++;
          else if (needsUpdate) result.updated++;
          else result.skipped++;
          continue;
        }

        // Skip les fichiers inchangés
        if (!needsCreate && !needsUpdate && !isNotionModified) {
          logger.dim(`    [SKIP] ${file.relativePath}`);
          result.skipped++;
          continue;
        }

        const blocks = await this.processor.toNotionBlocks(file, content);
        const title = file.filename;

        // Résoudre la page parente une seule fois (utile aussi pour le fallback recreate)
        const dirPath = path.dirname(file.relativePath).replace(/\\/g, '/');
        const parentPageId =
          dirPath === '.'
            ? project.notionParentPageId
            : await this.ensureFolderPage(project, dirPath);

        if (needsCreate) {
          const pageId = await this.processor.createPage(parentPageId, title, blocks, file.extension);

          let newNotionTime = new Date().toISOString();
          try {
            const pageInfo = await getPage(this.processor['notionAccessToken'], pageId);
            if ('last_edited_time' in pageInfo) newNotionTime = pageInfo.last_edited_time;
          } catch (e) { }

          this.tracker.setState(project.name, file.relativePath, {
            notionPageId: pageId,
            contentHash: hash,
            lastSyncedAt: new Date().toISOString(),
            notionLastEditedTime: newNotionTime,
            relativePath: file.relativePath,
            projectName: project.name,
          });
          logger.success(`    [PUSH] ${file.relativePath} (creates)`);
          result.created++;

        } else if (needsUpdate && existingState) {
          try {
            await this.processor.updatePage(existingState.notionPageId, title, blocks, file.extension);
          } catch (err) {
            if (!isArchivedError(err)) throw err;
            // La page a été archivée dans Notion → recréer
            logger.warn(`    ! ${file.relativePath} (archived in Notion, recreating...)`);
            const pageId = await this.processor.createPage(parentPageId, title, blocks, file.extension);
            this.tracker.setState(project.name, file.relativePath, {
              ...existingState,
              notionPageId: pageId,
              contentHash: hash,
              lastSyncedAt: new Date().toISOString(),
            });
            logger.success(`    [PUSH] ${file.relativePath} (recreated)`);
            result.updated++;
            continue;
          }

          let updatedNotionTime = new Date().toISOString();
          try {
            const pageInfo = await getPage(this.processor['notionAccessToken'], existingState.notionPageId);
            if ('last_edited_time' in pageInfo) updatedNotionTime = pageInfo.last_edited_time;
          } catch (e) { }

          this.tracker.setState(project.name, file.relativePath, {
            ...existingState,
            contentHash: hash,
            lastSyncedAt: new Date().toISOString(),
            notionLastEditedTime: updatedNotionTime,
          });
          logger.info(`    [PUSH] ${file.relativePath} (updates)`);
          result.updated++;
        }

      } catch (err) {
        logger.error(`    x ${file.relativePath}: ${(err as Error).message}`);
        result.errors++;
      }
    }

    if (process.stdout.isTTY) {
      clearConsoleLine();
    }

    if (!this.options.dryRun) {
      await this.tracker.persist();
    }

    const endTime = Date.now();
    result.durationMs = endTime - startTime;

    return result;
  }
}
