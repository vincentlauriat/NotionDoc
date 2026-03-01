import * as fs from 'fs';
import * as path from 'path';
import { SyncEngine } from './SyncEngine';
import { ProjectConfig, SyncResult } from '../config/types';
import { logger } from '../utils/logger';
import { ScannedFile } from './FileScanner';
import { notify } from '../utils/Notifier';
import fg from 'fast-glob';

export class WatchEngine {
    private syncEngine: SyncEngine;
    private watchers: Map<string, fs.FSWatcher> = new Map();
    private debouncers: Map<string, NodeJS.Timeout> = new Map();
    private isShuttingDown = false;

    constructor(syncEngine: SyncEngine) {
        this.syncEngine = syncEngine;
    }

    /**
     * Starts watching a project for changes.
     */
    async watchProject(project: ProjectConfig): Promise<void> {
        const sourcePath = path.resolve(project.sourcePath);

        if (this.watchers.has(project.name)) {
            logger.warn(`Already watching project: ${project.name}`);
            return;
        }

        logger.info(`👀 Monitoring project "${project.name}" in ${sourcePath}...`);
        logger.dim('    (Press Ctrl+C to stop)');

        try {
            const watcher = fs.watch(sourcePath, { recursive: true }, (eventType, filename) => {
                if (!filename || this.isShuttingDown) return;

                // filename is relative to sourcePath
                const relativePath = filename.replace(/\\/g, '/');
                const absolutePath = path.join(sourcePath, relativePath);

                this.handleFileChange(project, absolutePath, relativePath);
            });

            this.watchers.set(project.name, watcher);

            watcher.on('error', (err) => {
                logger.error(`Watcher error for project ${project.name}: ${err.message}`);
            });

        } catch (err: any) {
            logger.error(`Failed to start watcher for ${project.name}: ${err.message}`);
        }
    }

    /**
     * Handles a file change event with debouncing.
     */
    private handleFileChange(project: ProjectConfig, absolutePath: string, relativePath: string): void {
        // 1. Basic filtering by extension (optimization)
        const ext = path.extname(relativePath).slice(1).toLowerCase();
        const supportedExtensions = ['md', 'txt', 'json', 'csv', 'xlsx', 'xls', 'ods', 'pdf'];
        if (!supportedExtensions.includes(ext)) return;

        // 2. Debouncing
        const debounceKey = `${project.name}:${relativePath}`;
        if (this.debouncers.has(debounceKey)) {
            clearTimeout(this.debouncers.get(debounceKey)!);
        }

        const timeout = setTimeout(async () => {
            this.debouncers.delete(debounceKey);
            await this.triggerSync(project, absolutePath, relativePath);
        }, 1000); // 1s debounce

        this.debouncers.set(debounceKey, timeout);
    }

    /**
     * Triggers the actual sync for a single file.
     */
    private async triggerSync(project: ProjectConfig, absolutePath: string, relativePath: string): Promise<void> {
        // Double check if file still exists and matches patterns
        try {
            const stats = await fs.promises.stat(absolutePath);
            if (!stats.isFile()) return;

            // Verify if the file matches the project's ignore/include patterns
            // We use fast-glob.isDynamicPattern sparingly or just check if it's in a rescan
            // Better: check against project.filePatterns and project.exclude
            const isMatch = await this.checkMatch(project, relativePath);
            if (!isMatch) return;

            const ext = path.extname(relativePath).slice(1).toLowerCase();
            const filename = path.basename(relativePath, path.extname(relativePath));

            const scannedFile: ScannedFile = {
                absolutePath,
                relativePath,
                extension: ext,
                filename
            };

            const result: SyncResult = { created: 0, updated: 0, skipped: 0, archived: 0, errors: 0 };

            logger.info(`\n⚡ Change detected: ${relativePath}`);
            await this.syncEngine.syncFile(project, scannedFile, result);

            if (result.created > 0 || result.updated > 0) {
                // Persist tracker immediately in watch mode
                await this.syncEngine['tracker'].persist();
                const synced = result.created + result.updated;
                notify(
                  'NotionDoc',
                  `${synced} fichier${synced > 1 ? 's' : ''} synchronisé${synced > 1 ? 's' : ''} — ${project.name}`,
                  true
                );
            }
        } catch (err: any) {
            // File might have been deleted or inaccessible
            notify('NotionDoc', `Erreur lors de la sync : ${err?.message ?? 'erreur inconnue'}`, false);
        }
    }

    /**
     * Checks if a relative path matches project patterns and isn't excluded.
     */
    private async checkMatch(project: ProjectConfig, relativePath: string): Promise<boolean> {
        // Simple check: is the file included in the patterns and not in excludes?
        // We can use fg.isDynamicPattern etc but it's easier to just use fg on a small set
        const matches = await fg(project.filePatterns, {
            cwd: project.sourcePath,
            ignore: project.exclude || ['node_modules/**', 'dist/**', '.git/**', '_bmad/**'],
            onlyFiles: true
        });

        return matches.includes(relativePath);
    }

    /**
     * Stops all watchers.
     */
    stop(): void {
        this.isShuttingDown = true;
        for (const [name, watcher] of this.watchers) {
            watcher.close();
            logger.dim(`Stopped watching project: ${name}`);
        }
        this.watchers.clear();
        for (const timeout of this.debouncers.values()) {
            clearTimeout(timeout);
        }
        this.debouncers.clear();
    }
}
