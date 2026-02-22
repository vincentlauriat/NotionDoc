import { Client } from '@notionhq/client';
import type { BlockObjectRequest } from '@notionhq/client/build/src/api-endpoints';

interface WorkspaceUser {
  id: string;
  name: string;
}

// Patterns reconnus : @username ou @[Prénom Nom]
const MENTION_PATTERN = /@\[([^\]]+)\]|@(\S+)/g;

/**
 * Convertit les mentions @username et @[Prénom Nom] dans les blocs Notion
 * en objets mention utilisateur natifs Notion.
 *
 * Si l'utilisateur n'est pas trouvé dans le workspace, la mention est conservée
 * comme texte brut (aucune erreur levée).
 */
export class MentionConverter {
  private client: Client;
  private usersCache: WorkspaceUser[] | null = null;

  constructor(accessToken: string) {
    this.client = new Client({ auth: accessToken });
  }

  /**
   * Charge la liste des utilisateurs du workspace (une seule fois par session).
   */
  async loadUsers(): Promise<void> {
    if (this.usersCache !== null) return;
    try {
      const response = await this.client.users.list({});
      this.usersCache = response.results
        .filter((u: any) => u.type === 'person')
        .map((u: any) => ({ id: u.id, name: u.name ?? '' }));
    } catch {
      this.usersCache = [];
    }
  }

  /**
   * Retourne true si le Markdown contient au moins une mention @.
   */
  hasMentions(markdown: string): boolean {
    MENTION_PATTERN.lastIndex = 0;
    return MENTION_PATTERN.test(markdown);
  }

  /**
   * Parcourt tous les blocs Notion et remplace les @mentions dans les rich_text
   * par des objets mention utilisateur Notion.
   */
  resolveMentionsInBlocks(blocks: BlockObjectRequest[]): BlockObjectRequest[] {
    if (!this.usersCache || this.usersCache.length === 0) return blocks;

    return blocks.map(block => this.processBlock(block));
  }

  private processBlock(block: BlockObjectRequest): BlockObjectRequest {
    // Travailler sur une copie JSON pour ne pas muter l'original
    const copy = JSON.parse(JSON.stringify(block));
    this.traverseRichText(copy);
    return copy;
  }

  private traverseRichText(obj: any): void {
    if (!obj || typeof obj !== 'object') return;

    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) {
        this.traverseRichText(obj[i]);
      }
      return;
    }

    // Si c'est un tableau rich_text, traiter chaque élément
    if ('rich_text' in obj && Array.isArray(obj.rich_text)) {
      obj.rich_text = this.expandMentions(obj.rich_text);
      return;
    }

    for (const key of Object.keys(obj)) {
      this.traverseRichText(obj[key]);
    }
  }

  /**
   * Prend un tableau de rich_text et expand les @mentions trouvées dans les textes.
   */
  private expandMentions(richTexts: any[]): any[] {
    const result: any[] = [];

    for (const rt of richTexts) {
      if (rt.type !== 'text' || !rt.text?.content) {
        result.push(rt);
        continue;
      }

      const parts = this.splitByMentions(rt.text.content, rt.annotations);
      result.push(...parts);
    }

    return result;
  }

  private splitByMentions(text: string, annotations: any): any[] {
    const parts: any[] = [];
    let lastIndex = 0;
    const pattern = /@\[([^\]]+)\]|@(\S+)/g;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      // Texte avant la mention
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          text: { content: text.slice(lastIndex, match.index) },
          annotations,
        });
      }

      const mentionName = match[1] ?? match[2];
      const user = this.findUser(mentionName);

      if (user) {
        parts.push({
          type: 'mention',
          mention: { type: 'user', user: { id: user.id } },
          annotations,
        });
      } else {
        // Utilisateur non trouvé : conserver comme texte brut
        parts.push({
          type: 'text',
          text: { content: match[0] },
          annotations,
        });
      }

      lastIndex = match.index + match[0].length;
    }

    // Texte restant après la dernière mention
    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        text: { content: text.slice(lastIndex) },
        annotations,
      });
    }

    return parts.length > 0 ? parts : [{ type: 'text', text: { content: text }, annotations }];
  }

  private findUser(name: string): WorkspaceUser | undefined {
    if (!this.usersCache) return undefined;
    const lower = name.toLowerCase();
    return this.usersCache.find(u =>
      u.name.toLowerCase() === lower ||
      u.name.toLowerCase().includes(lower) ||
      lower.includes(u.name.toLowerCase())
    );
  }
}
