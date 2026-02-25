import { markdownToBlocks } from '@tryfabric/martian';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';
import { ColumnConverter } from './ColumnConverter';
import { convertFootnotes } from './FootnoteConverter';
import { extractAdvancedBlocks, mergeSegments } from './AdvancedBlockConverter';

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

    // 1. Extraction des notes de bas de page
    const { body: withoutFootnotes, footnoteBlocks } = convertFootnotes(markdown);

    // 2. Extraction des blocs avancés (alerts, equations, toggles)
    const segments = extractAdvancedBlocks(withoutFootnotes);

    // 3. Conversion finale (martian + colonnes) pour chaque segment textuel
    const contentBlocks = mergeSegments(segments, md => {
      const preprocessed = this.preprocessInlineMarkdown(md);
      const sanitized = this.sanitizeLinks(preprocessed);
      if (this.columnConverter.hasColumns(sanitized)) {
        return this.columnConverter.processMarkdown(sanitized, raw => this.convertRaw(raw));
      }
      return this.convertRaw(sanitized);
    });

    return [...contentBlocks, ...footnoteBlocks];
  }

  private convertRaw(markdown: string): BlockObjectRequest[] {
    if (!markdown.trim()) return [];
    return markdownToBlocks(markdown) as BlockObjectRequest[];
  }

  /**
   * Prétraite les syntaxes inline non supportées nativement par martian :
   * - `^texte^` (superscript) → ``^texte^`` (code inline, rendu visuel)
   * - `~texte~` (subscript, hors ~~barré~~) → ``~texte~`` (code inline, rendu visuel)
   * Le ~~strikethrough~~ GFM est déjà géré par martian.
   */
  private preprocessInlineMarkdown(markdown: string): string {
    // Superscript : ^texte^ (ne pas toucher aux balises HTML ou code blocks)
    let result = markdown.replace(/(?<![`\\])\^([^^\n`]+)\^/g, '`^$1^`');
    // Subscript : ~texte~ mais pas ~~barré~~ ni `~code~`
    result = result.replace(/(?<!~)~(?!~)([^~\n`]+)~(?!~)/g, '`~$1~`');
    return result;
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
