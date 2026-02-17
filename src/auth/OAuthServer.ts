import express, { Application, Request, Response } from 'express';
import * as http from 'http';

export interface OAuthCallbackResult {
  code: string;
  state: string;
}

export class OAuthServer {
  private port: number;
  private app: Application;
  private server: http.Server | null = null;

  constructor(port: number = 3333) {
    this.port = port;
    this.app = express();
  }

  /**
   * Démarre le serveur et attend le callback OAuth de Notion.
   * Résout la promesse avec { code, state } dès réception.
   * Timeout après 5 minutes si l'utilisateur n'autorise pas.
   */
  waitForCallback(): Promise<OAuthCallbackResult> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.stop();
        reject(new Error('OAuth timeout: no callback received within 5 minutes'));
      }, 5 * 60 * 1000);

      this.app.get('/oauth/callback', (req: Request, res: Response) => {
        const { code, state, error } = req.query as Record<string, string>;

        if (error) {
          clearTimeout(timeout);
          res.send(this.htmlPage('Authentication Failed', `Error: ${error}`, false));
          setTimeout(() => {
            this.stop();
            reject(new Error(`OAuth error: ${error}`));
          }, 500);
          return;
        }

        if (!code || !state) {
          res.status(400).send(this.htmlPage('Bad Request', 'Missing code or state parameter', false));
          return;
        }

        res.send(this.htmlPage(
          'Authenticated!',
          'NotionDoc is now connected to your Notion workspace. You can close this tab.',
          true
        ));

        clearTimeout(timeout);
        setTimeout(() => {
          this.stop();
          resolve({ code, state });
        }, 500);
      });

      this.server = this.app.listen(this.port, () => {
        // Serveur prêt sur le port défini
      });

      this.server.on('error', (err: Error) => {
        clearTimeout(timeout);
        reject(new Error(`OAuth server error: ${err.message}`));
      });
    });
  }

  stop(): void {
    this.server?.close();
    this.server = null;
  }

  private htmlPage(title: string, message: string, success: boolean): string {
    const color = success ? '#00b894' : '#d63031';
    const icon = success ? '✓' : '✗';
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>NotionDoc – ${title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      background: #f8f9fa;
    }
    .card {
      background: white;
      padding: 2rem 3rem;
      border-radius: 12px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
      text-align: center;
      max-width: 400px;
    }
    .icon { font-size: 3rem; color: ${color}; }
    h1 { color: ${color}; margin: 0.5rem 0; }
    p { color: #636e72; margin: 0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">${icon}</div>
    <h1>${title}</h1>
    <p>${message}</p>
  </div>
</body>
</html>`;
  }
}
