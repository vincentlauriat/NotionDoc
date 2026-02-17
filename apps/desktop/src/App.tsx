import { useMemo, useState } from 'react';
import { httpApi, isBackendAvailable } from './lib/httpApi';
import { mockApi } from './lib/mockApi';
import { parsePrompt } from './lib/promptParser';
import { AuthStatusVM, ProjectVM } from './types';

export default function App(): JSX.Element {
  const api = useMemo(() => mockApi, []);
  const [prompt, setPrompt] = useState('');
  const [logs, setLogs] = useState<string[]>(['NotionDoc Desktop initialized.']);
  const [busy, setBusy] = useState(false);
  const [auth, setAuth] = useState<AuthStatusVM | null>(null);
  const [projects, setProjects] = useState<ProjectVM[]>([]);
  const [backendMode, setBackendMode] = useState<'http' | 'mock'>('mock');

  function pushLog(line: string): void {
    setLogs(current => [line, ...current].slice(0, 80));
  }

  async function refreshPanels(): Promise<void> {
    const available = await isBackendAvailable();
    const runtimeApi = available ? httpApi : api;
    setBackendMode(available ? 'http' : 'mock');

    const [authStatus, projectList] = await Promise.all([
      runtimeApi.authStatus(),
      runtimeApi.listProjects()
    ]);
    setAuth(authStatus);
    setProjects(projectList);
  }

  async function runPrompt(): Promise<void> {
    const text = prompt.trim();
    if (!text || busy) return;

    setBusy(true);
    pushLog(`> ${text}`);

    try {
      const available = await isBackendAvailable();
      const runtimeApi = available ? httpApi : api;
      setBackendMode(available ? 'http' : 'mock');

      const intent = parsePrompt(text);

      switch (intent.type) {
        case 'auth_login': {
          const message = await runtimeApi.authLogin();
          pushLog(message);
          break;
        }
        case 'auth_logout': {
          const message = await runtimeApi.authLogout();
          pushLog(message);
          break;
        }
        case 'auth_status': {
          const status = await runtimeApi.authStatus();
          setAuth(status);
          pushLog(`Auth status env=${status.envTokenPresent} oauth=${status.oauthTokenPresent}`);
          break;
        }
        case 'project_list': {
          const list = await runtimeApi.listProjects();
          setProjects(list);
          pushLog(`Projects: ${list.map(project => project.name).join(', ') || 'none'}`);
          break;
        }
        case 'project_remove': {
          if (!intent.projectName) {
            pushLog('Missing project name. Usage: remove project <name>');
            break;
          }
          const message = await runtimeApi.removeProject(intent.projectName);
          pushLog(message);
          const list = await runtimeApi.listProjects();
          setProjects(list);
          break;
        }
        case 'sync': {
          const summary = await runtimeApi.runSync(intent.projectName, intent.dryRun, intent.force);
          pushLog(
            `Sync result created=${summary.created} updated=${summary.updated} skipped=${summary.skipped} errors=${summary.errors}`
          );
          break;
        }
        case 'status': {
          const result = await runtimeApi.getStatus(intent.projectName);
          pushLog(result);
          break;
        }
        default:
          pushLog('Intent not recognized. Try: sync BMAD --dry-run, auth status, list projects.');
      }

      await refreshPanels();
    } catch (err) {
      pushLog(`Error: ${(err as Error).message}`);
    } finally {
      setPrompt('');
      setBusy(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <h1>NotionDoc Desktop</h1>
        <p>Prompt + graphical control surface (MVP scaffold)</p>
        <p className="mode">Backend mode: {backendMode === 'http' ? 'Live API' : 'Mock fallback'}</p>
      </header>

      <section className="prompt-card">
        <input
          value={prompt}
          onChange={event => setPrompt(event.target.value)}
          placeholder="Try: sync BMAD --dry-run"
          onKeyDown={event => {
            if (event.key === 'Enter') {
              void runPrompt();
            }
          }}
        />
        <button disabled={busy} onClick={() => void runPrompt()}>
          {busy ? 'Running...' : 'Run'}
        </button>
        <button disabled={busy} onClick={() => void refreshPanels()}>
          Refresh
        </button>
      </section>

      <section className="grid">
        <article className="card">
          <h2>Auth</h2>
          <p>env token: {String(auth?.envTokenPresent ?? false)}</p>
          <p>oauth token: {String(auth?.oauthTokenPresent ?? false)}</p>
        </article>

        <article className="card">
          <h2>Projects</h2>
          {projects.length === 0 ? (
            <p>No projects configured.</p>
          ) : (
            <ul>
              {projects.map(project => (
                <li key={project.name}>
                  <strong>{project.name}</strong>
                  <span>{project.sourcePath}</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="card logs">
          <h2>Activity</h2>
          <ul>
            {logs.map((line, index) => (
              <li key={`${line}-${index}`}>{line}</li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}
