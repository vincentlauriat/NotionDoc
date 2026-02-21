/**
 * Extracts a Notion Page ID from a various input formats:
 * - Full URL: https://www.notion.so/my-page-name-32characterid
 * - URL with hyphens: https://www.notion.so/workspace/Page-Name-32characterid
 * - Raw ID: 32characterid (with or without hyphens)
 * 
 * @param input The raw input from the user (URL or ID)
 * @returns The 32-character ID without hyphens
 */
export function extractNotionId(input: string): string {
    const trimmed = input.trim();

    // 1. Check if it's already a clean 32-char hex string
    const cleanHexRegex = /^[0-9a-f]{32}$/i;
    if (cleanHexRegex.test(trimmed)) {
        return trimmed;
    }

    // 2. Check if it's a UUID style ID (with hyphens)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(trimmed)) {
        return trimmed.replace(/-/g, '');
    }

    // 3. Extract from URL
    // Notion URLs usually end with the ID (last 32 hex chars)
    // Logic: take the last part of the URL, then take the last 32 characters or split by '-'
    try {
        const url = new URL(trimmed);
        const pathname = url.pathname;

        // Patterns like /Page-Name-32characterid or /32characterid
        const parts = pathname.split('/');
        const lastPart = parts[parts.length - 1];

        // Notion page IDs in URLs are the last 32 hex characters of the slug
        const idMatch = lastPart.match(/[0-9a-f]{32}$/i);
        if (idMatch) {
            return idMatch[0];
        }

        // Maybe it's a direct ID at the end of the URL
        const uuidMatch = lastPart.match(/[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i);
        if (uuidMatch) {
            return uuidMatch[0].replace(/-/g, '');
        }
    } catch (e) {
        // Not a valid URL, maybe just a partial slug or something else
    }

    // Last attempt: look for 32 hex chars anywhere in the string
    const generalIdMatch = trimmed.match(/[0-9a-f]{32}/i);
    if (generalIdMatch) {
        return generalIdMatch[0];
    }

    // If nothing worked, return original (or empty if too short)
    return trimmed.replace(/-/g, '');
}

/**
 * Validates if the string is a valid Notion Page ID (32 hex chars)
 */
export function isValidNotionId(id: string): boolean {
    return /^[0-9a-f]{32}$/i.test(id);
}
