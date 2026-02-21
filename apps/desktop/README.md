
# NotionDoc Desktop (Scaffold)


This folder contains the first desktop UI scaffold for the macOS app.


## Current state

1. React + Vite shell
2. Prompt command parser (`src/lib/promptParser.ts`)
3. Graphical panels (Auth, Projects, Activity)
4. Live HTTP API adapter (`src/lib/httpApi.ts`) with mock fallback
5. Local desktop backend (`server.mjs`) using shared `dist/core`

## Run locally


```bash
cd /Users/vincent/Documents/GitHub/NotionDoc
npm run build

cd apps/desktop
npm install
npm run api
```


In another terminal:


```bash
cd /Users/vincent/Documents/GitHub/NotionDoc/apps/desktop
npm run dev
```


By default UI uses `http://localhost:4242`.
Override with:


```bash
VITE_NOTIONDOC_API_URL=http://localhost:4242 npm run dev
```


## Route mapping (implemented)

1. `GET /auth/status` -> `AuthService.status()`
2. `POST /auth/login` -> `AuthService.loginWithOAuth()`
3. `POST /auth/logout` -> `AuthService.logoutOAuth()`
4. `GET /projects` -> `ProjectConfigService.listProjects()`
5. `DELETE /projects/:name` -> `ProjectConfigService.removeProject()`
6. `POST /sync/run` -> `SyncService.run()`
7. `GET /status` -> `StatusService.list()`

## Next integration step


Replace HTTP backend with Tauri commands while keeping the same request/response shape.

