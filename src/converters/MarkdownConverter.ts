import { markdownToBlocks } from '@tryfabric/martian';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';
import { ColumnConverter } from './ColumnConverter';

export class MarkdownConverter {
  private columnConverter = new ColumnConverter();

  /**
   * Convertit du Markdown en blocs Notion via @tryfabric/martian.
   * Supporte : headings, paragraphes, listes, code, bold, italic,
   * links, images, tables, blockquotes, séparateurs horizontaux,
   * et les sections multi-colonnes (<!-- COLUMNS --> ... <!-- /COLUMNS -->).
   */
  convert(markdown: string): BlockObjectRequest[] {
    if (!markdown.trim()) {
      return [{
        object: 'block',
        type: 'paragraph',
        paragraph: { rich_text: [] },
      } as BlockObjectRequest];
    }

    const sanitized = this.sanitizeLinks(markdown);

    if (this.columnConverter.hasColumns(sanitized)) {
      return this.columnConverter.processMarkdown(sanitized, md => this.convertRaw(md));
    }

    return this.convertRaw(sanitized);
  }

  private convertRaw(markdown: string): BlockObjectRequest[] {
    if (!markdown.trim()) return [];
    return markdownToBlocks(markdown) as BlockObjectRequest[];
  }

  /**
   * Supprime les liens invalides pour l'API Notion :
   * - Ancres : [texte](#anchor) → texte
   * - Chemins relatifs : [texte](./path) ou [texte](../path) → texte
   * Les URLs absolues (https://, http://) sont conservées.
   */
  private sanitizeLinks(markdown: string): string {
    return markdown
      .replace(/\[([^\]]+)\]\(#[^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\(\.\.?\/[^)]*\)/g, '$1');
  }
}
