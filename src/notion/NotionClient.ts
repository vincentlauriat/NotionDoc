import { Client } from '@notionhq/client';

// Cache léger par token pour réutiliser les clients dans une session
const instances = new Map<string, Client>();

export function getNotionClient(accessToken: string): Client {
  if (!instances.has(accessToken)) {
    instances.set(accessToken, new Client({
      auth: accessToken,
      notionVersion: '2022-06-28',
    }));
  }
  return instances.get(accessToken)!;
}

export function resetNotionClient(): void {
  instances.clear();
}
