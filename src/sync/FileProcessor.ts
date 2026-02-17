import * as fs from 'fs/promises';
import { ScannedFile } from './FileScanner';
import { PageCreator } from '../notion/PageCreator';
import { MarkdownConverter } from '../converters/MarkdownConverter';
import { TextConverter } from '../converters/TextConverter';
import { JsonConverter } from '../converters/JsonConverter';
import { computeHash } from '../utils/hash';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

export class FileProcessor {
  private pageCreator: PageCreator;
  private markdownConverter: MarkdownConverter;
  private textConverter: TextConverter;
  private jsonConverter: JsonConverter;

  constructor(notionAccessToken: string) {
    this.pageCreator = new PageCreator(notionAccessToken);
    this.markdownConverter = new MarkdownConverter();
    this.textConverter = new TextConverter();
    this.jsonConverter = new JsonConverter();
  }

  async readAndHash(file: ScannedFile): Promise<{ content: string; hash: string }> {
    const content = await fs.readFile(file.absolutePath, 'utf-8');
    const hash = computeHash(content);
    return { content, hash };
  }

  toNotionBlocks(file: ScannedFile, content: string): BlockObjectRequest[] {
    switch (file.extension) {
      case 'md':
        return this.markdownConverter.convert(content);
      case 'txt':
        return this.textConverter.convert(content);
      case 'json':
        return this.jsonConverter.convert(content, file.filename);
      default:
        return this.textConverter.convert(content);
    }
  }

  async createPage(
    parentPageId: string,
    title: string,
    blocks: BlockObjectRequest[]
  ): Promise<string> {
    return this.pageCreator.create(parentPageId, title, blocks);
  }

  async updatePage(
    pageId: string,
    title: string,
    blocks: BlockObjectRequest[]
  ): Promise<void> {
    return this.pageCreator.update(pageId, title, blocks);
  }
}
