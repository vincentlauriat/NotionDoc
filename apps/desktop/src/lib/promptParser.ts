import { PromptIntent } from '../types';

function normalize(input: string): string {
  return input.trim().toLowerCase();
}

export function parsePrompt(input: string): PromptIntent {
  const raw = input;
  const text = normalize(input);

  if (text === 'login notion' || text === 'auth login') {
    return { type: 'auth_login', raw };
  }

  if (text === 'logout notion' || text === 'auth logout') {
    return { type: 'auth_logout', raw };
  }

  if (text === 'auth status' || text === 'status auth') {
    return { type: 'auth_status', raw };
  }

  if (text === 'list projects' || text === 'projects' || text === 'config list') {
    return { type: 'project_list', raw };
  }

  const removeMatch = text.match(/^remove project\s+(.+)$/);
  if (removeMatch) {
    return { type: 'project_remove', raw, projectName: removeMatch[1].trim() };
  }

  if (text.startsWith('sync')) {
    const parts = text.split(/\s+/).filter(Boolean);
    const dryRun = parts.includes('--dry-run');
    const force = parts.includes('--force');
    const projectToken = parts.find(p => p !== 'sync' && p !== '--dry-run' && p !== '--force');
    return {
      type: 'sync',
      raw,
      projectName: projectToken,
      dryRun,
      force
    };
  }

  const statusMatch = text.match(/^status\s+(.+)$/);
  if (statusMatch) {
    return { type: 'status', raw, projectName: statusMatch[1].trim() };
  }

  if (text === 'status') {
    return { type: 'status', raw };
  }

  return { type: 'unknown', raw };
}
