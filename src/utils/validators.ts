/**
 * Validates a Notion page ID.
 * Accepts both:
 *  - 32-char hex (no hyphens): e.g. "abc123def456abc123def456abc123de"
 *  - UUID format (with hyphens): e.g. "abc123de-f456-abc1-23de-f456abc123de"
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEX32_RE = /^[0-9a-f]{32}$/i;

export function isValidNotionId(id: string): boolean {
  return HEX32_RE.test(id) || UUID_RE.test(id);
}
