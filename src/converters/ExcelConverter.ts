import * as XLSX from 'xlsx';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';
import { CsvConverter } from './CsvConverter';

/**
 * Convertit des fichiers Excel (.xlsx, .xls, .ods) en blocs Notion.
 * Chaque feuille du classeur devient une section avec son propre titre et tableau.
 * Réutilise la logique de CsvConverter pour la conversion en tables Notion.
 */
export class ExcelConverter {
  private csvConverter = new CsvConverter();

  convert(buffer: Buffer, filename: string): BlockObjectRequest[] {
    const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
    const blocks: BlockObjectRequest[] = [];

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];

      // Titre de la feuille
      blocks.push({
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [{ type: 'text', text: { content: sheetName } }],
          color: 'default',
        },
      } as BlockObjectRequest);

      // Convertir la feuille en CSV puis en table Notion
      const csv = XLSX.utils.sheet_to_csv(sheet, { blankrows: false });
      if (!csv.trim()) {
        blocks.push({
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [{ type: 'text', text: { content: '(Feuille vide)' } }],
          },
        } as BlockObjectRequest);
        continue;
      }

      const tableBlocks = this.csvConverter.convert(csv, `${filename}/${sheetName}`);
      blocks.push(...tableBlocks);
    }

    return blocks;
  }
}
