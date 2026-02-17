import { markdownToBlocks } from '@tryfabric/martian';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

export class MarkdownConverter {
  /**
   * Convertit du Markdown en blocs Notion via @tryfabric/martian.
   * Supporte : headings, paragraphes, listes, code, bold, italic,
   * links, images, tables, blockquotes, séparateurs horizontaux.
   */
  convert(markdown: string): BlockObjectRequest[] {
    if (!markdown.trim()) {
      return [{
        object: 'block',
        type: 'paragraph',
        paragraph: { rich_text: [] },
      } as BlockObjectRequest];
    }
    return markdownToBlocks(this.sanitizeLinks(markdown)) as BlockObjectRequest[];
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
