/**
 * Parser de frontmatter YAML minimaliste (pas de dépendance externe).
 * Supporte les paires `key: value` simples sur une ligne.
 *
 * Champs reconnus : title, template, toc, cover, accentColor
 */

export interface Frontmatter {
  title?: string;
  template?: string;
  toc?: boolean;
  cover?: string;
  accentColor?: string;
  [key: string]: string | boolean | undefined;
}

export interface ParsedFrontmatter {
  frontmatter: Frontmatter;
  body: string;
}

/**
 * Extrait et parse le bloc frontmatter YAML en début de fichier Markdown.
 * Si aucun bloc `---` n'est trouvé, retourne un frontmatter vide et le contenu intact.
 */
export function parseFrontmatter(content: string): ParsedFrontmatter {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)/);
  if (!match) {
    return { frontmatter: {}, body: content };
  }

  const raw = match[1];
  const body = match[2] ?? '';
  const frontmatter: Frontmatter = {};

  for (const line of raw.split(/\r?\n/)) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;

    const key = line.slice(0, colonIdx).trim();
    const value = line.slice(colonIdx + 1).trim();

    if (!key) continue;

    // Conversion booléenne
    if (value === 'true') {
      frontmatter[key] = true;
    } else if (value === 'false') {
      frontmatter[key] = false;
    } else {
      // Supprimer les guillemets optionnels
      frontmatter[key] = value.replace(/^["']|["']$/g, '');
    }
  }

  return { frontmatter, body };
}
