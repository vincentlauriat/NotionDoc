import * as fs from 'fs/promises';
import * as path from 'path';
import { ScannedFile } from './FileScanner';
import { PageCreator } from '../notion/PageCreator';
import { MarkdownConverter } from '../converters/MarkdownConverter';
import { TextConverter } from '../converters/TextConverter';
import { JsonConverter } from '../converters/JsonConverter';
import { NotionToMarkdownConverter } from '../converters/NotionToMarkdownConverter';
import { MediaProcessor } from './MediaProcessor';
import { computeHash } from '../utils/hash';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

export class FileProcessor {
  public readonly notionAccessToken: string;
  private pageCreator: PageCreator;
  private markdownConverter: MarkdownConverter;
  private textConverter: TextConverter;
  private jsonConverter: JsonConverter;
  private notionToMarkdownConverter: NotionToMarkdownConverter;
  private mediaProcessor: MediaProcessor;

  constructor(notionAccessToken: string) {
    this.notionAccessToken = notionAccessToken;
    this.pageCreator = new PageCreator(notionAccessToken);
    this.markdownConverter = new MarkdownConverter();
    this.textConverter = new TextConverter();
    this.jsonConverter = new JsonConverter();
    this.notionToMarkdownConverter = new NotionToMarkdownConverter(notionAccessToken);
    this.mediaProcessor = new MediaProcessor();
  }

  /**
   * Reads a file from disk and computes its SHA256 hash.
   * 
   * @param file - The file to process.
   * @returns A promise resolving to the content and its hash.
   */
  async readAndHash(file: ScannedFile): Promise<{ content: string; hash: string }> {
    const content = await fs.readFile(file.absolutePath, 'utf-8');
    const hash = computeHash(content);
    return { content, hash };
  }

  /**
   * Converts file content into Notion blocks based on its extension.
   * 
   * @param file - The scanned file metadata.
   * @param content - The raw string content of the file.
   * @returns An array of Notion block requests.
   */
  async toNotionBlocks(file: ScannedFile, content: string): Promise<BlockObjectRequest[]> {
    let contentBlocks: BlockObjectRequest[];
    switch (file.extension) {
      case 'md': {
        const processedMarkdown = await this.mediaProcessor.processMarkdown(
          content,
          path.dirname(file.absolutePath)
        );
        contentBlocks = this.markdownConverter.convert(processedMarkdown);
        break;
      }
      case 'txt':
        contentBlocks = this.textConverter.convert(content);
        break;
      case 'json':
        contentBlocks = this.jsonConverter.convert(content, file.filename);
        break;
      default:
        contentBlocks = this.textConverter.convert(content);
        break;
    }

    return [...this.getMetadataBlocks(file), ...contentBlocks];
  }

  async createPage(
    parentPageId: string,
    title: string,
    blocks: BlockObjectRequest[],
    extension?: string,
    folderRelPath?: string
  ): Promise<string> {
    const icon = extension ? this.getIconForExtension(extension) : '📁';
    const cover = this.getCoverForExtension(extension || 'folder');

    let finalBlocks = blocks;
    if (blocks.length === 0 && folderRelPath) {
      finalBlocks = this.getFolderMetadataBlocks(folderRelPath);
    }

    return this.pageCreator.create(parentPageId, title, finalBlocks, icon, cover);
  }

  async updatePage(
    pageId: string,
    title: string,
    blocks: BlockObjectRequest[],
    extension?: string,
    folderRelPath?: string
  ): Promise<void> {
    const icon = extension ? this.getIconForExtension(extension) : undefined;
    const cover = this.getCoverForExtension(extension || 'folder');

    let finalBlocks = blocks;
    if (blocks.length === 0 && folderRelPath) {
      finalBlocks = this.getFolderMetadataBlocks(folderRelPath);
    }

    return this.pageCreator.update(pageId, title, finalBlocks, icon, cover);
  }

  private getIconForExtension(extension: string): string {
    switch (extension.toLowerCase()) {
      case 'md': return '📝';
      case 'json': return '📦';
      case 'txt': return '📄';
      default: return '📄';
    }
  }

  private getCoverForExtension(extension: string): string {
    // Unsplash source IDs pour des images thématiques
    switch (extension.toLowerCase()) {
      case 'md': return 'https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=2000'; // Writing/Paper
      case 'json': return 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2000'; // Code/JSON
      case 'txt': return 'https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=2000'; // Notebook
      case 'folder': return 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2000'; // Office/Modern
      default: return 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2000'; // Office/Modern
    }
  }

  private getColorForExtension(extension: string): string {
    switch (extension.toLowerCase()) {
      case 'md': return 'blue_background';
      case 'json': return 'orange_background';
      case 'txt': return 'gray_background';
      default: return 'default';
    }
  }

  private getFolderMetadataBlocks(folderRelPath: string): BlockObjectRequest[] {
    const now = new Date().toLocaleString();
    return [
      {
        object: 'block',
        type: 'breadcrumb',
        breadcrumb: {},
      } as BlockObjectRequest,
      {
        object: 'block',
        type: 'callout',
        callout: {
          icon: { type: 'emoji', emoji: '📁' },
          color: 'gray_background',
          rich_text: [
            {
              type: 'text',
              text: {
                content: `Directory: ${folderRelPath}\nLast activity: ${now}`,
              },
              annotations: { italic: true },
            },
          ],
        },
      } as BlockObjectRequest,
      {
        object: 'block',
        type: 'divider',
        divider: {},
      } as BlockObjectRequest,
    ];
  }

  private getMetadataBlocks(file: ScannedFile): BlockObjectRequest[] {
    const now = new Date().toLocaleString();
    return [
      {
        object: 'block',
        type: 'breadcrumb',
        breadcrumb: {},
      } as BlockObjectRequest,
      {
        object: 'block',
        type: 'callout',
        callout: {
          icon: { type: 'emoji', emoji: this.getIconForExtension(file.extension) as any },
          color: this.getColorForExtension(file.extension) as any,
          rich_text: [
            {
              type: 'text',
              text: {
                content: `Source: ${file.relativePath}\nSynced: ${now}`,
              },
              annotations: { italic: true },
            },
          ],
        },
      } as BlockObjectRequest,
      {
        object: 'block',
        type: 'divider',
        divider: {},
      } as BlockObjectRequest,
    ];
  }

  async convertNotionToMarkdown(pageId: string): Promise<string> {
    return this.notionToMarkdownConverter.convertPageToMarkdown(pageId);
  }
}
