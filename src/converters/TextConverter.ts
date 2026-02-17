import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

// Limite Notion : 2000 caractères par bloc de texte riche
const MAX_RICH_TEXT_LENGTH = 2000;

export class TextConverter {
  /**
   * Convertit un fichier .txt en blocs Notion paragraphe.
   * Chaque ligne non vide devient un paragraphe.
   * Les lignes vides deviennent des paragraphes vides (séparateurs visuels).
   */
  convert(text: string): BlockObjectRequest[] {
    const lines = text.split('\n');
    const blocks: BlockObjectRequest[] = [];

    for (const line of lines) {
      const trimmed = line.trimEnd();

      if (trimmed.length === 0) {
        blocks.push({
          object: 'block',
          type: 'paragraph',
          paragraph: { rich_text: [] },
        } as BlockObjectRequest);
      } else {
        const chunks = this.chunkString(trimmed, MAX_RICH_TEXT_LENGTH);
        for (const chunk of chunks) {
          blocks.push({
            object: 'block',
            type: 'paragraph',
            paragraph: {
              rich_text: [{ type: 'text', text: { content: chunk } }],
            },
          } as BlockObjectRequest);
        }
      }
    }

    return blocks.length > 0 ? blocks : [{
      object: 'block',
      type: 'paragraph',
      paragraph: { rich_text: [] },
    } as BlockObjectRequest];
  }

  private chunkString(str: string, size: number): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < str.length; i += size) {
      chunks.push(str.slice(i, i + size));
    }
    return chunks;
  }
}
