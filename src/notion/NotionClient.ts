import { Client } from '@notionhq/client';
import { GetPageResponse } from '@notionhq/client/build/src/api-endpoints';

// Cache léger par token pour réutiliser les clients dans une session
const instances = new Map<string, Client>();

/**
 * Retrieves or creates a Notion Client instance for the given access token.
 * Clients are cached to prevent redundant instantiations during a session.
 * 
 * @param accessToken - The Notion integration token or OAuth token.
 * @returns A Client instance from the @notionhq/client library.
 */
export function getNotionClient(accessToken: string): Client {
  if (!instances.has(accessToken)) {
    instances.set(accessToken, new Client({
      auth: accessToken,
      notionVersion: '2022-06-28',
    }));
  }
  return instances.get(accessToken)!;
}

/**
 * Clears the cache of Notion Client instances.
 */
export function resetNotionClient(): void {
  instances.clear();
}

/**
 * Helper function to pause execution for a given duration.
 * 
 * @param ms - Milliseconds to sleep.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Wraps an asynchronous operation with retry logic, specifically handling
 * rate limits (429) and server errors (5xx) with exponential backoff.
 * 
 * @param operation - The async function to execute.
 * @param maxRetries - Maximum number of retry attempts.
 * @param delayMs - Initial delay between retries.
 * @returns The result of the operation.
 * @throws The last encountered error if all retries fail.
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delayMs = 1000
): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (err: any) {
      lastError = err;
      if (err.status === 429 || err.status >= 500) {
        await sleep(delayMs * Math.pow(2, i)); // Exponential backoff
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

/**
 * Retrieves page metadata from Notion.
 *
 * @param accessToken - The Notion access token.
 * @param pageId - The ID of the Notion page to retrieve.
 * @returns A promise resolving to the GetPageResponse.
 */
export async function getPage(accessToken: string, pageId: string): Promise<GetPageResponse> {
  const client = getNotionClient(accessToken);
  return withRetry(() => client.pages.retrieve({ page_id: pageId }));
}

/**
 * Désarchive une page Notion (la rend à nouveau visible).
 *
 * @param accessToken - The Notion access token.
 * @param pageId - The ID of the page to unarchive.
 */
export async function unarchivePage(accessToken: string, pageId: string): Promise<void> {
  await withRetry(() =>
    getNotionClient(accessToken).pages.update({ page_id: pageId, archived: false })
  );
}

/**
 * Récupère tous les blocs enfants d'une page Notion (pagination automatique).
 *
 * @param accessToken - The Notion access token.
 * @param pageId - The ID of the Notion page.
 * @returns A promise resolving to an array of block objects.
 */
export async function getPageBlocks(accessToken: string, pageId: string): Promise<any[]> {
  const client = getNotionClient(accessToken);
  const blocks: any[] = [];
  let cursor: string | undefined;

  do {
    const response = await withRetry(() =>
      client.blocks.children.list({
        block_id: pageId,
        ...(cursor ? { start_cursor: cursor } : {}),
      })
    );
    blocks.push(...response.results);
    cursor = response.has_more ? response.next_cursor ?? undefined : undefined;
  } while (cursor);

  return blocks;
}

export interface ChildPage {
  id: string;
  title: string;
}

/**
 * Liste les pages enfants directes d'une page parente (blocs de type `child_page`).
 * Utilisé pour la synchronisation bidirectionnelle Notion → local.
 *
 * @param accessToken - The Notion access token.
 * @param parentPageId - The ID of the parent Notion page.
 * @returns A promise resolving to an array of child page IDs and titles.
 */
export async function getChildPages(accessToken: string, parentPageId: string): Promise<ChildPage[]> {
  const client = getNotionClient(accessToken);
  const pages: ChildPage[] = [];
  let cursor: string | undefined;

  do {
    const response = await withRetry(() =>
      client.blocks.children.list({
        block_id: parentPageId,
        ...(cursor ? { start_cursor: cursor } : {}),
      })
    );

    for (const block of response.results) {
      if ((block as any).type === 'child_page') {
        pages.push({
          id: block.id,
          title: (block as any).child_page?.title ?? 'Untitled',
        });
      }
    }

    cursor = response.has_more ? response.next_cursor ?? undefined : undefined;
  } while (cursor);

  return pages;
}
