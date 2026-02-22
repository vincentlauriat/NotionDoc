import { NotionComment } from '../notion/CommentReader';

const COMMENT_OPEN = '<!-- NOTION_COMMENT';
const COMMENT_CLOSE = '<!-- /NOTION_COMMENT -->';

/**
 * Convertit les commentaires Notion en blocs Markdown et inversement.
 *
 * Format dans le fichier local :
 * ```
 * <!-- NOTION_COMMENT
 *   id: abc123
 *   author: Vincent Lauriat
 *   date: 2026-02-22T10:30:00.000Z
 *   resolved: false
 * -->
 * > Texte du commentaire
 * <!-- /NOTION_COMMENT -->
 * ```
 */
export class CommentConverter {
  /**
   * Applique les nouveaux commentaires au contenu Markdown :
   * - les commentaires inline avec un contexte trouvé sont insérés juste après leur paragraphe
   * - les commentaires de page et les inline sans correspondance sont appendés en fin de fichier
   */
  applyNewComments(content: string, newComments: NotionComment[]): string {
    let result = content;
    const unplaced: NotionComment[] = [];

    for (const comment of newComments) {
      if (comment.type === 'inline' && comment.context) {
        const inserted = this.tryInsertNearContext(result, comment);
        if (inserted !== null) {
          result = inserted;
        } else {
          unplaced.push(comment);
        }
      } else {
        unplaced.push(comment);
      }
    }

    if (unplaced.length > 0) {
      result += this.commentsToMarkdown(unplaced);
    }

    return result;
  }

  private tryInsertNearContext(content: string, comment: NotionComment): string | null {
    const context = comment.context?.trim();
    if (!context) return null;

    const lines = content.split('\n');
    let targetLine = -1;
    let inCommentBlock = false;

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith(COMMENT_OPEN)) { inCommentBlock = true; continue; }
      if (lines[i] === COMMENT_CLOSE) { inCommentBlock = false; continue; }
      if (inCommentBlock || lines[i].startsWith('<!--')) continue;

      if (lines[i].includes(context)) {
        // Trouver la fin du bloc (ligne vide, titre ou commentaire HTML)
        let end = i;
        while (
          end + 1 < lines.length &&
          lines[end + 1].trim() !== '' &&
          !lines[end + 1].startsWith('<!--') &&
          !lines[end + 1].match(/^#{1,6}\s/)
        ) {
          end++;
        }
        targetLine = end;
        break;
      }
    }

    if (targetLine === -1) return null;

    lines.splice(targetLine + 1, 0, '', this.commentToBlock(comment), '');
    return lines.join('\n');
  }

  /**
   * Convertit une liste de commentaires Notion en Markdown.
   * Retourne le bloc Markdown complet à insérer en fin de fichier.
   */
  commentsToMarkdown(comments: NotionComment[]): string {
    if (comments.length === 0) return '';

    const header = '\n\n---\n\n<!-- NOTION_COMMENTS_SECTION -->\n';
    const footer = '\n<!-- /NOTION_COMMENTS_SECTION -->';

    const pageComments = comments.filter(c => c.type === 'page');
    const inlineComments = comments.filter(c => c.type === 'inline');

    const sections: string[] = [];

    if (pageComments.length > 0) {
      const blocks = pageComments.map(c => this.commentToBlock(c)).join('\n\n');
      sections.push(`<!-- NOTION_PAGE_COMMENTS -->\n${blocks}`);
    }

    if (inlineComments.length > 0) {
      const blocks = inlineComments.map(c => this.commentToBlock(c)).join('\n\n');
      sections.push(`<!-- NOTION_INLINE_COMMENTS -->\n${blocks}`);
    }

    return `${header}${sections.join('\n\n')}${footer}`;
  }

  private commentToBlock(comment: NotionComment): string {
    const metaLines = [
      `  id: ${comment.id}`,
      `  type: ${comment.type}`,
      `  author: ${comment.author}`,
      `  date: ${comment.date}`,
      `  resolved: ${comment.resolved}`,
    ];
    if (comment.context) {
      metaLines.push(`  context: ${comment.context.replace(/\n/g, ' ')}`);
    }
    const meta = metaLines.join('\n');

    const quotedText = comment.text
      .split('\n')
      .map(line => `> ${line}`)
      .join('\n');

    return `${COMMENT_OPEN}\n${meta}\n-->\n${quotedText}\n${COMMENT_CLOSE}`;
  }

  /**
   * Extrait les IDs de commentaires déjà présents dans le contenu Markdown local
   * pour éviter les doublons lors d'une prochaine sync.
   */
  extractExistingCommentIds(markdown: string): Set<string> {
    const ids = new Set<string>();
    let inComment = false;

    for (const line of markdown.split('\n')) {
      if (line.startsWith(COMMENT_OPEN)) {
        inComment = true;
      } else if (line === COMMENT_CLOSE) {
        inComment = false;
      } else if (inComment) {
        const match = line.match(/id:\s*([a-f0-9-]+)/);
        if (match) ids.add(match[1]);
      }
    }

    return ids;
  }

  /**
   * Retourne uniquement les commentaires non encore présents dans le fichier local.
   */
  filterNewComments(comments: NotionComment[], existingIds: Set<string>): NotionComment[] {
    return comments.filter(c => !existingIds.has(c.id));
  }
}
