import * as path from 'path';
import * as readline from 'readline';
import { ProjectConfig, SyncOptions, SyncResult } from '../config/types';
import { FileScanner, ScannedFile } from './FileScanner';
import { SyncTracker } from './SyncTracker';
import { FileProcessor } from './FileProcessor';
import { RenameDetector } from './RenameDetector';
import { CommentReader } from '../notion/CommentReader';
import { CommentConverter } from '../converters/CommentConverter';
import { logger, clearConsoleLine, isVerbose } from '../utils/logger';
import { getPage, getChildPages } from '../notion/NotionClient';
import * as fs from 'fs/promises';
import { computeHash } from '../utils/hash';
import { FileSyncState } from './SyncTracker';
import { SyncCheckpoint } from './SyncCheckpoint';
import { getSyncStatePath, getSyncStateBackupPath } from '../config/paths';

/**
 * Prompt interactif pour résoudre un conflit fichier local vs Notion.
 * Retourne 'local', 'notion' ou 'skip'.
 */
async function promptConflict(filePath: string): Promise<'local' | 'notion' | 'skip'> {
  if (!process.stdin.isTTY) return 'local';

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(
      `\n  Conflit sur ${filePath}\n  [L]ocal / [N]otion / [S]kip ? (L) `,
      answer => {
        rl.close();
        const a = answer.trim().toLowerCase();
        if (a === 'n' || a === 'notion') resolve('notion');
        else if (a === 's' || a === 'skip') resolve('skip');
        else resolve('local');
      }
    );
  });
}

function isArchivedError(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  if (e?.code !== 'validation_error') return false;
  const msg = (e?.message ?? '').toLowerCase();
  return msg.includes('archived') || msg.includes('archived ancestor');
}

function isCommentPermissionError(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  return e?.code === 'restricted_resource' ||
    (e?.message ?? '').toLowerCase().includes('insufficient permissions');
}

export class SyncEngine {
  private scanner: FileScanner;
  private tracker: SyncTracker;
  private processor: FileProcessor;
  private renameDetector: RenameDetector;
  private commentReader: CommentReader;
  private commentConverter: CommentConverter;
  private options: SyncOptions;
  // Chemins de fichiers renommés nécessitant une mise à jour du titre Notion
  private renamedTitlePaths = new Set<string>();
  private checkpoint = new SyncCheckpoint();

  private async appendNewCommentsIfAny(
    project: ProjectConfig,
    file: ScannedFile,
    existingState: FileSyncState,
    notionLastEditedTime?: string
  ): Promise<boolean> {
    if (this.options.withComments && file.extension !== 'md') {
      logger.dim(`    [COMMENTS-SKIP] ${file.relativePath}: only .md files support comment sync`);
      return false;
    }
    if (!this.options.withComments) return false;

    const localContent = await fs.readFile(file.absolutePath, 'utf-8').catch(() => '');
    const existingIds = this.commentConverter.extractExistingCommentIds(localContent);
    logger.info(`    [COMMENTS] Fetching comments for ${file.relativePath} (page: ${existingState.notionPageId})`);
    const comments = await this.commentReader.getComments(existingState.notionPageId);
    logger.dim(`    [COMMENTS] API returned ${comments.length} comment(s) on page`);
    if (comments.length === 0) {
      logger.dim(`    [COMMENTS] No comments found on Notion page for ${file.relativePath}`);
      return false;
    }

    const newComments = this.commentConverter.filterNewComments(comments, existingIds);
    if (newComments.length === 0) {
      logger.dim(`    [COMMENTS] All ${comments.length} comment(s) already in local file`);
      return false;
    }

    const updatedContent = this.commentConverter.applyNewComments(localContent, newComments);
    await fs.writeFile(file.absolutePath, updatedContent, 'utf-8');

    this.tracker.setState(project.name, file.relativePath, {
      ...existingState,
      contentHash: computeHash(updatedContent),
      lastSyncedAt: new Date().toISOString(),
      notionLastEditedTime: notionLastEditedTime ?? existingState.notionLastEditedTime,
    });

    logger.info(`    [COMMENTS] ${newComments.length} new comment(s) appended to ${file.relativePath}`);
    return true;
  }

