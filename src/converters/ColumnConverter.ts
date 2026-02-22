import { markdownToBlocks } from '@tryfabric/martian';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

const COLUMN_OPEN = '<!-- COLUMNS -->';
const COLUMN_CLOSE = '<!-- /COLUMNS -->';
const COLUMN_SEP = '---COLUMN---';

/**
 * Convertit des sections multi-colonnes dans un Markdown en blocs Notion column_list.
 *
 * Syntaxe Markdown supportée :
 * ```
 * <!-- COLUMNS -->
 * ### Colonne 1
 * Contenu A
 *
 * ---COLUMN---
 *
 * ### Colonne 2
 * Contenu B
 * <!-- /COLUMNS -->
 * ```
 *
 * Les colonnes sont rendues via les blocs natifs Notion `column_list` / `column`.
 */
export class ColumnConverter {
  /**
   * Pré-traite le Markdown en extrayant les blocs colonnes et en les remplaçant
   * par un marqueur interne, retournant à la fois le Markdown modifié et
   * les blocs column_list à insérer aux positions correspondantes.
   *
   * Retourne le tableau final de blocs Notion avec les colonnes intégrées.
   */
  processMarkdown(markdown: string, convertSection: (md: string) => BlockObjectRequest[]): BlockObjectRequest[] {
    const result: BlockObjectRequest[] = [];
    let remaining = markdown;

    while (true) {
      const openIdx = remaining.indexOf(COLUMN_OPEN);
      if (openIdx === -1) break;

      const closeIdx = remaining.indexOf(COLUMN_CLOSE, openIdx);
      if (closeIdx === -1) break;

      // Blocs avant la section colonnes
      const before = remaining.slice(0, openIdx).trim();
      if (before) {
        result.push(...convertSection(before));
      }

      // Contenu de la section colonnes (entre les balises)
      const columnContent = remaining.slice(openIdx + COLUMN_OPEN.length, closeIdx).trim();
      const columnBlocks = this.buildColumnList(columnContent, convertSection);
      result.push(...columnBlocks);

      remaining = remaining.slice(closeIdx + COLUMN_CLOSE.length);
    }

    // Reste du Markdown après la dernière section colonnes
    const afterTrim = remaining.trim();
    if (afterTrim) {
      result.push(...convertSection(afterTrim));
    }

    return result;
  }

  /**
   * Construit un bloc column_list Notion à partir du contenu Markdown d'une section colonnes.
   */
  private buildColumnList(content: string, convertSection: (md: string) => BlockObjectRequest[]): BlockObjectRequest[] {
    const sections = content.split(COLUMN_SEP).map(s => s.trim()).filter(Boolean);

    if (sections.length < 2) {
      // Pas assez de colonnes : traiter comme Markdown normal
      return convertSection(content);
    }

    const columnChildren = sections.map(section => {
      const innerBlocks = convertSection(section);
      return {
        object: 'block',
        type: 'column',
        column: {
          children: innerBlocks,
        },
      } as BlockObjectRequest;
    });

    return [{
      object: 'block',
      type: 'column_list',
      column_list: {
        children: columnChildren,
      },
    } as BlockObjectRequest];
  }

  /**
   * Retourne true si le Markdown contient au moins une section colonnes.
   */
  hasColumns(markdown: string): boolean {
    return markdown.includes(COLUMN_OPEN) && markdown.includes(COLUMN_CLOSE);
  }
}
