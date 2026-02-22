import * as fs from 'fs/promises';
import * as path from 'path';
import { ScannedFile } from './FileScanner';
import { PageCreator } from '../notion/PageCreator';
import { MarkdownConverter } from '../converters/MarkdownConverter';
import { TextConverter } from '../converters/TextConverter';
import { JsonConverter } from '../converters/JsonConverter';
import { NotionToMarkdownConverter } from '../converters/NotionToMarkdownConverter';
import { TocGenerator } from '../converters/TocGenerator';
import { TemplateManager } from '../templates/TemplateManager';
import { CsvConverter } from '../converters/CsvConverter';
import { ExcelConverter } from '../converters/ExcelConverter';
import { PdfConverter } from '../converters/PdfConverter';
import { MentionConverter } from '../converters/MentionConverter';
import { MediaProcessor } from './MediaProcessor';
import { computeHash, computeHashBuffer } from '../utils/hash';
import { ProjectConfig } from '../config/types';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

// Extensions nécessitant une lecture binaire (Buffer) plutôt que texte UTF-8
const BINARY_EXTENSIONS = new Set(['xlsx', 'xls', 'ods', 'pdf']);

export class FileProcessor {
  public readonly notionAccessToken: string;
  private pageCreator: PageCreator;
  private markdownConverter: MarkdownConverter;
  private textConverter: TextConverter;
  private jsonConverter: JsonConverter;
  private notionToMarkdownConverter: NotionToMarkdownConverter;
  private mediaProcessor: MediaProcessor;
  private tocGenerator: TocGenerator;
  private templateManager: TemplateManager;
  private csvConverter: CsvConverter;
  private excelConverter: ExcelConverter;
  private pdfConverter: PdfConverter;
  private mentionConverter: MentionConverter;

  constructor(notionAccessToken: string) {
    this.notionAccessToken = notionAccessToken;
    this.pageCreator = new PageCreator(notionAccessToken);
    this.markdownConverter = new MarkdownConverter();
    this.textConverter = new TextConverter();
    this.jsonConverter = new JsonConverter();
    this.notionToMarkdownConverter = new NotionToMarkdownConverter(notionAccessToken);
    this.mediaProcessor = new MediaProcessor();
    this.tocGenerator = new TocGenerator();
    this.templateManager = new TemplateManager();
    this.csvConverter = new CsvConverter();
    this.excelConverter = new ExcelConverter();
    this.pdfConverter = new PdfConverter();
    this.mentionConverter = new MentionConverter(notionAccessToken);
  }

  /**
   * Précharge la liste des utilisateurs workspace pour la résolution des mentions.
   * À appeler optionnellement avant la sync si des mentions @ sont attendues.
   */
  async loadUsers(): Promise<void> {
    await this.mentionConverter.loadUsers();
  }

  /**
   * Charge le fichier de templates associé au projet si configuré.
   * Doit être appelé une fois avant la sync du projet.
   */
  async loadTemplates(project: ProjectConfig): Promise<void> {
    if (project.templateFile) {
      await this.templateManager.load(project.templateFile, project.sourcePath);
    }
  }

  /**
   * Reads a file from disk and computes its SHA256 hash.
   * 
   * @param file - The file to process.
   * @returns A promise resolving to the content and its hash.
   */
  async readAndHash(file: ScannedFile): Promise<{ content: string; hash: string }> {
    if (BINARY_EXTENSIONS.has(file.extension)) {
      // Fichiers binaires : hash sur le Buffer, content = chaîne vide (non utilisé pour ces formats)
      const buffer = await fs.readFile(file.absolutePath);
      return { content: '', hash: computeHashBuffer(buffer) };
    }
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
  async toNotionBlocks(file: ScannedFile, content: string, project?: ProjectConfig): Promise<BlockObjectRequest[]> {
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
      case 'csv':
        contentBlocks = this.csvConverter.convert(content, file.filename);
        break;
      case 'xlsx':
      case 'xls':
      case 'ods': {
        const buffer = await fs.readFile(file.absolutePath);
        contentBlocks = this.excelConverter.convert(buffer, file.filename);
        break;
      }
      case 'pdf': {
        const buffer = await fs.readFile(file.absolutePath);
        contentBlocks = await this.pdfConverter.convert(buffer, file.filename);
        break;
      }
      default:
        contentBlocks = this.textConverter.convert(content);
        break;
    }

    const metadataBlocks = this.getMetadataBlocks(file);

    // Blocs de template (insérés avant le contenu, après les métadonnées)
    const templateName = project?.defaultTemplate;
    const templateBlocks = templateName
      ? this.templateManager.apply(templateName, {
          title: file.filename,
          filename: file.relativePath,
          date: new Date().toLocaleDateString(),
        })
      : [];

    // Table des matières (insérée après les métadonnées + template, avant le contenu)
    const tocBlocks =
      project?.enableToc && this.tocGenerator.shouldGenerate(contentBlocks, project.tocMinHeadings)
        ? this.tocGenerator.generate()
        : [];

    // Résolution des mentions @ dans les fichiers Markdown
    const finalContentBlocks =
      file.extension === 'md' && this.mentionConverter.hasMentions(content)
        ? this.mentionConverter.resolveMentionsInBlocks(contentBlocks)
        : contentBlocks;

    return [...metadataBlocks, ...templateBlocks, ...tocBlocks, ...finalContentBlocks];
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
      case 'csv': return '📊';
      case 'xlsx': return '📊';
      case 'pdf': return '📕';
      default: return '📄';
    }
  }

  private getCoverForExtension(extension: string): string {
    // Unsplash source IDs pour des images thématiques
    switch (extension.toLowerCase()) {
      case 'md': return 'https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=2000'; // Writing/Paper
      case 'json': return 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2000'; // Code/JSON
      case 'txt': return 'https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=2000'; // Notebook
      case 'csv':
      case 'xlsx': return 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?q=80&w=2000'; // Data/Chart
      case 'pdf': return 'https://images.unsplash.com/photo-1568667256549-094345857637?q=80&w=2000'; // Document
      case 'folder': return 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2000'; // Office/Modern
      default: return 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2000'; // Office/Modern
    }
  }

  private getColorForExtension(extension: string): string {
    switch (extension.toLowerCase()) {
      case 'md': return 'blue_background';
      case 'json': return 'orange_background';
      case 'txt': return 'gray_background';
      case 'csv':
      case 'xlsx': return 'green_background';
      case 'pdf': return 'red_background';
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

  async archivePage(pageId: string): Promise<void> {
    return this.pageCreator.archive(pageId);
  }
}