  private sanitizeFilename(title: string): string {
    return (title || 'untitled')
      .replace(/[/\\?%*:|"<>]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200) || 'untitled';
  }

  /**
   * Tire depuis Notion les pages qui n'ont pas encore de fichier local correspondant.
   * Activé uniquement en mode bidirectionnel.
   */
  private async pullNotionOrphans(project: ProjectConfig, result: SyncResult): Promise<void> {
    const isBidirectionalAllowed = this.options.bidirectional || project.syncDirection === 'bidirectional';
    if (!isBidirectionalAllowed) return;

    const childPages = await getChildPages(this.processor['notionAccessToken'], project.notionParentPageId);
    if (childPages.length === 0) return;

    // Construire l'ensemble de tous les pageIds déjà trackés (fichiers + dossiers)
    const knownFilePageIds = new Set(this.tracker.getProjectStates(project.name).map(s => s.notionPageId));
    const knownFolderPageIds = this.tracker.getFolderPageIds(project.name);
    const knownPageIds = new Set([...knownFilePageIds, ...knownFolderPageIds]);

    const orphanPages = childPages.filter(p => !knownPageIds.has(p.id));
    if (orphanPages.length === 0) {
      logger.dim(`  [PULL-NEW] Aucune nouvelle page Notion à rapatrier`);
      return;
    }

    logger.info(`  [PULL-NEW] ${orphanPages.length} nouvelle(s) page(s) Notion sans fichier local`);

    for (const page of orphanPages) {
      const safeTitle = this.sanitizeFilename(page.title);
      let relativePath = `${safeTitle}.md`;
      let absolutePath = path.join(project.sourcePath, relativePath);

      // Éviter d'écraser un fichier existant non tracké
      try {
        await fs.access(absolutePath);
        relativePath = `${safeTitle}-${page.id.slice(0, 8)}.md`;
        absolutePath = path.join(project.sourcePath, relativePath);
      } catch { /* fichier absent, on peut créer */ }

      if (this.options.dryRun) {
        logger.success(`    [dry-run] [PULL-NEW] ${relativePath} (depuis Notion : "${page.title}")`);
        result.created++;
        continue;
      }

      try {
        const mdContent = await this.processor.convertNotionToMarkdown(page.id);
        await fs.mkdir(path.dirname(absolutePath), { recursive: true });
        await fs.writeFile(absolutePath, mdContent, 'utf-8');

        let notionTime = new Date().toISOString();
        try {
          const pageInfo = await getPage(this.processor['notionAccessToken'], page.id);
          if ('last_edited_time' in pageInfo) notionTime = pageInfo.last_edited_time;
        } catch { /* ignore */ }

        this.tracker.setState(project.name, relativePath, {
          notionPageId: page.id,
          contentHash: computeHash(mdContent),
          lastSyncedAt: new Date().toISOString(),
          notionLastEditedTime: notionTime,
          relativePath,
          projectName: project.name,
        });

        logger.success(`    [PULL-NEW] ${relativePath} (depuis Notion : "${page.title}")`);
        result.created++;
      } catch (err: any) {
        logger.error(`    x Impossible de rapatrier "${page.title}" : ${err.message}`);
        result.errors++;
      }
    }
  }

  /**
   * @param accessToken - The Notion access token.
   * @param options - Global synchronization options.
   */
  constructor(accessToken: string, options: SyncOptions) {
    this.scanner = new FileScanner();
    const statePath = getSyncStatePath(options.workspaceId);
    const backupPath = getSyncStateBackupPath(options.workspaceId);
    this.tracker = new SyncTracker(statePath, backupPath);
    this.processor = new FileProcessor(accessToken);
    this.renameDetector = new RenameDetector();
    this.commentReader = new CommentReader(accessToken);
    this.commentConverter = new CommentConverter();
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
            await this.processor.updatePage(existing, folderName, [], undefined, folderRelPath, project.accentColor);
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

    const pageId = await this.processor.createPage(parentPageId, folderName, [], undefined, folderRelPath, project.accentColor);
    this.tracker.setFolderPageId(project.name, folderRelPath, pageId);
    logger.dim(`    [dir] ${folderRelPath}/ (new ID: ${pageId})`);
    return pageId;
  }

  /**
   * Synchronizes an entire project.
   * 1. Detects file renames/moves before the main loop.
   * 2. Scans local files.
   * 3. For each file, compares local hash with tracked hash and Notion last-edited time.
   * 4. Pushes (create/update) or pulls from Notion depending on which side is newer.
   * 5. Archives orphan Notion pages for locally deleted files (unless `noArchive` or `pullOnly`).
   * 6. In bidirectional mode, pulls Notion pages that have no local counterpart.
   *
   * @param project - The project configuration to sync.
   * @returns A summary of the synchronization results.
   */
  async syncProject(project: ProjectConfig): Promise<SyncResult> {
    const startTime = Date.now();
    const result: SyncResult = { created: 0, updated: 0, skipped: 0, archived: 0, errors: 0 };

    // Checkpoint : charger et signaler reprise si applicable
    await this.checkpoint.load();
    if (this.checkpoint.hasIncompleteCheckpoint(project.name)) {
      const cp = this.checkpoint.get()!;
      logger.warn(`  Reprise d'une sync interrompue (${cp.processed.length} fichier(s) déjà traités).`);
    } else {
      await this.checkpoint.start(project.name);
    }

    await this.tracker.load();
    await this.processor.loadTemplates(project);

    let files = await this.scanner.scan(project);

    // Filtre par fichier cible si --file est fourni
    if (this.options.targetFile) {
      files = files.filter(f => f.absolutePath === this.options.targetFile);
      if (files.length === 0) {
        logger.warn(`  ! Target file not found in project scan: ${this.options.targetFile}`);
      }
    }

    logger.dim(`  Found ${files.length} file(s) to process`);

    if (files.some(f => f.extension === 'md')) {
      await this.processor.loadUsers();
    }

    const scannedPaths = new Set(files.map(f => f.relativePath));

    // Détection des renommages/déplacements avant la boucle principale
    this.renamedTitlePaths.clear();
    const trackedStatesBeforeSync = this.tracker.getProjectStates(project.name);
    const orphanCandidates = trackedStatesBeforeSync.filter(s => !scannedPaths.has(s.relativePath));
    const newFileCandidates = files.filter(f => !this.tracker.getState(project.name, f.relativePath));

    if (orphanCandidates.length > 0 && newFileCandidates.length > 0) {
      const renames = await this.renameDetector.detectRenames(orphanCandidates, newFileCandidates, project.sourcePath);
      for (const rename of renames) {
        const oldState = this.tracker.getState(project.name, rename.orphanPath);
        if (!oldState) continue;
        // Transférer l'état vers le nouveau chemin
        this.tracker.setState(project.name, rename.newPath, {
          ...oldState,
          relativePath: rename.newPath,
        });
        this.tracker.removeState(project.name, rename.orphanPath);
        // Si le nom a changé, forcer une mise à jour du titre Notion
        if (rename.titleChanged) {
          this.renamedTitlePaths.add(rename.newPath);
        }
        const confidence = `${(rename.confidence * 100).toFixed(0)}%`;
        logger.info(`  [RENAME] ${rename.orphanPath} → ${rename.newPath} (${confidence})`);
      }
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // Skip les fichiers déjà traités lors d'une reprise de checkpoint
      if (!this.options.dryRun && this.checkpoint.wasProcessed(file.relativePath)) {
        logger.dim(`    [CHECKPOINT-SKIP] ${file.relativePath} (already processed)`);
        result.skipped++;
        continue;
      }
      await this.syncFile(project, file, result, i + 1, files.length);
      if (!this.options.dryRun) {
        await this.checkpoint.markProcessed(file.relativePath);
      }
    }

    // Gestion des orphelins (fichiers supprimés localement)
    const trackedStates = this.tracker.getProjectStates(project.name);
    const orphans = trackedStates.filter(state => !scannedPaths.has(state.relativePath));

    const shouldArchive = project.autoArchiveOrphans !== false && !this.options.noArchive && !this.options.pullOnly;

    if (orphans.length > 0) {
      if (!shouldArchive) {
        logger.dim(`  Found ${orphans.length} orphaned file(s) — archiving disabled (autoArchiveOrphans: false)`);
      } else {
        logger.info(`  Found ${orphans.length} orphaned file(s) to archive`);
        for (const orphan of orphans) {
          if (this.options.dryRun) {
            logger.success(`    [dry-run] [ARCHIVE] ${orphan.relativePath} (Would archive page ${orphan.notionPageId})`);
            result.archived++;
          } else {
            try {
              await this.processor.archivePage(orphan.notionPageId);
              this.tracker.removeState(project.name, orphan.relativePath);
              logger.success(`    [ARCHIVE] ${orphan.relativePath}`);
              result.archived++;
            } catch (err: any) {
              logger.error(`    x ${orphan.relativePath}: Failed to archive. ${err.message}`);
              result.errors++;
            }
          }
        }
      }
    }

    // Rapatrier les pages Notion sans fichier local (mode bidirectionnel)
    await this.pullNotionOrphans(project, result);

    if (process.stdout.isTTY) {
      clearConsoleLine();
    }

    if (!this.options.dryRun) {
      await this.tracker.persist();
      await this.checkpoint.complete();
    }

    const endTime = Date.now();
    result.durationMs = endTime - startTime;

    return result;
  }

  /**
   * Synchronise un seul fichier local avec sa page Notion correspondante.
   * Détermine l'action à effectuer (PUSH-CREATE, PUSH-UPDATE, PULL, SKIP) en comparant
   * le hash local, l'état tracké et la date de dernière modification Notion.
   *
   * En mode `pullOnly` (commande `export`), les opérations PUSH sont silencieusement ignorées.
   *
   * @param project - Configuration du projet en cours de sync.
   * @param file - Fichier local à synchroniser.
   * @param result - Compteurs de résultats à incrémenter.
   * @param current - Position courante dans la liste (pour la barre de progression TTY).
   * @param total - Nombre total de fichiers (pour la barre de progression TTY).
   */
  async syncFile(project: ProjectConfig, file: ScannedFile, result: SyncResult, current?: number, total?: number): Promise<void> {
    if (process.stdout.isTTY && !this.options.dryRun && current !== undefined && total !== undefined) {
      const BAR_WIDTH = 20;
      const pct = total > 0 ? current / total : 0;
      const filled = Math.floor(pct * BAR_WIDTH);
      const arrow = filled < BAR_WIDTH ? '>' : '';
      const empty = BAR_WIDTH - filled - (arrow ? 1 : 0);
      const bar = `[${'='.repeat(filled)}${arrow}${' '.repeat(empty)}]`;
      const name = file.relativePath.length > 40 ? '...' + file.relativePath.slice(-37) : file.relativePath;
      process.stdout.write(`\r  ${bar} ${current}/${total} ${name}`);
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
        logger.debug(`    [API] getPage(${existingState.notionPageId}) pour ${file.relativePath}`);
        try {
          const pageInfo = await getPage(this.processor['notionAccessToken'], existingState.notionPageId);
          if ('archived' in pageInfo && pageInfo.archived) {
            notionPageMissing = true;
            logger.debug(`    [API] Page archivée — sera recréée`);
          } else if ('last_edited_time' in pageInfo) {
            notionLastEditedTime = pageInfo.last_edited_time;
            logger.debug(`    [API] last_edited_time = ${notionLastEditedTime}`);
          }
        } catch (err: any) {
          // Si la page est supprimée (404), on la marquera comme manquante pour la recréer
          if (err.status === 404) {
            notionPageMissing = true;
            logger.debug(`    [API] Page introuvable (404) — sera recréée`);
          } else {
            logger.warn(`    ! Impossible de récupérer les infos Notion pour ${file.relativePath}`);
            if (isVerbose() && err.stack) logger.debug(`    [STACK] ${err.stack}`);
          }
        }
      }

      // --- Détection des états ---
      const needsCreate = !existingState || notionPageMissing;
      const titleUpdateForRename = this.renamedTitlePaths.has(file.relativePath);
      const needsUpdate =
        existingState != null && !notionPageMissing &&
        (existingState.contentHash !== hash || this.options.force || titleUpdateForRename);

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

      if (this.options.verbose) {
        logger.debug(`    [DEBUG] ${file.relativePath}:`);
        logger.debug(`      - Local Hash:  ${hash}`);
        logger.debug(`      - State Hash:  ${existingState?.contentHash ?? '(none)'}`);
        logger.debug(`      - Notion Page: ${existingState?.notionPageId ?? '(none)'}`);
        logger.debug(`      - Notion Time: ${notionLastEditedTime ?? '(none)'}`);
        logger.debug(`      - State Time:  ${notionSavedTime ?? '(none)'}`);
        logger.debug(`      - needsCreate=${needsCreate}, needsUpdate=${needsUpdate}`);
        logger.debug(`      - isNotionModified=${isNotionModified}, isLocalModified=${isLocalModified}`);

        if (isNotionModified && isLocalModified) {
          logger.warn(`      - [CONFLICT] Local and Notion both modified. Local wins by default.`);
        } else if (isNotionModified && !isLocalModified) {
          logger.debug(`      - [DECISION] Notion is newer. PULL expected.`);
        } else if (!isNotionModified && isLocalModified) {
          logger.debug(`      - [DECISION] Local is newer. PUSH expected.`);
        } else {
          logger.debug(`      - [DECISION] Up to date.`);
        }
      }

      // --- Cas: notion_newer_than_local (Synchronisation descendante) ---
      if (isNotionModified && !isLocalModified) {
        const isBidirectionalAllowed = this.options.bidirectional || project.syncDirection === 'bidirectional';

        if (!isBidirectionalAllowed) {
          // Sans bidirectionnel, on ne tire pas le contenu mais on récupère quand même les commentaires
          if (!dryRun && this.options.withComments) {
            try {
              const appended = await this.appendNewCommentsIfAny(project, file, existingState, notionLastEditedTime);
              if (appended) {
                result.updated++;
                return;
              }
            } catch (err: any) {
              if (isCommentPermissionError(err)) {
                logger.warn(`    ! Comments sync disabled for ${file.relativePath}: token lacks permission for Notion comments endpoint.`);
              } else {
                logger.warn(`    ! Could not sync comments for ${file.relativePath}: ${err.message}`);
              }
            }
          }
          logger.dim(`    [SKIP] ${file.relativePath} (Notion newer, but bidirectional sync is disabled)`);
          result.skipped++;
          return;
        }

        logger.dim(`    ${actionPrefix}PULL: Notion has newer version for ${file.relativePath}`);
        if (!dryRun) {
          try {
            let mdContent = await this.processor.convertNotionToMarkdown(existingState.notionPageId);

            // Sync des commentaires Notion → local si activée
            if (this.options.withComments && file.extension === 'md') {
              try {
                logger.dim(`    [COMMENTS] Fetching comments for ${file.relativePath} (page: ${existingState.notionPageId})`);
                const comments = await this.commentReader.getComments(existingState.notionPageId);
                if (comments.length > 0) {
                  const existingContent = await fs.readFile(file.absolutePath, 'utf-8').catch(() => '');
                  const existingIds = this.commentConverter.extractExistingCommentIds(existingContent);
                  const newComments = this.commentConverter.filterNewComments(comments, existingIds);
                  if (newComments.length > 0) {
                    mdContent = this.commentConverter.applyNewComments(mdContent, newComments);
                    logger.dim(`    [COMMENTS] ${newComments.length} new comment(s) applied to ${file.relativePath}`);
                  } else {
                    logger.dim(`    [COMMENTS] All ${comments.length} comment(s) already in local file`);
                  }
                } else {
                  logger.dim(`    [COMMENTS] No comments found on Notion page for ${file.relativePath}`);
                }
              } catch (err: any) {
                if (isCommentPermissionError(err)) {
                  logger.warn(
                    `    ! Comments sync disabled for ${file.relativePath}: ` +
                    `token lacks permission for Notion comments endpoint.`
                  );
                } else {
                  logger.warn(`    ! Could not fetch comments for ${file.relativePath}: ${err.message}`);
                }
              }
            }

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
        return;
      }

      // --- Cas: Conflit (local ET Notion modifiés) ---
      if (isNotionModified && isLocalModified && !needsCreate) {
        const mode = this.options.conflictMode ?? 'local';
        let resolution: 'local' | 'notion' | 'skip';

        if (mode === 'interactive') {
          resolution = await promptConflict(file.relativePath);
        } else {
          resolution = mode;
        }

        if (resolution === 'skip') {
          logger.warn(`    [CONFLICT-SKIP] ${file.relativePath}`);
          result.skipped++;
          return;
        }

        if (resolution === 'notion') {
          logger.warn(`    [CONFLICT] ${file.relativePath} → Notion wins, pulling from Notion.`);
          if (!dryRun && existingState) {
            const mdContent = await this.processor.convertNotionToMarkdown(existingState.notionPageId);
            await fs.writeFile(file.absolutePath, mdContent, 'utf-8');
            const newHash = computeHash(mdContent);
            this.tracker.setState(project.name, file.relativePath, {
              ...existingState,
              contentHash: newHash,
              notionLastEditedTime: notionLastEditedTime ?? existingState.notionLastEditedTime,
              lastSyncedAt: new Date().toISOString(),
            });
          }
          result.updated++;
          return;
        }

        // resolution === 'local' : on pousse les modifications locales (fall-through)
        logger.warn(`    [CONFLICT] ${file.relativePath} modified locally AND on Notion. Local wins.`);
      }

      // Mode export (pull-only) : skip toutes les opérations de push
      if (this.options.pullOnly) {
        logger.dim(`    [SKIP-PUSH] ${file.relativePath} (export mode: local push disabled)`);
        result.skipped++;
        return;
      }

      // Dry-run : afficher l'action prévue (CREATE / UPDATE / SKIP)
      if (dryRun) {
        const blocks = await this.processor.toNotionBlocks(file, content, project);
        const action = needsCreate ? 'PUSH-CREATE' : needsUpdate ? 'PUSH-UPDATE' : 'SKIP';
        logger.dim(`    ${actionPrefix}[${action}] ${file.relativePath} (${blocks.length} blocs)`);
        if (needsCreate) result.created++;
        else if (needsUpdate) result.updated++;
        else result.skipped++;
        return;
      }

      // Skip les fichiers inchangés
      if (!needsCreate && !needsUpdate && !isNotionModified) {
        if (!dryRun && existingState) {
          try {
            const appended = await this.appendNewCommentsIfAny(project, file, existingState, notionLastEditedTime);
            if (appended) {
              result.updated++;
              return;
            }
          } catch (err: any) {
            if (isCommentPermissionError(err)) {
              logger.warn(
                `    ! Comments sync disabled for ${file.relativePath}: ` +
                `token lacks permission for Notion comments endpoint.`
              );
            } else {
              logger.warn(`    ! Could not sync comments for ${file.relativePath}: ${err.message}`);
            }
          }
        }
        logger.dim(`    [SKIP] ${file.relativePath}`);
        result.skipped++;
        return;
      }

      const blocks = await this.processor.toNotionBlocks(file, content, project);
      const overrides = this.processor.getFileOverrides(file, content);
      const title = overrides.title ?? file.filename;
      const resolvedAccentColor = overrides.accentColor ?? project.accentColor;

      // Résoudre la page parente une seule fois (utile aussi pour le fallback recreate)
      const dirPath = path.dirname(file.relativePath).replace(/\\/g, '/');
      const parentPageId =
        dirPath === '.'
          ? project.notionParentPageId
          : await this.ensureFolderPage(project, dirPath);

      if (needsCreate) {
        const pageId = await this.processor.createPage(parentPageId, title, blocks, file.extension, undefined, resolvedAccentColor);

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
          await this.processor.updatePage(existingState.notionPageId, title, blocks, file.extension, undefined, resolvedAccentColor);
        } catch (err) {
          if (!isArchivedError(err)) throw err;
          // La page a été archivée dans Notion → recréer
          logger.warn(`    ! ${file.relativePath} (archived in Notion, recreating...)`);
          const pageId = await this.processor.createPage(parentPageId, title, blocks, file.extension, undefined, resolvedAccentColor);
          this.tracker.setState(project.name, file.relativePath, {
            ...existingState,
            notionPageId: pageId,
            contentHash: hash,
            lastSyncedAt: new Date().toISOString(),
          });
          logger.success(`    [PUSH] ${file.relativePath} (recreated)`);
          result.updated++;
          return;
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

        // Récupérer les commentaires Notion après le push si activé
        if (this.options.withComments) {
          try {
            const updatedState = this.tracker.getState(project.name, file.relativePath);
            if (updatedState) {
              await this.appendNewCommentsIfAny(project, file, updatedState, updatedNotionTime);
            }
          } catch (err: any) {
            if (isCommentPermissionError(err)) {
              logger.warn(`    ! Comments sync disabled for ${file.relativePath}: insufficient permissions`);
            } else {
              logger.warn(`    ! Could not sync comments for ${file.relativePath}: ${err.message}`);
            }
          }
        }
      }

    } catch (err) {
      logger.error(`    x ${file.relativePath}: ${(err as Error).message}`);
      if (isVerbose() && (err as Error).stack) {
        logger.debug(`    [STACK] ${(err as Error).stack}`);
      }
      result.errors++;
    }
  }
}
