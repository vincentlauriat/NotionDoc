import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

export interface FootnoteResult {
  /** Corps du Markdown avec les références `[^N]` remplacées par `[N]`. */
  body: string;
  /** Blocs Notion à ajouter à la fin de la page (toggle "Notes de bas de page"). */
  footnoteBlocks: BlockObjectRequest[];
}

/**
 * Extrait les notes de bas de page Markdown (`[^N]: définition`)
 * et les transforme en un bloc toggle Notion à la fin de la page.
 *
 * Syntaxe supportée :
 *   Dans le texte  : `[^1]`, `[^note]`
 *   Définition     : `[^1]: Texte de la note`
 */
export function convertFootnotes(markdown: string): FootnoteResult {
  // 1. Extraire toutes les définitions [^id]: texte
  const definitions = new Map<string, string>();
  const bodyWithoutDefs = markdown.replace(
    /^\[\^([^\]]+)\]:\s*(.+)$/gm,
    (_, id: string, text: string) => {
      definitions.set(id, text.trim());
      return '';
    }
  );

  if (definitions.size === 0) {
    return { body: markdown, footnoteBlocks: [] };
  }

  // 2. Remplacer les références [^id] par [N] en texte (ordre d'apparition)
  const order: string[] = [];
  const body = bodyWithoutDefs.replace(/\[\^([^\]]+)\]/g, (_, id: string) => {
    if (!order.includes(id)) order.push(id);
    return `[${order.indexOf(id) + 1}]`;
  }).replace(/\n{3,}/g, '\n\n').trim();

  // 3. Construire les blocs Notion
  if (order.length === 0) {
    return { body, footnoteBlocks: [] };
  }

  // Contenu du toggle : une ligne par note
  const noteLines = order.map((id, i) => {
    const text = definitions.get(id) ?? id;
    return `[${i + 1}] ${text}`;
  });

  const toggleChildren: BlockObjectRequest[] = noteLines.map(line => ({
    object: 'block',
    type: 'paragraph',
    paragraph: {
      rich_text: [{ type: 'text', text: { content: line } }],
    },
  } as BlockObjectRequest));

  const footnoteBlocks: BlockObjectRequest[] = [
    {
      object: 'block',
      type: 'divider',
      divider: {},
    } as BlockObjectRequest,
    {
      object: 'block',
      type: 'toggle',
      toggle: {
        rich_text: [{ type: 'text', text: { content: 'Notes de bas de page' }, annotations: { bold: true } }],
        children: toggleChildren,
      },
    } as BlockObjectRequest,
  ];

  return { body, footnoteBlocks };
}
