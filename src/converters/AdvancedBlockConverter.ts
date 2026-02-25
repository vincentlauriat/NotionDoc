import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

/**
 * Convertit les syntaxes Markdown avancées en blocs Notion natifs, avant
 * le passage par @tryfabric/martian.
 *
 * Syntaxes supportées :
 *
 * GitHub Alerts (callouts) :
 *   > [!NOTE] texte            → callout 💡 blue_background
 *   > [!TIP] texte             → callout ✅ green_background
 *   > [!WARNING] texte         → callout ⚠️ yellow_background
 *   > [!IMPORTANT] texte       → callout 🔔 purple_background
 *   > [!CAUTION] texte         → callout 🚨 red_background
 *
 * Equations block :
 *   $$                         → equation block (délimité par $$ seuls sur une ligne)
 *   x^2 + y^2 = z^2
 *   $$
 *
 * Toggles :
 *   :::toggle[Titre]
 *   contenu
 *   :::
 */

interface SegmentText {
  kind: 'text';
  content: string;
}
interface SegmentBlock {
  kind: 'block';
  blocks: BlockObjectRequest[];
}
type Segment = SegmentText | SegmentBlock;

const ALERT_TYPES: Record<string, { emoji: string; color: string }> = {
  NOTE: { emoji: '💡', color: 'blue_background' },
  TIP: { emoji: '✅', color: 'green_background' },
  WARNING: { emoji: '⚠️', color: 'yellow_background' },
  IMPORTANT: { emoji: '🔔', color: 'purple_background' },
  CAUTION: { emoji: '🚨', color: 'red_background' },
};

/**
 * Segmente le Markdown en parties texte et blocs Notion pré-convertis.
 * Retourne les blocs pré-convertis et le Markdown résiduel propre.
 */
export function extractAdvancedBlocks(markdown: string): Segment[] {
  const lines = markdown.split('\n');
  const segments: Segment[] = [];
  let textBuffer: string[] = [];
  let i = 0;

  const flushText = () => {
    if (textBuffer.length > 0) {
      segments.push({ kind: 'text', content: textBuffer.join('\n') });
      textBuffer = [];
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    // ── GitHub Alert  ────────────────────────────────────────────
    const alertMatch = line.match(/^>\s*\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]\s*(.*)/i);
    if (alertMatch) {
      const type = alertMatch[1].toUpperCase();
      const firstLine = alertMatch[2].trim();
      const cfg = ALERT_TYPES[type];

      // Collecter les lignes de continuation du blockquote
      const contentLines: string[] = firstLine ? [firstLine] : [];
      i++;
      while (i < lines.length && lines[i].startsWith('>')) {
        contentLines.push(lines[i].replace(/^>\s?/, '').trim());
        i++;
      }

      const richText = contentLines.map((l, idx) => ({
        type: 'text' as const,
        text: { content: idx === 0 ? l : '\n' + l },
      }));

      flushText();
      segments.push({
        kind: 'block',
        blocks: [{
          object: 'block',
          type: 'callout',
          callout: {
            icon: { type: 'emoji', emoji: cfg.emoji as any },
            color: cfg.color as any,
            rich_text: richText,
          },
        } as BlockObjectRequest],
      });
      continue;
    }

    // ── Equation block  ──────────────────────────────────────────
    if (line.trim() === '$$') {
      const eqLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '$$') {
        eqLines.push(lines[i]);
        i++;
      }
      i++; // passer la ligne de fermeture $$
      const expression = eqLines.join('\n').trim();
      if (expression) {
        flushText();
        segments.push({
          kind: 'block',
          blocks: [{
            object: 'block',
            type: 'equation',
            equation: { expression },
          } as BlockObjectRequest],
        });
      }
      continue;
    }

    // ── Toggle :::toggle[Titre]  ─────────────────────────────────
    const toggleMatch = line.match(/^:::toggle\[([^\]]*)\]/);
    if (toggleMatch) {
      const toggleTitle = toggleMatch[1].trim();
      const bodyLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i]);
        i++;
      }
      i++; // passer :::

      const bodyText = bodyLines.join('\n').trim();
      const children: BlockObjectRequest[] = bodyText
        ? bodyText.split('\n').map(l => ({
            object: 'block',
            type: 'paragraph',
            paragraph: { rich_text: [{ type: 'text', text: { content: l } }] },
          } as BlockObjectRequest))
        : [];

      flushText();
      segments.push({
        kind: 'block',
        blocks: [{
          object: 'block',
          type: 'toggle',
          toggle: {
            rich_text: [{ type: 'text', text: { content: toggleTitle }, annotations: { bold: true } }],
            children,
          },
        } as BlockObjectRequest],
      });
      continue;
    }

    textBuffer.push(line);
    i++;
  }

  flushText();
  return segments;
}

/**
 * Fusionne les segments en bloc Notion + Markdown résiduel.
 * Le Markdown résiduel doit être passé à martian séparément.
 */
export function mergeSegments(
  segments: Segment[],
  convertMarkdown: (md: string) => BlockObjectRequest[]
): BlockObjectRequest[] {
  const result: BlockObjectRequest[] = [];
  for (const seg of segments) {
    if (seg.kind === 'block') {
      result.push(...seg.blocks);
    } else if (seg.content.trim()) {
      result.push(...convertMarkdown(seg.content));
    }
  }
  return result;
}
