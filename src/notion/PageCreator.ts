import { getNotionClient } from './NotionClient';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

// Notion limite à 100 blocs par appel API
const BLOCKS_PER_REQUEST = 100;

// Délai entre les batches pour respecter le rate limit (3 req/s)
const RATE_LIMIT_DELAY_MS = 350;

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export class PageCreator {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  async create(parentPageId: string, title: string, blocks: BlockObjectRequest[]): Promise<string> {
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
      children: initialBlocks as Parameters<typeof client.pages.create>[0]['children'],
    });

    if (remainingBlocks.length > 0) {
      await sleep(RATE_LIMIT_DELAY_MS);
      await this.appendBlocks(page.id, remainingBlocks);
    }

    return page.id;
  }

  async update(pageId: string, title: string, blocks: BlockObjectRequest[]): Promise<void> {
    const client = getNotionClient(this.accessToken);

    // Mettre à jour le titre
    await client.pages.update({
      page_id: pageId,
      properties: {
        title: {
          title: [{ type: 'text', text: { content: title } }],
        },
      },
    });

    // Supprimer tous les blocs existants, puis réinsérer
    await sleep(RATE_LIMIT_DELAY_MS);
    await this.clearPageBlocks(pageId);
    await sleep(RATE_LIMIT_DELAY_MS);
    await this.appendBlocks(pageId, blocks);
  }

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
}
