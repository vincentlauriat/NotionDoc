import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

// Limite Notion pour les blocs de code
const MAX_CODE_BLOCK_LENGTH = 1900;

export class JsonConverter {
  /**
   * Convertit un fichier .json en blocs Notion.
   * - Heading avec le nom du fichier
   * - Si tableau d'objets plats → table Notion
   * - Sinon → bloc(s) code JSON formaté
   */
  convert(jsonContent: string, filename: string): BlockObjectRequest[] {
    const blocks: BlockObjectRequest[] = [];

    try {
      const parsed = JSON.parse(jsonContent) as unknown;

      if (Array.isArray(parsed) && parsed.length > 0 && this.isArrayOfFlatObjects(parsed)) {
        // Tableau d'objets plats → table Notion
        const tableBlocks = this.toTable(parsed as Record<string, unknown>[]);
        blocks.push(...tableBlocks);
      } else {
        // Fallback : bloc(s) code JSON formaté
        const formatted = JSON.stringify(parsed, null, 2);
        const chunks = this.chunkString(formatted, MAX_CODE_BLOCK_LENGTH);
        for (const chunk of chunks) {
          blocks.push({
            object: 'block',
            type: 'code',
            code: {
              language: 'json',
              rich_text: [{ type: 'text', text: { content: chunk } }],
            },
          } as BlockObjectRequest);
        }
      }
    } catch {
      // JSON invalide → affichage brut avec avertissement
      blocks.push({
        object: 'block',
        type: 'callout',
        callout: {
          icon: { type: 'emoji', emoji: '⚠️' },
          rich_text: [{
            type: 'text',
            text: { content: 'Invalid JSON – displaying raw content' },
          }],
        },
      } as BlockObjectRequest);

      const chunks = this.chunkString(jsonContent, MAX_CODE_BLOCK_LENGTH);
      for (const chunk of chunks) {
        blocks.push({
          object: 'block',
          type: 'code',
          code: {
            language: 'plain text',
            rich_text: [{ type: 'text', text: { content: chunk } }],
          },
        } as BlockObjectRequest);
      }
    }

    return blocks;
  }

  private isArrayOfFlatObjects(arr: unknown[]): boolean {
    return arr.every(item =>
      typeof item === 'object' &&
      item !== null &&
      !Array.isArray(item) &&
      Object.values(item as Record<string, unknown>).every(
        v => typeof v !== 'object' || v === null
      )
    );
  }

  private toTable(data: Record<string, unknown>[]): BlockObjectRequest[] {
    if (data.length === 0) return [];

    const headers = Object.keys(data[0]);
    const allRows = data.map(row => headers.map(h => String(row[h] ?? '')));

    // Notion limite les blocs 'table' à 100 enfants (lignes).
    // On garde 1 ligne pour le header, donc 99 lignes de données par tableau.
    const CHUNK_SIZE = 99;
    const tableBlocks: BlockObjectRequest[] = [];

    for (let i = 0; i < allRows.length; i += CHUNK_SIZE) {
      const chunk = allRows.slice(i, i + CHUNK_SIZE);

      tableBlocks.push({
        object: 'block',
        type: 'table',
        table: {
          table_width: headers.length,
          has_column_header: true,
          has_row_header: false,
          children: [
            // Header row
            {
              object: 'block',
              type: 'table_row',
              table_row: {
                cells: headers.map(h => [{ type: 'text', text: { content: h } }]),
              },
            },
            // Data rows
            ...chunk.map(row => ({
              object: 'block',
              type: 'table_row',
              table_row: {
                cells: row.map(cell => [{ type: 'text', text: { content: cell } }]),
              },
            })),
          ],
        },
      } as any);
    }

    return tableBlocks;
  }

  private chunkString(str: string, size: number): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < str.length; i += size) {
      chunks.push(str.slice(i, i + size));
    }
    return chunks;
  }
}
