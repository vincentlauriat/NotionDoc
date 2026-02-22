import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

const HEADING_TYPES = new Set(['heading_1', 'heading_2', 'heading_3']);
const DEFAULT_MIN_HEADINGS = 3;

export class TocGenerator {
  /**
   * Retourne true si le contenu contient suffisamment de headings
   * pour justifier une table des matières.
   */
  shouldGenerate(blocks: BlockObjectRequest[], minHeadings: number = DEFAULT_MIN_HEADINGS): boolean {
    const headingCount = blocks.filter(b => b.type && HEADING_TYPES.has(b.type)).length;
    return headingCount >= minHeadings;
  }

  /**
   * Retourne les blocs TOC + divider à insérer en tête de page
   * (après les blocs de métadonnées existants).
   */
  generate(): BlockObjectRequest[] {
    return [
      {
        object: 'block',
        type: 'table_of_contents',
        table_of_contents: { color: 'default' },
      } as BlockObjectRequest,
      {
        object: 'block',
        type: 'divider',
        divider: {},
      } as BlockObjectRequest,
    ];
  }
}
