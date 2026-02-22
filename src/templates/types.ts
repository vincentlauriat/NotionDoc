import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

export interface Template {
  description?: string;
  blocks: BlockObjectRequest[];
}

export type TemplateMap = Record<string, Template>;
