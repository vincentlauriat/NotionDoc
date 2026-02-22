import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

// Nombre max de lignes par bloc table Notion (limite : 100 enfants - 1 header)
const MAX_ROWS_PER_TABLE = 99;

/**
 * Convertit du contenu CSV en blocs Notion table.
 * - Parser CSV minimal : gestion des guillemets, virgules, sauts de ligne dans les cellules
 * - Si le CSV dépasse 99 lignes, plusieurs tables sont créées avec un sous-titre
 */
export class CsvConverter {
  convert(content: string, filename: string): BlockObjectRequest[] {
    const blocks: BlockObjectRequest[] = [];
    const { headers, rows } = this.parseCSV(content);

    if (headers.length === 0) {
      return [{
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{ type: 'text', text: { content: '(Fichier CSV vide)' } }],
        },
      } as BlockObjectRequest];
    }

    // Découper en chunks si trop de lignes
    const chunks = this.chunkRows(rows, MAX_ROWS_PER_TABLE);
    for (let i = 0; i < chunks.length; i++) {
      if (chunks.length > 1) {
        blocks.push(this.makeSectionHeader(`${filename} (partie ${i + 1}/${chunks.length})`));
      }
      blocks.push(this.buildTable(headers, chunks[i]));
    }

    return blocks;
  }

  /**
   * Parse un CSV avec gestion des guillemets et virgules dans les cellules.
   */
  parseCSV(content: string): { headers: string[]; rows: string[][] } {
    const lines = this.splitCSVLines(content.trim());
    if (lines.length === 0) return { headers: [], rows: [] };

    const headers = this.parseCSVLine(lines[0]);
    const rows = lines.slice(1).map(line => {
      const cells = this.parseCSVLine(line);
      // Normaliser la longueur au nombre de headers
      while (cells.length < headers.length) cells.push('');
      return cells.slice(0, headers.length);
    });

    return { headers, rows };
  }

  private splitCSVLines(content: string): string[] {
    const lines: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < content.length; i++) {
      const ch = content[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
        current += ch;
      } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        if (ch === '\r' && content[i + 1] === '\n') i++;
        if (current.trim()) lines.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) lines.push(current);
    return lines;
  }

  private parseCSVLine(line: string): string[] {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  }

  private chunkRows(rows: string[][], size: number): string[][][] {
    const chunks: string[][][] = [];
    for (let i = 0; i < rows.length; i += size) {
      chunks.push(rows.slice(i, i + size));
    }
    return chunks.length === 0 ? [[]] : chunks;
  }

  private buildTable(headers: string[], rows: string[][]): BlockObjectRequest {
    const makeRow = (cells: string[], isHeader: boolean) => ({
      type: 'table_row',
      table_row: {
        cells: cells.map(cell => [{
          type: 'text',
          text: { content: cell.slice(0, 2000) },
          ...(isHeader ? { annotations: { bold: true } } : {}),
        }]),
      },
    });

    const tableRows = [
      makeRow(headers, true),
      ...rows.map(row => makeRow(row, false)),
    ];

    return {
      object: 'block',
      type: 'table',
      table: {
        table_width: headers.length,
        has_column_header: true,
        has_row_header: false,
        children: tableRows,
      },
    } as unknown as BlockObjectRequest;
  }

  private makeSectionHeader(text: string): BlockObjectRequest {
    return {
      object: 'block',
      type: 'heading_3',
      heading_3: {
        rich_text: [{ type: 'text', text: { content: text } }],
        color: 'default',
      },
    } as BlockObjectRequest;
  }
}
