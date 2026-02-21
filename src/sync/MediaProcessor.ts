import * as fs from 'fs/promises';
import * as path from 'path';
import { logger } from '../utils/logger';

export class MediaProcessor {
    private apiKey: string | undefined;
    private uploadCache: Map<string, string> = new Map(); // localPath -> remoteUrl

    constructor(apiKey?: string) {
        this.apiKey = apiKey || process.env.IMGBB_API_KEY;
    }

    /**
     * Scans markdown for local image references and replaces them with uploaded URLs.
     * @param markdown - The markdown content to process.
     * @param baseDir - The directory where the markdown file is located (for resolving relative paths).
     */
    async processMarkdown(markdown: string, baseDir: string): Promise<string> {
        if (!this.apiKey) {
            if (markdown.match(/!\[.*\]\(\.\/|\.\.\/|[^h][^t][^t][^p].*\.(png|jpg|jpeg|gif|webp|svg)\)/i)) {
                logger.warn('    ! Local images detected but IMGBB_API_KEY is missing. Images will not be displayed in Notion.');
            }
            return markdown;
        }

        // Regex for markdown images: ![alt](path)
        const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
        let processedMarkdown = markdown;
        const matches = Array.from(markdown.matchAll(imageRegex));

        for (const match of matches) {
            const [fullMatch, alt, imagePath] = match;

            // Skip absolute URLs
            if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
                continue;
            }

            const absolutePath = path.isAbsolute(imagePath)
                ? imagePath
                : path.resolve(baseDir, imagePath);

            try {
                await fs.access(absolutePath);
                const remoteUrl = await this.uploadImage(absolutePath);
                if (remoteUrl) {
                    processedMarkdown = processedMarkdown.replace(fullMatch, `![${alt}](${remoteUrl})`);
                    logger.dim(`    [media] Uploaded ${path.basename(imagePath)} -> ${remoteUrl}`);
                }
            } catch (err) {
                logger.warn(`    ! Could not access local image: ${imagePath} (resolved to: ${absolutePath})`);
            }
        }

        return processedMarkdown;
    }

    /**
     * Uploads a local image to ImgBB.
     * @param localPath - Absolute path to the local image.
     */
    private async uploadImage(localPath: string): Promise<string | null> {
        if (this.uploadCache.has(localPath)) {
            return this.uploadCache.get(localPath)!;
        }

        if (!this.apiKey) return null;

        try {
            const imageBuffer = await fs.readFile(localPath);
            const base64Image = imageBuffer.toString('base64');

            const formData = new URLSearchParams();
            formData.append('image', base64Image);

            const response = await fetch(`https://api.imgbb.com/1/upload?key=${this.apiKey}`, {
                method: 'POST',
                body: formData,
            });

            const result = await response.json() as any;

            if (result.success && result.data && result.data.url) {
                const url = result.data.url;
                this.uploadCache.set(localPath, url);
                return url;
            } else {
                logger.error(`    x ImgBB upload failed: ${result.error?.message || 'Unknown error'}`);
                return null;
            }
        } catch (err: any) {
            logger.error(`    x Error uploading image: ${err.message}`);
            return null;
        }
    }
}
