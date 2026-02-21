import { Client } from '@notionhq/client';
import { NotionToMarkdown } from 'notion-to-md';
import { getNotionClient } from '../notion/NotionClient';

export class NotionToMarkdownConverter {
    private n2m: NotionToMarkdown;

    constructor(accessToken: string) {
        const notionClient = getNotionClient(accessToken);
        this.n2m = new NotionToMarkdown({ notionClient });
    }

    /**
     * Convertit l'ID d'une page Notion en chaîne Markdown locale.
     */
    async convertPageToMarkdown(pageId: string): Promise<string> {
        let mdblocks = await this.n2m.pageToMarkdown(pageId);

        // 1. Enlever le bloc breadcrumb s'il est présent au début
        if (mdblocks.length >= 1 && mdblocks[0].type === 'breadcrumb') {
            mdblocks = mdblocks.slice(1);
        }

        // 2. Filtrer le bloc callout de métadonnées et le divider s'ils sont présents
        if (mdblocks.length >= 1 && mdblocks[0].type === 'callout') {
            const calloutContent = mdblocks[0].parent;
            if (calloutContent.includes('Source:')) {
                // Si le bloc suivant est un séparateur, on l'enlève aussi
                if (mdblocks.length >= 2 && mdblocks[1].type === 'divider') {
                    mdblocks = mdblocks.slice(2);
                } else {
                    mdblocks = mdblocks.slice(1);
                }
            }
        }

        const mdString = this.n2m.toMarkdownString(mdblocks);

        // Si la page est vide, notion-to-md peut retourner undefined ou une structure vide.
        if (!mdString) {
            return '';
        }

        if (typeof mdString === 'string') {
            return mdString;
        }

        return mdString.parent || '';
    }
}
