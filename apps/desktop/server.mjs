import { createServer } from 'node:http';
import { URL } from 'node:url';
import {
  AuthService,
  ProjectConfigService,
  StatusService,
  SyncService
} from '../../dist/core/index.js';

const authService = new AuthService();
const configService = new ProjectConfigService();
const statusService = new StatusService();
const syncService = new SyncService(authService, configService);

const PORT = Number(process.env.NOTIONDOC_DESKTOP_API_PORT || 4242);
const HOST = process.env.NOTIONDOC_DESKTOP_API_HOST || '127.0.0.1';

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function sendError(res, status, message) {
  sendJson(res, status, { ok: false, error: message });
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

const server = createServer(async (req, res) => {
  try {
    if (!req.url || !req.method) {
      sendError(res, 400, 'Invalid request');
      return;
    }

    if (req.method === 'OPTIONS') {
      sendJson(res, 200, { ok: true });
      return;
    }

    const url = new URL(req.url, `http://${HOST}:${PORT}`);
    const path = url.pathname;

    if (req.method === 'GET' && path === '/health') {
      sendJson(res, 200, { ok: true, service: 'notiondoc-desktop-api' });
      return;
    }

    if (req.method === 'GET' && path === '/auth/status') {
      const status = await authService.status(true);
      sendJson(res, 200, { ok: true, data: status });
      return;
    }

    if (req.method === 'POST' && path === '/auth/login') {
      const token = await authService.loginWithOAuth();
      sendJson(res, 200, { ok: true, data: token });
      return;
    }

    if (req.method === 'POST' && path === '/auth/logout') {
      await authService.logoutOAuth();
      sendJson(res, 200, { ok: true, data: { message: 'OAuth token removed.' } });
      return;
    }

    if (req.method === 'GET' && path === '/projects') {
      const projects = await configService.listProjects();
      sendJson(res, 200, { ok: true, data: projects });
      return;
    }

    if (req.method === 'DELETE' && path.startsWith('/projects/')) {
      const name = decodeURIComponent(path.slice('/projects/'.length));
      const removed = await configService.removeProject(name);
      if (!removed) {
        sendError(res, 404, `Project "${name}" not found.`);
        return;
      }
      sendJson(res, 200, { ok: true, data: { message: `Project "${name}" removed.` } });
      return;
    }

    if (req.method === 'POST' && path === '/sync/run') {
      const body = await parseBody(req);
      const response = await syncService.run({
        projectName: typeof body.projectName === 'string' ? body.projectName : undefined,
        dryRun: Boolean(body.dryRun),
        force: Boolean(body.force)
      });
      sendJson(res, 200, { ok: true, data: response });
      return;
    }

    if (req.method === 'GET' && path === '/status') {
      const projectName = url.searchParams.get('project') ?? undefined;
      const statuses = await statusService.list(projectName);
      sendJson(res, 200, { ok: true, data: statuses });
      return;
    }

    sendError(res, 404, 'Route not found');
  } catch (err) {
    sendError(res, 500, (err).message);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`NotionDoc Desktop API listening on http://${HOST}:${PORT}`);
});
