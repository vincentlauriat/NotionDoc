import { Client } from '@notionhq/client';
import { UserCache } from './UserCache';

export interface NotionComment {
  id: string;
  type: 'page' | 'inline';
  author: string;
  date: string;
  text: string;
  resolved: boolean;
  context?: string; // Texte du bloc où le commentaire inline a été ajouté
}

/**
 * Lit les commentaires d'une page Notion via l'API officielle.
 * Récupère à la fois les commentaires de discussion (niveau page)
 * et les commentaires inline (niveau bloc).
 */
export class CommentReader {
  private client: Client;
  private userCache = new UserCache();
  private cacheLoaded = false;

  constructor(accessToken: string) {
    this.client = new Client({ auth: accessToken });
  }

  private async resolveAuthorName(createdBy: any): Promise<string> {
    if (createdBy?.name) return createdBy.name;
    if (!createdBy?.id) return 'Unknown';

    // Chargement paresseux du cache persistant
    if (!this.cacheLoaded) {
      await this.userCache.load();
      this.cacheLoaded = true;
    }

    const cached = this.userCache.get(createdBy.id);
    if (cached) return cached;

    try {
      const user = await this.client.users.retrieve({ user_id: createdBy.id });
      const name = (user as any).name ?? 'Unknown';
      this.userCache.set(createdBy.id, name);
      return name;
    } catch {
      return 'Unknown';
    }
  }

  /**
   * Récupère tous les commentaires d'une page :
   * - les discussions au niveau de la page
   * - les commentaires inline sur chaque bloc de premier niveau
   */
  async getComments(pageId: string): Promise<NotionComment[]> {
    const comments: NotionComment[] = [];
    const seen = new Set<string>();

    // 1. Commentaires au niveau de la page (discussions)
    await this.collectComments(pageId, 'page', undefined, comments, seen);

    // 2. Commentaires inline sur les blocs de premier niveau
    let blockCursor: string | undefined;
    do {
      const blocksResponse = await this.client.blocks.children.list({
        block_id: pageId,
        ...(blockCursor ? { start_cursor: blockCursor } : {}),
      });

      for (const block of blocksResponse.results) {
        const blockText = this.extractBlockText(block as any) ?? undefined;
        await this.collectComments(block.id, 'inline', blockText, comments, seen);
      }

      blockCursor = blocksResponse.has_more ? blocksResponse.next_cursor ?? undefined : undefined;
    } while (blockCursor);

    // Persister le cache si des noms ont été nouvellement résolus
    await this.userCache.persist();

    return comments;
  }

  private async collectComments(
    blockId: string,
    type: 'page' | 'inline',
    context: string | undefined,
    comments: NotionComment[],
    seen: Set<string>
  ): Promise<void> {
    let cursor: string | undefined;
    try {
      do {
        const response = await this.client.comments.list({
          block_id: blockId,
          ...(cursor ? { start_cursor: cursor } : {}),
        });

        for (const comment of response.results) {
          if (seen.has(comment.id)) continue;
          seen.add(comment.id);

          const richTexts = (comment as any).rich_text ?? [];
          const text = richTexts.map((rt: any) => rt.plain_text ?? '').join('');
          const authorName = await this.resolveAuthorName((comment as any).created_by);

          comments.push({
            id: comment.id,
            type,
            author: authorName,
            date: (comment as any).created_time ?? new Date().toISOString(),
            text,
            resolved: (comment as any).resolved ?? false,
            context,
          });
        }

        cursor = response.has_more ? response.next_cursor ?? undefined : undefined;
      } while (cursor);
    } catch (err: any) {
      // Certains blocs n'autorisent pas les commentaires ou n'existent plus
      if (err?.code !== 'restricted_resource' && err?.code !== 'object_not_found') {
        throw err;
      }
    }
  }

  private extractBlockText(block: any): string | null {
    const blockContent = block[block.type];
    if (!blockContent) return null;
    const richTexts = blockContent.rich_text ?? [];
    const text = richTexts.map((rt: any) => rt.plain_text ?? '').join('');
    return text || null;
  }
}
