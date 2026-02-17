# Plan macOS: NotionDoc Prompt + Graphique

## Objectif

Construire une application macOS qui combine:

1. Un mode prompt (commande naturelle rapide).
2. Une interface graphique (auth, config, sync, status, logs).
3. Le meme moteur que le CLI pour eviter les ecarts de comportement.

## Recommandation technique

Stack recommande:

1. Desktop: `Tauri + React + TypeScript`
2. Moteur metier partage: `src/core/*`
3. CLI: conserve comme facade au-dessus de `core`

Raisons:

1. Binaire plus leger qu'Electron.
2. Bonne integrabilite TypeScript.
3. Reutilisation du moteur existant (sync/conversion/notion).

## Architecture cible

```text
NotionDoc/
├── src/
│   ├── core/
│   │   ├── services/
│   │   │   ├── AuthService.ts
│   │   │   ├── ProjectConfigService.ts
│   │   │   ├── StatusService.ts
│   │   │   └── SyncService.ts
│   │   ├── types.ts
│   │   └── index.ts
│   ├── cli/
│   │   └── commands/
│   ├── auth/
│   ├── sync/
│   ├── notion/
│   └── converters/
└── apps/
    └── desktop/          # futur projet Tauri + React
        ├── src/          # UI React
        └── src-tauri/    # commandes Tauri (invoke)
```

## Contrat `core` deja pose

Services exposes:

1. `AuthService`
2. `ProjectConfigService`
3. `StatusService`
4. `SyncService`

Types exposes:

1. `AuthStatus`, `ResolvedToken`, `TokenSource`
2. `SyncRunRequest`, `SyncRunResponse`, `ProjectSyncResult`
3. `ProjectStatus`

Etat d'implementation actuel:

1. `src/core/*` cree et compilable.
2. `apps/desktop` initialise avec UI React + parser prompt.
3. Adaptateur backend encore en mode mock (integration Tauri a brancher).

## UX cible (MVP)

1. Ecran Auth:
   - login OAuth
   - logout OAuth
   - statut des tokens (`.env` et store OAuth)
2. Ecran Projects:
   - liste projets
   - creation/edition/suppression
3. Ecran Sync:
   - selecteur de projet
   - options dry-run/force
   - progression en temps reel + resume
4. Ecran Status:
   - historique de sync par projet

## Prompt mode (MVP)

Champ unique en haut de l'app avec intents simples:

1. `sync <project>`
2. `sync --dry-run`
3. `status <project>`
4. `login notion`
5. `list projects`

Parser minimal:

1. Normalisation texte
2. Mapping regex -> intent structure
3. Execution via `core`

## Plan de livraison

1. Sprint 1: stabiliser `core` + tests unitaires.
2. Sprint 2: app desktop Tauri skeleton + ecrans Auth/Projects.
3. Sprint 3: ecrans Sync/Status + events de progression.
4. Sprint 4: prompt mode + polish UX.
5. Sprint 5: signature, notarization, beta macOS.

## Backlog Jira-like

| ID | Epic | Story | Acceptance criteria | Est. |
|---|---|---|---|---|
| ND-101 | Core | Unifier l'acces auth via `AuthService` | `resolveToken()` retourne source + token; tests cas `.env` et OAuth | 3 pts |
| ND-102 | Core | Exposer sync orchestrable via `SyncService` | `run()` gere project unique/tous projets + total agrege | 5 pts |
| ND-103 | Core | Exposer status structuré via `StatusService` | retour JSON exploitable UI, sans logs format texte | 3 pts |
| ND-104 | Desktop | Initialiser `apps/desktop` avec Tauri + React | app se lance en local sur macOS | 5 pts |
| ND-105 | Desktop | Implementer commande Tauri `auth_status` | UI affiche etat token `.env`/OAuth | 3 pts |
| ND-106 | Desktop | Implementer commande Tauri `auth_login` | OAuth complete, token stocke, statut rafraichi | 5 pts |
| ND-107 | Desktop | Ecran Projects CRUD | add/list/remove operationnels | 5 pts |
| ND-108 | Desktop | Ecran Sync (run/dry-run/force) | execution + resume visible en UI | 5 pts |
| ND-109 | Desktop | Stream progression sync | UI affiche fichier en cours + succes/erreur | 8 pts |
| ND-110 | Desktop | Prompt parser v1 | 5 intents supportes, erreurs comprehensibles | 5 pts |
| ND-111 | Release | Packaging `.app` + `.dmg` | build installable localement | 5 pts |
| ND-112 | Release | Signature + notarization Apple | app installable sans bypass securite | 8 pts |

## Definition of done (MVP)

1. Un utilisateur macOS peut:
   - se connecter a Notion
   - configurer au moins 1 projet
   - lancer une sync depuis UI
   - lancer la meme sync via prompt mode
2. Meme resultat que le CLI sur un meme jeu de fichiers.
3. Build desktop reproducible en CI.
