import { getNotionClient, withRetry } from './NotionClient';
import type { BlockObjectResponse } from '@notionhq/client/build/src/api-endpoints';

export class PageReader {
    private accessToken: string;

    /**
     * @param accessToken - The Notion access token to use for API calls.
     */
    constructor(accessToken: string) {
        this.accessToken = accessToken;
    }

    /**
     * Retrieves all children blocks of a specific page or block.
     * Handles pagination automatically to ensure all blocks are fetched.
     * 
     * @param pageId - The ID of the Notion page or block.
     * @returns A promise resolving to an array of BlockObjectResponse.
     */
    async getPageBlocks(pageId: string): Promise<BlockObjectResponse[]> {
        const client = getNotionClient(this.accessToken);
        let blocks: BlockObjectResponse[] = [];
        let hasMore = true;
        let cursor: string | undefined;

        while (hasMore) {
            const response = await withRetry(() => client.blocks.children.list({
                block_id: pageId,
                start_cursor: cursor,
                page_size: 100, // max allowed
            }));

            // Ne conserver que les BlockObjectResponse complets
            const blockResponses = response.results.filter(
                (block): block is BlockObjectResponse => 'type' in block
            );

            blocks = blocks.concat(blockResponses);
            hasMore = response.has_more;
            cursor = response.next_cursor ?? undefined;
        }

        return blocks;
    }
}
