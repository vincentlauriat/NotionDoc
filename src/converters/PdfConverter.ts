import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

const MAX_PARAGRAPH_LENGTH = 1900;

/**
 * Convertit le texte extrait d'un fichier PDF en blocs Notion.
 * - Utilise pdf-parse pour l'extraction du texte (couche texte uniquement, pas d'OCR)
 * - Ajoute un callout d'avertissement en haut de page
 * - Tente une détection basique de structure (lignes courtes en majuscules → heading)
 * - Chunk les paragraphes longs (>1900 chars)
 */
export class PdfConverter {
  async convert(buffer: Buffer, filename: string): Promise<BlockObjectRequest[]> {
    const blocks: BlockObjectRequest[] = [];

    // Import dynamique pour éviter les problèmes de module ES avec certains bundlers
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const pdfParse = require('pdf-parse');

    let data: { text: string; numpages: number };
    try {
      data = await pdfParse(buffer);
    } catch (err: any) {
      blocks.push(this.makeWarning(`Impossible d'extraire le texte du PDF "${filename}": ${err.message}`));
      return blocks;
    }

    // Callout d'avertissement
    blocks.push(this.makeWarning(
      `Contenu extrait d'un PDF (${data.numpages} page(s)) — mise en forme approximative, images non incluses.`
    ));

    if (!data.text.trim()) {
      blocks.push({
        object: 'block',
        type: 'paragraph',
        paragraph: { rich_text: [{ type: 'text', text: { content: '(Aucun texte extractible dans ce PDF)' } }] },
      } as BlockObjectRequest);
      return blocks;
    }

    // Diviser en paragraphes sur les doubles sauts de ligne
    const paragraphs = data.text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);

    for (const para of paragraphs) {
      const block = this.detectAndCreateBlock(para);
      blocks.push(...block);
    }

    return blocks;
  }

  /**
   * Détecte si un paragraphe est un titre (ligne unique, courte, majorité majuscules)
   * ou un paragraphe normal. Retourne les blocs correspondants.
   */
  private detectAndCreateBlock(text: string): BlockObjectRequest[] {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const isSingleLine = lines.length === 1;
    const isShort = text.length < 80;
    const isUpperCase = text === text.toUpperCase() && /[A-Z]/.test(text);

    if (isSingleLine && isShort && isUpperCase) {
      return [{
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [{ type: 'text', text: { content: text.slice(0, 2000) } }],
          color: 'default',
        },
      } as BlockObjectRequest];
    }

    // Paragraphe normal avec chunking si trop long
    return this.chunkParagraph(text.replace(/\n/g, ' '));
  }

  private chunkParagraph(text: string): BlockObjectRequest[] {
    const blocks: BlockObjectRequest[] = [];
    let remaining = text;
    while (remaining.length > 0) {
      const chunk = remaining.slice(0, MAX_PARAGRAPH_LENGTH);
      remaining = remaining.slice(MAX_PARAGRAPH_LENGTH);
      blocks.push({
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{ type: 'text', text: { content: chunk } }],
        },
      } as BlockObjectRequest);
    }
    return blocks;
  }

  private makeWarning(message: string): BlockObjectRequest {
    return {
      object: 'block',
      type: 'callout',
      callout: {
        icon: { type: 'emoji', emoji: '📕' },
        color: 'red_background',
        rich_text: [{ type: 'text', text: { content: message }, annotations: { italic: true } }],
      },
    } as BlockObjectRequest;
  }
}
