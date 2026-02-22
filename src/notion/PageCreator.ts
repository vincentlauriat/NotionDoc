import { getNotionClient } from './NotionClient';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

// Notion limite à 100 blocs par appel API
const BLOCKS_PER_REQUEST = 100;

// Délai entre les batches pour respecter le rate limit (3 req/s)
const RATE_LIMIT_DELAY_MS = 350;

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Handles the creation and modification of Notion pages and their content blocks.
 */
export class PageCreator {
  private accessToken: string;

  /**
   * @param accessToken - The Notion access token to use for API calls.
   */
  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  /**
   * Creates a new page in Notion under a parent page.
   * If the number of blocks exceeds Notion's API limit, it appends the remaining blocks in batches.
   * 
   * @param parentPageId - The ID of the parent page.
   * @param title - The title of the new page.
   * @param blocks - The content blocks to add.
   * @param icon - Optional emoji icon for the page.
   * @param cover - Optional cover image URL for the page.
   * @returns A promise resolving to the ID of the newly created page.
   */
  async create(parentPageId: string, title: string, blocks: BlockObjectRequest[], icon?: string, cover?: string): Promise<string> {
    const client = getNotionClient(this.accessToken);

    const initialBlocks = blocks.slice(0, BLOCKS_PER_REQUEST);
    const remainingBlocks = blocks.slice(BLOCKS_PER_REQUEST);

    const page = await client.pages.create({
      parent: { page_id: parentPageId },
      properties: {
        title: {
          title: [{ type: 'text', text: { content: title } }],
        },
      },
      icon: icon ? { type: 'emoji', emoji: icon as any } : undefined,
      cover: cover ? { type: 'external', external: { url: cover } } : undefined,
      children: initialBlocks as Parameters<typeof client.pages.create>[0]['children'],
    });

    if (remainingBlocks.length > 0) {
      await sleep(RATE_LIMIT_DELAY_MS);
      await this.appendBlocks(page.id, remainingBlocks);
    }

    return page.id;
  }

  /**
   * Updates an existing Notion page by replacing its entire content.
   * The content is cleared first and then re-appended in batches if necessary.
   * 
   * @param pageId - The ID of the page to update.
   * @param title - The new title for the page.
   * @param blocks - The new content blocks.
   * @param icon - Optional emoji icon for the page.
   * @param cover - Optional cover image URL for the page.
   */
  async update(pageId: string, title: string, blocks: BlockObjectRequest[], icon?: string, cover?: string): Promise<void> {
    const client = getNotionClient(this.accessToken);

    // Mettre à jour le titre et l'icône
    await client.pages.update({
      page_id: pageId,
      properties: {
        title: {
          title: [{ type: 'text', text: { content: title } }],
        },
      },
      icon: icon ? { type: 'emoji', emoji: icon as any } : undefined,
      cover: cover ? { type: 'external', external: { url: cover } } : undefined,
    });

    // Supprimer tous les blocs existants, puis réinsérer
    await sleep(RATE_LIMIT_DELAY_MS);
    await this.clearPageBlocks(pageId);
    await sleep(RATE_LIMIT_DELAY_MS);
    await this.appendBlocks(pageId, blocks);
  }

  /**
   * Deletes all child blocks from a Notion page.
   * 
   * @param pageId - The ID of the page to clear.
   */
  private async clearPageBlocks(pageId: string): Promise<void> {
    const client = getNotionClient(this.accessToken);
    let hasMore = true;
    let cursor: string | undefined;

    while (hasMore) {
      const response = await client.blocks.children.list({
        block_id: pageId,
        start_cursor: cursor,
        page_size: 100,
      });

      // Suppression en parallèle par batch
      await Promise.all(
        response.results.map(block => client.blocks.delete({ block_id: block.id }))
      );

      hasMore = response.has_more;
      cursor = response.next_cursor ?? undefined;

      if (hasMore) {
        await sleep(RATE_LIMIT_DELAY_MS);
      }
    }
  }

  /**
   * Appends blocks to a Notion page or block in batches to respect API limits.
   * 
   * @param pageId - The ID of the target page or block.
   * @param blocks - The blocks to append.
   */
  private async appendBlocks(pageId: string, blocks: BlockObjectRequest[]): Promise<void> {
    const client = getNotionClient(this.accessToken);

    for (let i = 0; i < blocks.length; i += BLOCKS_PER_REQUEST) {
      const batch = blocks.slice(i, i + BLOCKS_PER_REQUEST);
      await client.blocks.children.append({
        block_id: pageId,
        children: batch as Parameters<typeof client.blocks.children.append>[0]['children'],
      });

      if (i + BLOCKS_PER_REQUEST < blocks.length) {
        await sleep(RATE_LIMIT_DELAY_MS);
      }
    }
  }

  /**
   * Archives (deletes) a Notion page.
   * 
   * @param pageId - The ID of the page to archive.
   */
  async archive(pageId: string): Promise<void> {
    const client = getNotionClient(this.accessToken);
    await client.pages.update({
      page_id: pageId,
      archived: true,
    });
  }
}
